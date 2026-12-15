#!/usr/bin/env bash
# One entry point for the five MakanApp sites. Run on the frontend server.
set -Eeuo pipefail
umask 077

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
ENV_FILE="${MAKAN_ENV_FILE:-$ROOT/.env.production}"
BACKUP_ROOT="${MAKAN_BACKUP_DIR:-$ROOT/.deployment/backups}"
COMMAND="${1:-up}"
if (( $# )); then shift; fi
DOCKER=(docker --host "${MAKAN_DOCKER_HOST:-unix:///var/run/docker.sock}")
COMPOSE=()
JOB_NAME=''
BUILDING_SERVICE=''
QUIESCED=()
AUTO_RESUME=0
UPDATE_ONLY=0
readonly BACKEND_UNAVAILABLE=20

say() { printf '\n[MakanApp] %s\n' "$*"; }
die() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }
cfg() { python3 "$ROOT/deployment/config.py" "$@" --env-file "$ENV_FILE"; }
dc() { "${COMPOSE[@]}" "$@"; }
# shellcheck source=deployment/jobs.sh
. "$ROOT/deployment/jobs.sh"

usage() {
  cat <<'HELP'
Usage: bash deploy.sh [command]
  up           Install missing prerequisites, check DNS, build and start the sites (default)
  update       Rebuild and deploy using existing credentials; never create replacement keys
  package      Build release/makanapp-upgrade.sh on your computer
               Optional: --images PATH binds an archive built from the same commit
               --client-images PATH embeds the two updated client images in one installer
               --web-images PATH embeds the five updated website images in one installer
  install      Install Docker Engine and Compose on Ubuntu/Debian
  init         Generate or validate persistent keys; never replace an existing env file
               New server: --server-ip PUBLIC_IPV4 [--server-ipv6 PUBLIC_IPV6]
               Then run: bash ./deploy.sh up
               Legacy installations only: --import-landing-env EXISTING_FILE --landing-project makan-landing-prod
  check        Validate credentials, Compose, DNS and both backend servers
  verify       Require public HTTPS and backend access from all four application containers
  status       Show this deployment's containers
  logs [name]  Follow logs (optional Compose service name)
  backup       Briefly stop landing writers; back up database, media, TLS and credentials
  clean        Remove generated review/test output; preserve source, secrets and live state
               Optional: --dry-run to preview the cleanup
  down         Stop/remove this deployment's containers; retain all volumes
  admin        Bootstrap the landing owner by phone (interactive)
  sms          Configure legacy SMS patterns (username/password/Body ID; hidden credentials)
  sms-otp      Configure console OTP (API key or HTTPS URL; hidden input, encrypted in DB)
  landing-login Prepare landing admin phone and console OTP together; keep saved key with Enter

Optional environment variables:
  MAKAN_ENV_FILE              Absolute path to a persistent credential file
  MAKAN_BACKUP_DIR            Private backup destination
  MAKAN_DOCKER_HOST           Default: unix:///var/run/docker.sock
  MAKAN_SKIP_BUILD=1          Reuse images already built from these exact sources
  MAKAN_PYPI_MIRROR_URL       Optional public HTTPS PyPI mirror base for the landing API build
  MAKAN_DEBIAN_MIRROR_URL     Optional supported HTTPS Debian mirror for both landing images
See DEPLOYMENT.fa.md before migrating an existing production landing site.
HELP
}

case "$COMMAND" in
  help|-h|--help) usage; exit 0 ;;
  up|update|package|install|init|check|verify|status|logs|backup|clean|down|admin|sms|sms-otp|landing-login) ;;
  *) usage; die "Unknown command: $COMMAND" ;;
