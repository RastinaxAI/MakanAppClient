#!/usr/bin/env python3
"""Install or upgrade MakanApp from one file using Python's standard library."""

import argparse
import fcntl
import hashlib
import io
import ipaddress
import json
import math
import os
from pathlib import Path, PurePosixPath
import re
import shlex
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
from contextlib import nullcontext
from datetime import datetime, timezone


MARKER = b"\n__MAKANAPP_UPGRADE_ARCHIVE_V1__\n"
MANIFEST = "makan-upgrade.json"
DEFAULT_LOCK_WAIT = 300
LOCK_FD_ENV = "MAKAN_DEPLOY_LOCK_FD"
FRESH_INSTALL_RECORD = ".deployment/fresh-install.json"
PYTHON_BOOTSTRAP = """if ! command -v python3 >/dev/null; then
    fresh=0
    for argument; do
        if [[ "$argument" == --fresh ]]; then fresh=1; break; fi
    done
    if (( ! fresh || EUID != 0 )) || ! command -v apt-get >/dev/null || [[ ! -r /etc/os-release ]]; then
        echo 'Python 3 is required on the server. Run a fresh Ubuntu/Debian installation as root.' >&2
        exit 1
    fi
    . /etc/os-release
    case "${ID:-}" in
        ubuntu|debian) ;;
        *) echo 'Install Python 3 for this operating system before running the installer.' >&2; exit 1 ;;
    esac
    echo '[MakanApp] Installing Python 3 for the fresh server'
    apt-get -o Acquire::Retries=2 -o APT::Update::Error-Mode=any update
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::Retries=2 -o DPkg::Lock::Timeout=120 \\
      --no-remove install -y --no-install-recommends python3
fi
"""
CLIENTS = ("learn/web", "testlearn/web")
PANELS = ("management", "testmanagement")
SCOPED_SERVICES = {
    "clients": ("app", "testapp"),
    "web": ("app", "testapp", "management", "testmanagement", "landing-web"),
}
SOURCE_TREES = tuple(folder + "/src" for folder in CLIENTS + PANELS) + (
    "landing/apps/web/src", "landing/apps/api/app", "landing/apps/api/alembic",
)
TREES = SOURCE_TREES + tuple(folder + "/public" for folder in CLIENTS + PANELS) + (
    "landing/apps/web/public",
)
FILES = (
    "deploy.sh", "compose.production.yaml", ".env.production.example",
    "DEPLOYMENT.fa.md", "UPGRADE.fa.md", "deployment/config.py",
    "deployment/check-login.sh", "deployment/check-sms.sh",
    "deployment/cleanup.py", "deployment/jobs.sh", "deployment/upgrade.py",
    "deployment/Caddyfile", "deployment/Dockerfile.caddy",
    "landing/package.json", "landing/package-lock.json", "landing/.dockerignore",
    "landing/infrastructure/postgres/Dockerfile.production",
    "landing/infrastructure/postgres/init-roles.sh",
) + tuple(
    folder + "/" + name
    for folder in CLIENTS + PANELS
    for name in ("Dockerfile", ".dockerignore", "package.json", "package-lock.json",
                 "next.config.ts", "tsconfig.json", "scripts/docker-start.mjs")
) + tuple(
    folder + "/" + name
    for folder in CLIENTS
    for name in ("config/network.json", "contracts/client-surface.json",
                 "design/tokens.json", "scripts/build-public-brand.mjs")
) + tuple(
    folder + "/" + name
    for folder in PANELS
    for name in ("postcss.config.mjs", "contracts/platform-permissions.json")
) + tuple(
    "landing/apps/web/" + name
    for name in ("Dockerfile", "package.json", "next.config.ts", "tsconfig.json",
                 "postcss.config.mjs")
) + tuple(
    "landing/apps/api/" + name
    for name in ("Dockerfile", ".dockerignore", "pyproject.toml", "uv.lock",
                 "install_locked.py", "configure_apt.sh", "alembic.ini")
)
OPTIONAL_FILES = tuple(folder + "/next-env.d.ts" for folder in CLIENTS + PANELS + ("landing/apps/web",)) + tuple(
    folder + "/" + name for folder in CLIENTS
    for name in (".prettierrc.json", "scripts/generate-copy.mjs")
)
SKIP_NAMES = {"node_modules", "__pycache__", ".next", ".git", ".venv", ".makan-sessions"}
PRIVATE_SUFFIXES = {".pem", ".key", ".p12", ".pfx", ".env", ".sqlite", ".sqlite3", ".db"}
FONT_ORIGINALS = {"Vazirmatn.ttf", "Vazirmatn-Regular.ttf", "Vazirmatn-Bold.ttf"}
TEST_SUFFIXES = (".cy.ts", ".cy.tsx")