esac
if [[ "$COMMAND" != init && "$COMMAND" != logs && "$COMMAND" != clean && "$COMMAND" != package && $# -gt 0 ]]; then
  die 'Unexpected arguments. Use bash deploy.sh help.'
fi
if [[ "$COMMAND" == package ]]; then
  command -v python3 >/dev/null || die 'Packaging requires Python 3 on your computer.'
  python3 "$ROOT/deployment/upgrade.py" package --root "$ROOT" "$@"
  exit 0
fi

require_root() { (( EUID == 0 )) || die 'Missing system packages require root; run sudo bash deploy.sh up.'; }

apt_refresh() {
  apt-get -o Acquire::Retries=2 -o APT::Update::Error-Mode=any update
}

apt_install() {
  DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::Retries=2 -o DPkg::Lock::Timeout=120 \
    --no-remove install -y --no-install-recommends "$@"
}

ensure_host_tools() {
  local tool missing=0
  local required=(python3 curl flock timeout ss)
  if [[ "$COMMAND" == clean ]]; then required=(python3 flock); fi
  for tool in "${required[@]}"; do
    command -v "$tool" >/dev/null || missing=1
  done
  if [[ "$COMMAND" != clean && ! -r /etc/ssl/certs/ca-certificates.crt ]]; then missing=1; fi
  if (( missing )); then
    [[ "$COMMAND" != clean ]] || die 'Cleanup requires python3 and flock (util-linux); Docker is not required.'
    case "$COMMAND" in up|update|install|init) ;; *) die 'Install prerequisites first: sudo bash deploy.sh install' ;; esac
    require_root
    command -v apt-get >/dev/null || die 'Install python3, curl, util-linux, coreutils and iproute2 for your OS.'
    say 'Installing host prerequisites'
    apt_refresh
    apt_install python3 ca-certificates curl util-linux coreutils iproute2
  fi
}

apt_candidate() {
  LC_ALL=C apt-cache policy "$1" | awk '
    $1 == "Candidate:" && $2 != "(none)" {
      sub(/^[0-9]+:/, "", $2)
      print $2
    }
  '
}

apt_at_least() {
  local candidate
  candidate="$(apt_candidate "$1")"
  [[ -n "$candidate" ]] && dpkg --compare-versions "$candidate" ge "$2"
}

install_vendor_docker() {
  local codename="${UBUNTU_CODENAME:-${VERSION_CODENAME:-}}"
  local origin="https://download.docker.com/linux/$ID"
  local source=/etc/apt/sources.list.d/makanapp-docker.sources
  local keyring=/etc/apt/keyrings/makanapp-docker.asc
  say 'Installing Docker Engine from the official Docker apt repository'
  if [[ -z "$(apt_candidate docker-ce)" ]]; then
    [[ -n "$codename" ]] || die 'Could not determine the distribution codename.'
    [[ ! -e "$source" ]] || die 'The Docker repository is configured but has no Docker Engine package. Check apt output and the server distribution.'
    curl --fail --silent --show-error --location --retry 2 --connect-timeout 10 --max-time 45 \
      "$origin/dists/$codename/InRelease" -o /dev/null ||
      die 'The official Docker repository is unreachable for this release. Check the configured system repositories or see DEPLOYMENT.fa.md.'
    install -m 0755 -d /etc/apt/keyrings /etc/apt/sources.list.d
    curl --fail --silent --show-error --location --retry 2 --connect-timeout 10 --max-time 45 \
      "$origin/gpg" -o "$keyring"
    chmod a+r "$keyring"
    cat > "$source" <<REPO
Types: deb
URIs: $origin
Suites: $codename
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: $keyring
REPO
    if ! apt_refresh; then
      mv --backup=numbered -- "$source" "$source.disabled"
      die 'The new Docker repository failed apt validation. Its source file was disabled so the same command can be retried.'
    fi
  fi
  apt_install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin apparmor
}

install_docker() {
  require_root
  [[ -f /etc/os-release ]] || die 'Install Docker Engine and Docker Compose for your OS.'
  # /etc/os-release is trusted system configuration, never a project dotenv file.
  # shellcheck source=/dev/null
  . /etc/os-release
  case "$ID" in ubuntu|debian) ;; *) die 'Automatic installation supports Ubuntu and Debian; install Docker manually on this OS.' ;; esac
  local compose_package=docker-compose-v2
  local -a engine_packages=(docker.io)
  if [[ "$ID" == debian ]]; then
    compose_package=docker-compose
    engine_packages+=(docker-cli)
  fi
  apt_refresh
  if command -v docker >/dev/null; then
    if [[ "$(dpkg-query -W -f='${Status}' docker.io 2>/dev/null || true)" == 'install ok installed' ]]; then
      apt_at_least "$compose_package" 2.24 || die 'A compatible Compose plugin is unavailable in the configured system repositories. Install Compose 2.24+ for this Docker Engine.'
      apt_install "$compose_package"
    else
      apt_install docker-compose-plugin
    fi
  else
    # Minimal Ubuntu images sometimes omit the signed universe component.
    if [[ "$ID" == ubuntu ]] &&
        [[ -z "$(apt_candidate docker.io)" || -z "$(apt_candidate "$compose_package")" || -z "$(apt_candidate docker-buildx)" ]]; then
      say 'Enabling the Ubuntu universe repository for Docker packages'
      if ! command -v add-apt-repository >/dev/null; then apt_install software-properties-common; fi
      add-apt-repository --yes --no-update universe
      apt_refresh
    fi
    if apt_at_least docker.io 25 && apt_at_least "$compose_package" 2.24 &&
        [[ -n "$(apt_candidate docker-buildx)" ]]; then
      say "Installing Docker Engine, Compose and Buildx from the configured $ID repositories"
      apt_install "${engine_packages[@]}" "$compose_package" docker-buildx apparmor
    else
      install_vendor_docker
    fi
  fi
  command -v systemctl >/dev/null || die 'Start Docker Engine using your system service manager.'
  systemctl enable --now docker
}