def deployment_inputs(scope):
    if scope is None:
        return FILES, OPTIONAL_FILES, TREES, SOURCE_TREES
    extras = ("deployment/check-login.sh", "deployment/check-sms.sh")
    folders = CLIENTS
    if scope == "web":
        folders += PANELS + ("landing/apps/web",)
        extras += ("landing/package.json", "landing/package-lock.json", "landing/.dockerignore",
                   "landing/apps/api/configure_apt.sh")
    elif scope != "clients":
        raise ValueError("Unsupported deployment image scope.")
    prefixes = tuple(folder + "/" for folder in folders)
    return (
        extras + tuple(name for name in FILES if name.startswith(prefixes)),
        tuple(name for name in OPTIONAL_FILES if name.startswith(prefixes)),
        tuple(tree for tree in TREES if tree.startswith(prefixes)),
        tuple(tree for tree in SOURCE_TREES if tree.startswith(prefixes)),
    )


def safe_name(name):
    path = PurePosixPath(name)
    if not name or path.is_absolute() or ".." in path.parts or str(path) != name or "\\" in name:
        raise ValueError("Invalid package path: " + name)
    if name != ".env.production.example" and (
        any(part.startswith(".env") or part in SKIP_NAMES or part.startswith(".makan-") for part in path.parts)
        or path.suffix in PRIVATE_SUFFIXES
    ):
        raise ValueError("Private or generated path is forbidden: " + name)
    if name.endswith(TEST_SUFFIXES):
        raise ValueError("Browser component tests are not deployment inputs: " + name)
    if name not in FILES + OPTIONAL_FILES and not any(name.startswith(tree + "/") for tree in TREES):
        raise ValueError("Path is outside deployment inputs: " + name)
    return path


def input_files(root, *, scope=None):
    required, optional, trees, _ = deployment_inputs(scope)
    names = set(required)
    names.update(name for name in optional if (root / name).is_file())
    for tree in trees:
        directory = root / tree
        if not directory.is_dir() or directory.is_symlink():
            raise ValueError("Missing source directory or symlink: " + tree)
        for parent, directories, filenames in os.walk(directory, followlinks=False):
            for child in list(directories):
                path = Path(parent) / child
                if path.is_symlink():
                    raise ValueError("Symlinks cannot enter an upgrade: " + str(path))
                if child in SKIP_NAMES:
                    directories.remove(child)
            for filename in filenames:
                font_original = tree in tuple(folder + "/public" for folder in CLIENTS) and filename in FONT_ORIGINALS
                if filename.endswith((".pyc", ".pyo") + TEST_SUFFIXES) or font_original:
                    continue
                names.add((Path(parent) / filename).relative_to(root).as_posix())
    for name in sorted(names):
        safe_name(name)
        path = root / name
        if path.is_symlink() or not path.is_file() or any(p.is_symlink() for p in path.parents if p != root.parent):
            raise ValueError("Missing input or symlink: " + name)
        yield name, path