ensure_engine() {
  if ! command -v docker >/dev/null || ! "${DOCKER[@]}" compose version >/dev/null 2>&1; then
    case "$COMMAND" in up|install|init) install_docker ;; *) die 'Docker/Compose is missing; run sudo bash deploy.sh install.' ;; esac
  fi
  if ! "${DOCKER[@]}" info >/dev/null 2>&1; then
    case "$COMMAND" in
      up|install|init)
        if (( EUID == 0 )) && command -v systemctl >/dev/null; then systemctl start docker; fi ;;
    esac
  fi
  "${DOCKER[@]}" info >/dev/null 2>&1 || die "Cannot reach Docker Engine at ${DOCKER[2]}. Check its service and socket permissions."
  local version
  version="$("${DOCKER[@]}" compose version --short)"
  python3 - "$version" <<'PY'
import re, sys
version = tuple(map(int, re.findall(r'\d+', sys.argv[1])[:2]))
if version < (2, 24):
    raise SystemExit('Docker Compose 2.24+ is required; update the Compose plugin.')
PY
  case "$COMMAND" in
    up|check)
      version="$("${DOCKER[@]}" version --format '{{.Server.APIVersion}}')"
      python3 - "$version" <<'PY'
import sys
if tuple(map(int, sys.argv[1].split('.')[:2])) < (1, 44):
    raise SystemExit('Docker Engine 25+ (API 1.44+) is required for fast startup health checks; update Docker Engine.')
PY
      ;;
  esac
}

init_environment() {
  if [[ ! -e "$ENV_FILE" ]]; then
    local existing imported=0 item
    existing="$("${DOCKER[@]}" volume ls --filter label=com.docker.compose.project=makan-platform --format '{{.Name}}')"
    [[ -z "$existing" ]] || die 'Existing platform volumes found without their credential file. Restore .env.production; fresh keys would invalidate existing data/sessions.'
    for item in "$@"; do [[ "$item" != --import-landing-env ]] || imported=1; done
    if (( ! imported )); then
      existing="$("${DOCKER[@]}" volume ls --format '{{.Name}}' | python3 -c 'import sys; print("".join(x for x in sys.stdin if x.startswith("makan-landing-prod")), end="")')"
      if [[ -n "$existing" || -f /etc/makanapp/production.env || -f /etc/makan-landing/production.env ]]; then
        die 'An older production landing installation was detected. Import its keys/volumes with init --import-landing-env PATH --landing-project makan-landing-prod; see DEPLOYMENT.fa.md.'
      fi
    fi
  fi
  cfg init "$@"
}

check_volumes() {
  local key volume container project
  for key in MAKAN_LANDING_DB_VOLUME MAKAN_LANDING_MEDIA_VOLUME MAKAN_LANDING_OPERATIONS_VOLUME; do
    volume="$(cfg get --key "$key")"
    if [[ "$(cfg get --key MAKAN_LANDING_EXTERNAL_VOLUMES)" == true ]]; then
      "${DOCKER[@]}" volume inspect "$volume" >/dev/null 2>&1 || die "Imported volume does not exist: $volume. Correct its name in the credential file."
    fi
    while read -r container; do
      [[ -n "$container" ]] || continue
      project="$("${DOCKER[@]}" inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' "$container")"
      [[ "$project" == makan-platform ]] || die "Volume $volume is still used by $container. Stop the old landing stack before sharing its database/media volumes."
    done < <("${DOCKER[@]}" ps -q --filter "volume=$volume")
  done
}

check_ports() {
  local edge listeners
  edge="$(dc ps --status running -q edge)"
  [[ -z "$edge" ]] || return 0
  listeners="$(ss -H -ltn '( sport = :80 or sport = :443 )'; ss -H -lun 'sport = :443')"
  [[ -z "$listeners" ]] || die 'Ports 80/443 are already occupied. Inspect ss -ltnup and migrate the old Nginx/Apache/Caddy stack as described in DEPLOYMENT.fa.md.'
}