def validate_client_routing(files, *, clients_only=False):
    """Catch copied test settings before publishing or installing an upgrade."""
    for folder in CLIENTS:
        application = folder.split("/")[0]
        expected_backend = "http://94.184.32.84" + (":8090" if application == "testlearn" else "")
        expected_origin = f"https://{application}.makanapp.org"
        name = folder + "/config/network.json"
        try:
            settings = json.loads(files[name])
        except (KeyError, ValueError, UnicodeError) as error:
            raise ValueError("Invalid client network configuration: " + name) from error
        if (not isinstance(settings, dict) or settings.get("backendOrigin") != expected_backend
                or settings.get("appOrigin", expected_origin) != expected_origin):
            raise ValueError(f"Client routing mismatch in {name}; expected backend {expected_backend} "
                             f"and app origin {expected_origin}.")
    for folder in (() if clients_only else PANELS):
        expected_backend = "http://94.184.32.84" + (":8090" if folder == "testmanagement" else "")
        name = folder + "/src/lib/server/config.ts"
        source = files.get(name, b"")
        fallback = re.search(rb"process\.env\.BACKEND_BASE_URL\s*\?\?\s*(['\"])([^'\"]+)\1", source)
        if not fallback or fallback.group(2).decode("utf-8") != expected_backend:
            raise ValueError(f"Panel routing mismatch in {name}; expected backend {expected_backend}.")


def validate_client_build_inputs(files):
    """Keep catalog compilation reproducible while accepting older client builds."""
    for folder in CLIENTS:
        entry = files.get(folder + "/scripts/build-public-brand.mjs", b"")
        if b"./generate-copy.mjs" in entry:
            for name in ("scripts/generate-copy.mjs", ".prettierrc.json"):
                if folder + "/" + name not in files:
                    raise ValueError("Missing client build input: " + folder + "/" + name)


def sha256sum(source):
    digest = hashlib.sha256()
    for block in iter(lambda: source.read(1024 * 1024), b""):
        digest.update(block)
    return digest.hexdigest()


def make_package(root, output, image_archive=None, *, scope=None):
    records, contents = {}, {}
    for name, path in input_files(root, scope=scope):
        body = path.read_bytes()
        records[name] = {"sha256": hashlib.sha256(body).hexdigest(), "size": len(body),
                         "mode": 0o755 if path.stat().st_mode & 0o111 else 0o644}
        contents[name] = body
    validate_client_routing(contents, clients_only=scope == "clients")
    validate_client_build_inputs(contents)
    try:
        commit = subprocess.check_output(["git", "-C", str(root), "rev-parse", "--short", "HEAD"], text=True, stderr=subprocess.DEVNULL).strip()
        dirty = bool(subprocess.check_output(["git", "-C", str(root), "status", "--porcelain"], text=True))
    except (subprocess.CalledProcessError, FileNotFoundError):
        commit, dirty = "source", True
    manifest = {"format": 1, "commit": commit, "dirty": dirty,
                "created_at": datetime.now(timezone.utc).isoformat(), "files": records}
    if image_archive is not None:
        if dirty:
            raise ValueError("Commit the exact sources used for the image build before packaging the archive.")
        with image_archive.open("rb") as source:
            manifest["image_archive_sha256"] = sha256sum(source)
    if scope:
        if image_archive is None:
            raise ValueError("A scoped update requires the prebuilt images for its site group.")
        manifest["image_scope"] = scope
    contents[MANIFEST] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w:gz", compresslevel=6) as archive:
        for name, body in contents.items():
            member = tarfile.TarInfo(name)
            member.size, member.mode = len(body), records.get(name, {}).get("mode", 0o600)
            archive.addfile(member, io.BytesIO(body))
    payload = buffer.getvalue()
    checksum = hashlib.sha256(payload).hexdigest()
    program = (root / "deployment/upgrade.py").read_text()
    embedded_option = f" --source-bytes {len(payload)}" if scope else ""
    header = (
        "#!/usr/bin/env bash\nset -Eeuo pipefail\numask 077\n"
        + PYTHON_BOOTSTRAP
        + f"python3 - install \"$0\" --sha256 {checksum}{embedded_option} \"$@\" <<'MAKANAPP_UPGRADE_PYTHON_V1'\n"
        + program + "\nMAKANAPP_UPGRADE_PYTHON_V1\nexit $?"
    ).encode() + MARKER
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=output.parent, prefix=".makan-upgrade-", delete=False) as temporary:
        temporary_path = Path(temporary.name)
        try:
            temporary.write(header)
            temporary.write(payload)
            if scope:
                with image_archive.open("rb") as source:
                    shutil.copyfileobj(source, temporary)
            temporary.flush()
            os.fchmod(temporary.fileno(), 0o700)
            os.replace(temporary_path, output)
        finally:
            temporary_path.unlink(missing_ok=True)
    with output.open("rb") as completed:
        digest = sha256sum(completed)
    output.with_suffix(output.suffix + ".sha256").write_text(digest + "  " + output.name + "\n")
    print(f"\nUpgrade ready: {output}\nSize: {output.stat().st_size / 1_000_000:.1f} MB; {len(records)} files; revision {commit}", flush=True)
    name = shlex.quote(output.name)
    if scope:
        print(f"\nUpdate the existing server: sudo bash {name}", flush=True)
        return output
    print(f"\nUpload this file to the frontend server and run it there.\n"
          f"Fresh server: sudo bash {name} --fresh --server-ip PUBLIC_IPV4\n"
          f"Existing installation: sudo bash {name}", flush=True)
    if image_archive is not None:
        images = shlex.quote(image_archive.name)
        print(f"Fresh server with images: sudo bash {name} --fresh --server-ip PUBLIC_IPV4 --images {images}\n"
              f"Prebuilt upgrade: sudo bash {name} --images {images}", flush=True)
    return output