preflight() {
  cfg validate
  dc config --quiet
  check_volumes
  check_ports
  cfg dns
}

quiesce_landing() {
  local service
  QUIESCED=()
  for service in landing-web landing-api landing-maintenance; do
    if [[ -n "$(dc ps --status running -q "$service")" ]]; then QUIESCED+=("$service"); fi
  done
  if (( ${#QUIESCED[@]} )); then
    AUTO_RESUME=1
    say 'Briefly stopping landing writers for a consistent database/media backup'
    dc stop "${QUIESCED[@]}"
  fi
}

resume_landing() {
  if (( ${#QUIESCED[@]} )); then dc start "${QUIESCED[@]}"; fi
  QUIESCED=()
  AUTO_RESUME=0
}

backup_data() {
  local directory media_volume tls_volume
  [[ -n "$(dc ps --status running -q landing-db)" ]] || die 'The landing database must be running before backup.'
  directory="$BACKUP_ROOT/$(date -u +%Y%m%dT%H%M%SZ)-$$"
  mkdir -p -- "$directory"
  cp -- "$ENV_FILE" "$directory/production.env"
  say "Writing a private backup to $directory"
  # Variables intentionally expand inside the database container.
  # shellcheck disable=SC2016
  dc exec -T landing-db sh -c 'exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$directory/landing-db.dump"
  dc exec -T landing-db pg_restore --list < "$directory/landing-db.dump" > /dev/null
  media_volume="$(cfg get --key MAKAN_LANDING_MEDIA_VOLUME)"
  if "${DOCKER[@]}" volume inspect "$media_volume" >/dev/null 2>&1; then
    "${DOCKER[@]}" run --rm --network none --read-only --cap-drop ALL --security-opt no-new-privileges:true \
      --mount "type=volume,src=$media_volume,dst=/backup-media,readonly" \
      --entrypoint python makan-platform-landing-api:local -c \
      'import sys,tarfile; t=tarfile.open(fileobj=sys.stdout.buffer,mode="w|gz"); t.add("/backup-media",arcname="media"); t.close()' \
      > "$directory/landing-media.tar.gz"
  fi
  tls_volume=makan-platform_caddy_data
  if "${DOCKER[@]}" volume inspect "$tls_volume" >/dev/null 2>&1; then
    "${DOCKER[@]}" run --rm --network none --read-only --cap-drop ALL --security-opt no-new-privileges:true \
      --mount "type=volume,src=$tls_volume,dst=/backup-tls,readonly" \
      --entrypoint tar makan-platform-edge:local -czf - -C /backup-tls . > "$directory/caddy-data.tar.gz"
  fi
  python3 - "$directory" <<'PY'
import hashlib, pathlib, sys
directory = pathlib.Path(sys.argv[1])
files = sorted(p for p in directory.iterdir() if p.is_file() and p.name != 'SHA256SUMS')
with (directory / 'SHA256SUMS').open('w') as output:
    for path in files:
        digest = hashlib.sha256()
        with path.open('rb') as source:
            for block in iter(lambda: source.read(1024 * 1024), b''):
                digest.update(block)
        output.write(digest.hexdigest() + '  ' + path.name + '\n')
PY
  touch "$directory/.complete"
  say "Backup completed: $directory (keep an off-server copy)"
}

verify_internal() {
  local service backend hostname pid status failed=0 unavailable=0
  local -a checks=()
  for service in app testapp management testmanagement; do
    backend=http://94.184.32.84
    hostname=$service
    # Keep the existing Compose service and volume identities during a hostname migration.
    case "$service" in app) hostname=learn ;; testapp) hostname=testlearn ;; esac
    case "$service" in testapp|testmanagement) backend=http://94.184.32.84:8090 ;; esac
    dc exec -T "$service" node - "$backend" "https://$hostname.makanapp.org" "$BACKEND_UNAVAILABLE" <<'JS' &
const [backend, origin, unavailableExitCode] = process.argv.slice(2);
if (process.env.BACKEND_BASE_URL !== backend || process.env.APP_ORIGIN !== origin || process.env.COOKIE_SECURE !== 'true') {
  console.error(`[Runtime] ${origin}: incorrect backend, origin or secure-cookie configuration`);
  process.exit(1);
}
async function check(path, timeout) {
  const url = backend + path;
  const started = performance.now();
  try {
    const response = await fetch(url, {redirect: 'error', signal: AbortSignal.timeout(timeout)});
    await response.body?.cancel();
    console.log(`[API] ${origin} -> ${url}: HTTP ${response.status} (${Math.round(performance.now() - started)} ms)`);
    return response.status === 200;
  } catch (error) {
    console.error(`[API] ${origin} -> ${url}: ${error.cause?.code ?? error.name}`);
    return false;
  }
}
Promise.all([check('/health/ready', 17000), check('/swagger/index.html', 12000)])
  .then(results => {
    if (results.includes(false)) process.exitCode = Number(unavailableExitCode);
  });
JS
    checks+=("$!")
  done
  for pid in "${checks[@]}"; do
    status=0
    wait "$pid" || status=$?
    case "$status" in
      0) ;;
      "$BACKEND_UNAVAILABLE") unavailable=1 ;;
      *) failed=1 ;;
    esac
  done
  if (( failed )); then return 1; fi
  if (( unavailable )); then return "$BACKEND_UNAVAILABLE"; fi
  return 0
}