def read_bundle(bundle, checksum):
    with bundle.open("rb") as source:
        return read_sources(source, checksum)


def read_sources(source, checksum, source_bytes=-1):
    header, separator, _ = source.read(1024 * 1024).partition(MARKER)
    if not header or not separator:
        raise ValueError("Upgrade header is missing or incomplete.")
    source.seek(len(header) + len(separator))
    payload = source.read(source_bytes)
    if hashlib.sha256(payload).hexdigest() != checksum:
        raise ValueError("Upgrade checksum failed. Upload the complete file again.")
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as archive:
        members = archive.getmembers()
        if len(members) > 20000 or sum(member.size for member in members) > 512 * 1024 * 1024:
            raise ValueError("Upgrade exceeds the expected size.")
        names = [member.name for member in members]
        if len(names) != len(set(names)) or MANIFEST not in names or any(not member.isfile() for member in members):
            raise ValueError("Upgrade must contain unique regular files and a manifest.")
        manifest = json.loads(archive.extractfile(MANIFEST).read())
        records = manifest["files"]
        scope = manifest.get("image_scope")
        required, optional, trees, _ = deployment_inputs(scope)
        if manifest.get("format") != 1 or set(names) != set(records) | {MANIFEST} or not set(required) <= set(records):
            raise ValueError("Upgrade manifest is incomplete or unsupported.")
        files = {}
        for name, record in records.items():
            safe_name(name)
            if name not in required + optional and not any(name.startswith(tree + "/") for tree in trees):
                raise ValueError("Path is outside this upgrade's scope: " + name)
            body = archive.extractfile(name).read()
            if len(body) != record["size"] or hashlib.sha256(body).hexdigest() != record["sha256"]:
                raise ValueError("File integrity check failed: " + name)
            if record["mode"] not in (0o644, 0o755):
                raise ValueError("Invalid permission in upgrade: " + name)
            files[name] = body
        if any(not any(name.startswith(tree + "/") for name in records) for tree in trees):
            raise ValueError("Upgrade is missing a source or public directory.")
    validate_client_routing(files, clients_only=scope == "clients")
    validate_client_build_inputs(files)
    return manifest, files


def destination_checks(target, files, source_trees=SOURCE_TREES):
    private_paths = [".deployment", ".deployment/source-backups", ".deployment/upgrade.lock",
                     ".deployment/deploy.lock", FRESH_INSTALL_RECORD]
    for name in list(files) + private_paths:
        destination = target / name
        for path in (destination, *destination.parents):
            if path == target:
                break
            if path.is_symlink():
                raise ValueError("Existing symlink blocks safe installation: " + str(path))
        if destination.exists() and name not in (".deployment", ".deployment/source-backups") and not destination.is_file():
            raise ValueError("Expected an existing regular file: " + str(destination))
    for tree in source_trees + (".deployment", ".deployment/source-backups"):
        if (target / tree).exists() and not (target / tree).is_dir():
            raise ValueError("Expected an existing directory: " + tree)