cleanup() {
  local result=$?
  trap - EXIT
  if [[ -n "$JOB_NAME" ]]; then "${DOCKER[@]}" rm -f "$JOB_NAME" >/dev/null 2>&1 || true; fi
  if (( AUTO_RESUME && ${#QUIESCED[@]} )); then
    dc start "${QUIESCED[@]}" || true
  fi
  if (( result != 0 )); then
    if [[ -n "$BUILDING_SERVICE" ]]; then
      printf '\nImage build failed for %s. Review the build output above; no new application containers were started.\n' "$BUILDING_SERVICE" >&2
      printf 'After fixing the download/build issue, resume with: bash ./deploy.sh up\n' >&2
    else
      case "$COMMAND" in
        init|install) printf '\nSetup stopped. Review the message above for the next step.\n' >&2 ;;
        clean) printf '\nCleanup stopped. Review the message above for the next step.\n' >&2 ;;
        *) printf '\nDeployment command failed. Use: bash deploy.sh status / bash deploy.sh logs\n' >&2 ;;
      esac
    fi
    printf 'Credentials and data volumes have been retained.\n' >&2
  fi
  exit "$result"
}

ensure_host_tools
if [[ "$COMMAND" == update ]]; then
  [[ -f "$ENV_FILE" ]] || die 'Update requires the existing credential file. Restore .env.production (or set MAKAN_ENV_FILE to its original path); update never generates replacement keys.'
  cfg validate
  # Reuse the same locked build, backup, migration and HTTPS verification flow.
  UPDATE_ONLY=1
  COMMAND=up
fi
# Explicitly select the server Engine, independent of stale Desktop/Podman contexts.
unset DOCKER_CONTEXT COMPOSE_PROFILES COMPOSE_FILE COMPOSE_PROJECT_NAME
# Compose shell variables take priority over --env-file; clear only our schema keys.
while read -r key; do unset "$key"; done < <(python3 "$ROOT/deployment/config.py" keys)
export COMPOSE_PARALLEL_LIMIT=1
COMPOSE=("${DOCKER[@]}" compose --parallel 1 --project-directory "$ROOT" \
  --env-file "$ENV_FILE" -p makan-platform -f "$ROOT/compose.production.yaml")

case "$COMMAND" in
  up|install|init|backup|clean|down|admin|sms|sms-otp|landing-login)
    mkdir -p -- "$ROOT/.deployment"
    lock_file="$ROOT/.deployment/deploy.lock"
    if [[ -v MAKAN_DEPLOY_LOCK_FD ]]; then
      lock_fd="$MAKAN_DEPLOY_LOCK_FD"
      [[ ( "$UPDATE_ONLY" == 1 || "$COMMAND" == init ) && "$lock_fd" =~ ^[0-9]+$ && "/proc/$$/fd/$lock_fd" -ef "$lock_file" ]] ||
        die 'Invalid deployment lock inherited from the upgrade installer.'
      unset MAKAN_DEPLOY_LOCK_FD
    else
      exec {lock_fd}>>"$lock_file"
    fi
    flock -n "$lock_fd" || die 'Another deployment/backup/operator command is already running.' ;;
esac
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
if [[ "$COMMAND" != clean ]]; then ensure_engine; fi