def replace_sources(target, stage, backup, files, source_trees=SOURCE_TREES):
    """Keep old sources privately; restore them if copying fails before deployment."""
    changed = []
    try:
        for tree in source_trees:
            destination, previous = target / tree, backup / "trees" / tree
            previous.parent.mkdir(parents=True, exist_ok=True)
            state = {"path": destination, "backup": previous, "directory": True, "saved": False, "installed": False}
            changed.append(state)
            if destination.exists():
                destination.replace(previous)
                state["saved"] = True
            destination.parent.mkdir(parents=True, exist_ok=True)
            (stage / tree).replace(destination)
            state["installed"] = True
        for name in files:
            if any(name.startswith(tree + "/") for tree in source_trees):
                continue
            destination, previous = target / name, backup / "files" / name
            state = {"path": destination, "backup": previous, "directory": False, "saved": False, "installed": False}
            changed.append(state)
            if destination.exists():
                previous.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(destination, previous)
                state["saved"] = True
            destination.parent.mkdir(parents=True, exist_ok=True)
            (stage / name).replace(destination)
            state["installed"] = True
    except BaseException:
        for state in reversed(changed):
            path = state["path"]
            if state["installed"]:
                if state["directory"]:
                    shutil.rmtree(path)
                else:
                    path.unlink()
            if state["saved"]:
                state["backup"].replace(path)
        raise


def acquire_lock(lock, deadline, busy_message):
    announced = False
    while True:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            return
        except BlockingIOError:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                inspect = shlex.join(["fuser", "-v", lock.name])
                raise ValueError(f"{busy_message} Inspect it on the server with {inspect}") from None
            if not announced:
                print(f"[MakanApp] {busy_message} Waiting up to {math.ceil(remaining)}s.", flush=True)
                announced = True
            time.sleep(min(1, remaining))


def write_sources(stage, records, files):
    for name, body in files.items():
        path = stage / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(body)
        path.chmod(records[name]["mode"])


def publish_fresh_sources(target, manifest, files, server_ip, server_ipv6, env_file):
    # The record identifies the already published package after a failed or interrupted setup.
    identity = {
        "files_sha256": hashlib.sha256(json.dumps(manifest["files"], sort_keys=True).encode()).hexdigest(),
        "server_ip": server_ip,
        "server_ipv6": server_ipv6,
        "env_file": str(env_file),
    }
    if target.is_dir() and any(target.iterdir()):
        record = target / FRESH_INSTALL_RECORD
        if record.is_file() and json.loads(record.read_text()) == identity:
            print(f"[MakanApp] Resuming the fresh installation at {target}", flush=True)
            return
        raise ValueError(f"{target} already contains files. Resume with its original fresh package or upgrade the existing installation.")

    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=f".{target.name}-install-", dir=target.parent) as temporary:
        stage = Path(temporary)
        write_sources(stage, manifest["files"], files)
        record = stage / FRESH_INSTALL_RECORD
        record.parent.mkdir(mode=0o700)
        record.write_text(json.dumps(identity, indent=2) + "\n")
        # A concurrent installation populates the target and makes this rename fail.
        stage.rename(target)
    print(f"[MakanApp] Installed revision {manifest['commit']} sources at {target}", flush=True)


def verify_image_archive(source, checksum):
    if not checksum:
        raise ValueError("This release has no matching image archive. Use the script packaged with the images.")
    offset = source.tell()
    if sha256sum(source) != checksum:
        raise ValueError("Image archive checksum failed. Upload the complete release again.")
    source.seek(offset)


def docker_environment():
    environment = dict(os.environ)
    for key in ("DOCKER_CONTEXT", "COMPOSE_FILE", "COMPOSE_PROFILES", "COMPOSE_PROJECT_NAME"):
        environment.pop(key, None)
    docker = ["docker", "--host", environment.get("MAKAN_DOCKER_HOST", "unix:///var/run/docker.sock")]
    return docker, environment


def load_image_archive(docker, environment, root, source):
    print("\n[MakanApp] Loading the verified image archive", flush=True)
    result = subprocess.run(docker + ["image", "load"], stdin=source, stdout=subprocess.PIPE,
                            cwd=root, env=environment, text=True, check=True)
    prefix = "Loaded image: "
    loaded = {line.removeprefix(prefix) for line in result.stdout.splitlines() if line.startswith(prefix)}
    return loaded, result.stdout


def load_prebuilt_images(source, root, env_file):
    docker, environment = docker_environment()
    expected = set(subprocess.check_output(
        docker + ["compose", "--env-file", str(env_file), "-f", str(root / "compose.production.yaml"),
                  "--profile", "tools", "config", "--images"],
        cwd=root, env=environment, text=True,
    ).split())
    loaded, output = load_image_archive(docker, environment, root, source)
    if not expected or not expected <= loaded:
        raise ValueError("Image archive is missing deployment images: " + ", ".join(sorted(expected - loaded)))
    print(output, end="", flush=True)


def deploy_web_images(target, stage, backup, env_file, images, manifest, files, source_trees):
    scope = manifest["image_scope"]
    selected = SCOPED_SERVICES[scope]
    expected_images = {f"makan-platform-{service}:local" for service in selected}
    description = "Client" if scope == "clients" else "Website"
    docker, environment = docker_environment()
    config = target / "deployment/config.py"
    keys = subprocess.check_output([sys.executable, str(config), "keys"], text=True).splitlines()
    for key in keys:
        environment.pop(key, None)
    compose = docker + ["compose", "--env-file", str(env_file), "--project-directory", str(target),
                        "-p", "makan-platform", "-f", str(target / "compose.production.yaml")]
    run_options = {"cwd": target, "env": environment}
    services = json.loads(subprocess.check_output(compose + ["config", "--format", "json"],
                                                 text=True, **run_options))["services"]
    for service, host in (("app", "learn"), ("testapp", "testlearn"),
                          ("management", "management"), ("testmanagement", "testmanagement")):
        settings = services.get(service, {}).get("environment", {})
        backend = "http://94.184.32.84" + (":8090" if host.startswith("test") else "")
        if (settings.get("BACKEND_BASE_URL") != backend or settings.get("COOKIE_SECURE") != "true"
                or settings.get("APP_ORIGIN") != f"https://{host}.makanapp.org"):
            raise ValueError(f"Existing Compose routing for {host} is incorrect. Check compose.production.yaml first.")
    for service in selected:
        if services.get(service, {}).get("image") != f"makan-platform-{service}:local":
            raise ValueError(f"Unexpected image for {service} in compose.production.yaml.")
    if scope == "web" and services["landing-web"].get("environment", {}).get("API_INTERNAL_URL") != "http://landing-api:8000":
        raise ValueError("Existing landing web routing is incorrect. Check compose.production.yaml first.")
    names = sorted(expected_images)
    previous = subprocess.check_output(docker + ["image", "inspect", "--format", "{{.Id}}", *names],
                                       text=True, **run_options).splitlines()
    if len(previous) != len(names):
        raise ValueError("The previous site images are required to update this installation safely.")
    start = compose + ["up", "-d", "--no-deps", "--no-build", "--pull", "never",
                       "--wait", "--wait-timeout", "120", *selected]
    tagged = {name: name.removesuffix(":local") + ":" + manifest["commit"] for name in names}
    try:
        loaded, output = load_image_archive(docker, environment, target, images)
        if loaded == set(tagged.values()):
            for name, revision in tagged.items():
                subprocess.run(docker + ["image", "tag", revision, name], check=True, **run_options)
        elif loaded != expected_images:
            raise ValueError("The embedded archive must contain exactly the expected website images.")
        print(output, end="", flush=True)
        print("\n[MakanApp] Updating website containers: " + ", ".join(selected), flush=True)
        subprocess.run(start, check=True, **run_options)
        replace_sources(target, stage, backup, files, source_trees)
    except (OSError, ValueError, subprocess.SubprocessError, KeyboardInterrupt):
        print(f"\n[MakanApp] Restoring the previous {description.lower()} images", file=sys.stderr, flush=True)
        try:
            for name, image in zip(names, previous):
                subprocess.run(docker + ["image", "tag", image, name], check=True, **run_options)
            subprocess.run(start, check=True, **run_options)
        except (OSError, subprocess.SubprocessError):
            print("[MakanApp] Automatic restoration failed. Check the sites with bash deploy.sh status.",
                  file=sys.stderr, flush=True)
        raise
    print(f"\n[MakanApp] {description} update complete. Revision {manifest['commit']}; updated containers are healthy.", flush=True)
    return 0