case "$COMMAND" in
  install) say 'Docker Engine and Compose are ready.' ;;
  clean)
    say 'Cleaning generated artifacts; application inputs, credentials and persistent data are protected'
    python3 "$ROOT/deployment/cleanup.py" "$@" ;;
  init)
    init_environment "$@"
    if [[ "$(cfg get --key MAKAN_LANDING_EXTERNAL_VOLUMES)" == true ]]; then
      say 'Legacy data imported. Stop the previous stack as described in DEPLOYMENT.fa.md before continuing.'
    else
      say 'Initialization complete. Existing credentials will be reused; no legacy import is needed for a fresh installation.'
    fi
    printf 'Deploy with: bash ./deploy.sh up\nHost and backend diagnostics: bash ./deploy.sh check\n' ;;
  check)
    preflight
    cfg backend ;;
  status) dc ps --all ;;
  logs)
    services=()
    for service in "$@"; do
      case "$service" in learn) service=app ;; testlearn) service=testapp ;; esac
      services+=("$service")
    done
    dc logs --follow --tail 100 "${services[@]}" ;;
  down)
    cfg validate
    dc down
    say 'Containers stopped. All persistent volumes and credentials retained.' ;;
  verify)
    cfg validate
    cfg public --wait 0
    verify_internal ;;
  backup)
    cfg validate
    quiesce_landing
    backup_data
    resume_landing ;;
  admin|sms|sms-otp|landing-login)
    cfg validate
    [[ -t 0 && -t 1 ]] || die 'This operator command needs an interactive terminal.'
    if [[ "$COMMAND" == admin ]]; then
      dc run --rm --no-deps landing-api python -m app.commands.admin bootstrap
    elif [[ "$COMMAND" == landing-login ]]; then
      dc run --rm --no-deps landing-api python -m app.commands.login
    elif [[ "$COMMAND" == sms-otp ]]; then
      dc run --rm --no-deps landing-api python -m app.commands.sms configure-otp
    else
      dc run --rm --no-deps landing-api python -m app.commands.sms configure
    fi ;;
  up)
    say 'MakanApp: unified deployment for all five sites'
    if (( UPDATE_ONLY == 0 )); then init_environment; fi
    preflight
    if [[ "${MAKAN_SKIP_BUILD:-0}" != 1 ]]; then
      say 'Building production images sequentially to limit memory usage'
      for service in app testapp management testmanagement landing-db landing-api landing-web edge; do
        BUILDING_SERVICE="$service"
        build_args=()
        if [[ "$service" == landing-api && "${MAKAN_PYPI_MIRROR_URL+x}" == x ]]; then
          build_args+=(--build-arg "PYPI_MIRROR_URL=$MAKAN_PYPI_MIRROR_URL")
        fi
        if [[ ( "$service" == landing-api || "$service" == landing-web ) && "${MAKAN_DEBIAN_MIRROR_URL+x}" == x ]]; then
          build_args+=(--build-arg "DEBIAN_MIRROR_URL=$MAKAN_DEBIAN_MIRROR_URL")
        fi
        dc build "${build_args[@]}" "$service"
        BUILDING_SERVICE=''
      done
    fi
    say 'Validating the HTTPS reverse proxy configuration'
    dc run --rm --no-deps -T edge caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
    previous_data=0
    db_volume="$(cfg get --key MAKAN_LANDING_DB_VOLUME)"
    if "${DOCKER[@]}" volume inspect "$db_volume" >/dev/null 2>&1; then previous_data=1; fi
    dc up -d --no-build --wait --wait-timeout 180 landing-db
    quiesce_landing
    if (( previous_data )); then backup_data; fi
    # Once schema migration begins, an error needs operator review before resuming writers.
    AUTO_RESUME=0
    QUIESCED=()
    run_job migration 300 landing-migrate alembic upgrade head
    run_job content-import 300 landing-api python -u -m app.commands.import_content
    say 'Starting all sites and waiting for application health checks'
    dc up -d --no-build --wait --wait-timeout 300 --remove-orphans
    say 'Checking public certificates, HTTPS redirects and hostname routing'
    cfg public --wait 180
    dc ps
    say 'Checking backend access from the four application containers'
    backend_status=0
    verify_internal || backend_status=$?
    case "$backend_status" in
      0) say 'Deployment verified: makanapp.org, learn, management, testlearn, testmanagement.' ;;
      "$BACKEND_UNAVAILABLE")
        say 'HTTPS verified. All sites are running. Some backend readiness or Swagger checks failed.'
        printf 'Landing login can be configured now. Run bash deploy.sh verify after restoring backend access.\n' >&2 ;;
      *) die 'Could not verify the application runtime configuration.' ;;
    esac ;;
esac