def install_bundle(bundle, checksum, target, wait_for_lock=DEFAULT_LOCK_WAIT, *,
                   server_ip=None, server_ipv6=None, image_archive=None, source_bytes=-1):
    with bundle.open("rb") as source:
        manifest, files = read_sources(source, checksum, source_bytes)
        embedded = manifest.get("image_scope") in SCOPED_SERVICES
        if embedded != (source_bytes > 0) or (embedded and (server_ip is not None or image_archive is not None)):
            raise ValueError("The embedded release requires an existing installation. Run it with its included website images.")
        archive = image_archive.open("rb") if image_archive is not None else nullcontext(source if embedded else None)
        with archive as images:
            if images is not None:
                verify_image_archive(images, manifest.get("image_archive_sha256"))
            return deploy_sources(target, manifest, files, wait_for_lock, server_ip, server_ipv6, images)


def deploy_sources(target, manifest, files, wait_for_lock, server_ip, server_ipv6, images):
    target = target.resolve()
    env_file = Path(os.environ.get("MAKAN_ENV_FILE", str(target / ".env.production"))).resolve()
    fresh = server_ip is not None
    scope = manifest.get("image_scope")
    _, _, _, source_trees = deployment_inputs(scope)
    if not fresh and (not target.is_dir() or not (target / "deploy.sh").is_file() or not env_file.is_file()):
        raise ValueError(f"Existing installation/credentials not found at {target}. Set --directory and MAKAN_ENV_FILE to the original paths; no new keys were created.")
    destination_checks(target, files, source_trees)
    if fresh:
        server_ip = str(ipaddress.IPv4Address(server_ip))
        server_ipv6 = str(ipaddress.IPv6Address(server_ipv6)) if server_ipv6 else ""
        if b"--server-ip" not in files["deploy.sh"] or LOCK_FD_ENV.encode() not in files["deploy.sh"]:
            raise ValueError("This bundle needs a launcher that supports fresh installations.")
        publish_fresh_sources(target, manifest, files, server_ip, server_ipv6, env_file)
    work = target / ".deployment"
    work.mkdir(mode=0o700, exist_ok=True)
    deadline = time.monotonic() + wait_for_lock
    with (work / "upgrade.lock").open("a") as upgrade_lock, (work / "deploy.lock").open("a") as deployment_lock:
        acquire_lock(upgrade_lock, deadline, "Another upgrade is running.")
        if fresh:
            acquire_lock(deployment_lock, deadline, "Another deployment/backup/operator command is running.")
        else:
            with tempfile.TemporaryDirectory(prefix="upgrade-stage-", dir=work) as temporary:
                stage = Path(temporary)
                write_sources(stage, manifest["files"], files)
                configuration = (target if scope else stage) / "deployment/config.py"
                subprocess.run([sys.executable, str(configuration), "validate", "--env-file", str(env_file)], check=True)
                acquire_lock(deployment_lock, deadline, "Another deployment/backup/operator command is running.")
                destination_checks(target, files, source_trees)
                if images is not None and not scope:
                    load_prebuilt_images(images, stage, env_file)
                stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
                backup_root = work / "source-backups"
                backup_root.mkdir(mode=0o700, exist_ok=True)
                backup = Path(tempfile.mkdtemp(prefix=stamp + "-", dir=backup_root))
                print(f"\n[MakanApp] Applying revision {manifest['commit']}; previous sources: {backup}", flush=True)
                (backup / "new-release.json").write_text(json.dumps(manifest, indent=2) + "\n")
                if scope:
                    return deploy_web_images(target, stage, backup, env_file, images, manifest, files, source_trees)
                replace_sources(target, stage, backup, files)
        environment = dict(os.environ, MAKAN_ENV_FILE=str(env_file))
        environment.pop("MAKAN_SKIP_BUILD", None)
        environment.pop(LOCK_FD_ENV, None)
        pass_fds = ()
        if LOCK_FD_ENV.encode() in files["deploy.sh"]:
            pass_fds = (deployment_lock.fileno(),)
            environment[LOCK_FD_ENV] = str(pass_fds[0])
        else:
            # Older launchers take their own lock after the source replacement.
            fcntl.flock(deployment_lock, fcntl.LOCK_UN)
        def deploy(*arguments):
            result = subprocess.run(["bash", str(target / "deploy.sh"), *arguments],
                                    cwd=target, env=environment, pass_fds=pass_fds)
            if result.returncode:
                print("\nDeployment stopped. Credentials and data are retained. Review the error, then run the same installer command again.", file=sys.stderr)
            return result.returncode

        if fresh:
            status = deploy("init", "--server-ip", server_ip, "--server-ipv6", server_ipv6)
            if status:
                return status
            if images is not None:
                load_prebuilt_images(images, target, env_file)
        if images is not None:
            environment["MAKAN_SKIP_BUILD"] = "1"
        return deploy("update")


def main():
    parser = argparse.ArgumentParser(description="Install or upgrade the five-site MakanApp deployment.")
    commands = parser.add_subparsers(dest="command", required=True)
    package = commands.add_parser("package")
    package.add_argument("--root", type=Path, required=True)
    package.add_argument("--output", type=Path)
    archives = package.add_mutually_exclusive_group()
    archives.add_argument("--images", type=Path, help="Bind the prebuilt image archive for this commit")
    archives.add_argument("--client-images", type=Path, help="Embed just the two prebuilt client images for an existing server")
    archives.add_argument("--web-images", type=Path, help="Embed the five prebuilt web images for an existing server")
    install = commands.add_parser("install")
    install.add_argument("bundle", type=Path)
    install.add_argument("--sha256", required=True)
    install.add_argument("--source-bytes", type=int, default=-1, help=argparse.SUPPRESS)
    install.add_argument("--directory", type=Path, default=Path("/opt/makanapp"))
    install.add_argument("--images", type=Path, help="Use the Docker image archive packaged for this release")
    install.add_argument("--fresh", action="store_true", help="Install on an empty frontend server")
    install.add_argument("--server-ip", metavar="PUBLIC_IPV4", help="Public IPv4 of the new frontend server")
    install.add_argument("--server-ipv6", metavar="PUBLIC_IPV6", help="Optional public IPv6 for a fresh installation")
    install.add_argument("--wait-for-lock", type=int, default=DEFAULT_LOCK_WAIT, metavar="SECONDS",
                         help=f"Maximum wait for a busy deployment or upgrade (default {DEFAULT_LOCK_WAIT}s)")
    args = parser.parse_args()
    try:
        if args.command == "package":
            root = args.root.resolve()
            scope = "clients" if args.client_images else "web" if args.web_images else None
            names = {"clients": "makanapp-client-update.sh", "web": "makanapp-web-update.sh"}
            name = names.get(scope, "makanapp-upgrade.sh")
            make_package(root, (args.output or root / "release" / name).resolve(),
                         args.client_images or args.web_images or args.images, scope=scope)
            return 0
        if args.wait_for_lock < 0:
            parser.error("--wait-for-lock must be zero or a positive number of seconds")
        if args.fresh != (args.server_ip is not None) or (args.server_ipv6 is not None and not args.fresh):
            parser.error("--fresh and --server-ip must be supplied together")
        if args.source_bytes != -1 and not 0 < args.source_bytes <= 512 * 1024 * 1024:
            parser.error("Invalid embedded source archive length")
        return install_bundle(args.bundle, args.sha256, args.directory, args.wait_for_lock,
                              server_ip=args.server_ip, server_ipv6=args.server_ipv6, image_archive=args.images,
                              source_bytes=args.source_bytes)
    except KeyboardInterrupt:
        print("\n[MakanApp] Upgrade interrupted.", file=sys.stderr)
        return 130
    except (ValueError, OSError, tarfile.TarError, KeyError, subprocess.CalledProcessError) as error:
        print("\nERROR: " + str(error), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
