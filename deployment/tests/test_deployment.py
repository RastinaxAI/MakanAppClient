"""Safety/contract checks for a deployment that handles credentials and persistent data."""

from contextlib import redirect_stdout
import io
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import call, patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from deployment import config, upgrade


class DeploymentTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory(prefix="makan-deploy-test-")
        self.addCleanup(self.directory.cleanup)
        self.folder = Path(self.directory.name)
        self.env_file = self.folder / "production.env"
        with redirect_stdout(io.StringIO()):
            config.initialize(self.env_file)

    def test_repeated_initialization_preserves_keys_and_private_permissions(self):
        before = self.env_file.read_bytes()
        with redirect_stdout(io.StringIO()) as output:
            config.initialize(self.env_file)
        self.assertEqual(before, self.env_file.read_bytes())
        self.assertEqual(0o600, self.env_file.stat().st_mode & 0o777)
        values = config.validate(self.env_file)
        self.assertEqual(len(config.SECRET_KEYS), len({values[key] for key in config.SECRET_KEYS}))
        for key in config.SECRET_KEYS:
            self.assertNotIn(values[key], output.getvalue())

    def test_initialization_does_not_replace_a_saved_frontend_address_or_credentials(self):
        before = self.env_file.read_bytes()
        with self.assertRaisesRegex(ValueError, "MAKAN_SERVER_IP differs"):
            config.initialize(self.env_file, server_ip="203.0.113.42")
        self.assertEqual(before, self.env_file.read_bytes())

    def test_import_retains_existing_keys_and_external_volume_identity(self):
        old_file = self.folder / "old-production.env"
        old = {old_key: secrets.token_hex(32) for old_key in config.LANDING_KEYS.values()}
        old["POSTGRES_DB"] = "existing_landing"
        old_file.write_text("".join(f"{key}={value}\n" for key, value in old.items()))
        destination = self.folder / "imported.env"
        with redirect_stdout(io.StringIO()):
            config.initialize(destination, old_file, "makan-landing-prod")
        values = config.validate(destination)
        for new_key, old_key in config.LANDING_KEYS.items():
            self.assertEqual(old[old_key], values[new_key])
        self.assertEqual("existing_landing", values["MAKAN_LANDING_DB_NAME"])
        self.assertEqual("true", values["MAKAN_LANDING_EXTERNAL_VOLUMES"])
        self.assertEqual("makan-landing-prod_postgres_data", values["MAKAN_LANDING_DB_VOLUME"])
        with self.assertRaisesRegex(ValueError, "preserved"):
            config.initialize(destination, old_file, "makan-landing-prod")

    def test_missing_legacy_file_preserves_initialized_keys_and_explains_recovery(self):
        before = self.env_file.read_bytes()
        missing = self.folder / "missing-legacy.env"
        with self.assertRaisesRegex(ValueError, "Legacy environment file does not exist") as error:
            config.initialize(self.env_file, missing, "makan-landing-prod")
        self.assertEqual(before, self.env_file.read_bytes())
        self.assertIn("bash ./deploy.sh check", str(error.exception))
        self.assertIn("bash ./deploy.sh up", str(error.exception))
        for key in config.SECRET_KEYS:
            self.assertNotIn(config.validate(self.env_file)[key], str(error.exception))

    def test_missing_legacy_file_does_not_generate_replacement_keys(self):
        destination = self.folder / "new-production.env"
        with self.assertRaisesRegex(ValueError, "without import options"):
            config.initialize(destination, self.folder / "missing-legacy.env", "makan-landing-prod")
        self.assertFalse(destination.exists())

    def test_shell_substitution_in_dotenv_is_never_executed(self):
        marker = self.folder / "must-not-exist"
        content = self.env_file.read_text().replace(
            "MAKAN_ACME_EMAIL=rastinaxoffice@gmail.com",
            f"MAKAN_ACME_EMAIL=$(touch {marker})",
        )
        self.env_file.write_text(content)
        with self.assertRaises(ValueError):
            config.validate(self.env_file)
        self.assertFalse(marker.exists())

    def test_world_readable_credentials_are_rejected(self):
        self.env_file.chmod(0o644)
        with self.assertRaisesRegex(ValueError, "permissions"):
            config.validate(self.env_file)

    def test_duplicate_and_shared_keys_are_rejected(self):
        original = self.env_file.read_text()
        self.env_file.write_text(original + "MAKAN_ACME_EMAIL=extra@example.com\n")
        with self.assertRaisesRegex(ValueError, "duplicate"):
            config.validate(self.env_file)
        self.env_file.write_text(original)
        values = config.dotenv(self.env_file)
        self.env_file.write_text(original.replace(values["MAKAN_TESTAPP_SESSION_SECRET"], values["MAKAN_APP_SESSION_SECRET"]))
        with self.assertRaisesRegex(ValueError, "must differ"):
            config.validate(self.env_file)

    def test_installation_templates_use_the_backend_for_their_environment(self):
        for name in ("learn", "testlearn", "management", "testmanagement"):
            is_client = name in ("learn", "testlearn")
            folder = ROOT / name / "web" if is_client else ROOT / name
            expected = "http://94.184.32.84" + (":8090" if name.startswith("test") else "")
            default_origin = f"https://{name}.makanapp.org"
            fallback = expected
            if is_client:
                network = json.loads((folder / "config/network.json").read_text())
                fallback = network["backendOrigin"]
                self.assertEqual(expected, fallback)
                self.assertEqual(default_origin, network["appOrigin"])
            for template in (".env.example", ".env.docker.example"):
                with self.subTest(application=name, template=template):
                    values = config.dotenv(folder / template)
                    self.assertEqual(expected, values.get("BACKEND_BASE_URL") or fallback)
                    if is_client and template == ".env.docker.example":
                        self.assertEqual(default_origin, values["APP_ORIGIN"])

    def test_dns_rejects_stale_ipv6_records(self):
        values = config.validate(self.env_file)
        records = [(None, None, None, None, (values["MAKAN_SERVER_IP"], 443)),
                   (None, None, None, None, ("2001:db8::1", 443))]
        with patch.object(config.socket, "getaddrinfo", return_value=records):
            with self.assertRaisesRegex(ValueError, "AAAA"):
                config.dns_check(values)

    def test_backend_check_reports_both_addresses_even_when_production_times_out(self):
        production = "http://94.184.32.84/swagger/index.html"
        test = "http://94.184.32.84:8090/swagger/index.html"
        errors = [config.urllib.error.URLError(TimeoutError("timed out")),
                  config.urllib.error.HTTPError(test, 503, "Unavailable", None, None)]
        with patch.object(config.urllib.request, "urlopen", side_effect=errors) as request:
            with self.assertRaises(ValueError) as failure:
                config.backend_check()
        self.assertIn(f"{production}: <urlopen error timed out>", str(failure.exception))
        self.assertIn(f"{test}: HTTP 503", str(failure.exception))
        self.assertEqual([call(production, timeout=12), call(test, timeout=12)], request.call_args_list)

    @unittest.skipUnless(shutil.which("docker"), "Docker CLI is needed for Compose contract validation")
    def test_resolved_compose_separates_environments_and_exposes_only_edge(self):
        environment = {key: value for key, value in os.environ.items() if key not in config.dotenv(config.TEMPLATE)}
        result = subprocess.run(
            ["docker", "compose", "--env-file", str(self.env_file), "-f", str(ROOT / "compose.production.yaml"), "--profile", "tools", "config", "--format", "json"],
            env=environment, capture_output=True, text=True, check=True,
        )
        model = json.loads(result.stdout)
        services = model["services"]
        keys = []
        for service_name, name in (("app", "learn"), ("testapp", "testlearn"),
                                   ("management", "management"), ("testmanagement", "testmanagement")):
            service = services[service_name]
            expected = "http://94.184.32.84" + (":8090" if name.startswith("test") else "")
            self.assertEqual(expected, service["environment"]["BACKEND_BASE_URL"])
            self.assertEqual(f"https://{name}.makanapp.org", service["environment"]["APP_ORIGIN"])
            if service_name != name:
                self.assertEqual(ROOT / name / "web", Path(service["build"]["context"]))
                self.assertEqual(service_name + "_sessions", service["volumes"][0]["source"])
            self.assertEqual("true", service["environment"]["COOKIE_SECURE"])
            self.assertTrue(service["read_only"])
            self.assertIn("healthcheck", service)
            keys.append(service["environment"]["SESSION_SECRET"])
        self.assertEqual(4, len(set(keys)))
        self.assertEqual(["edge"], [name for name, service in services.items() if service.get("ports")])
        self.assertIn("makan_migrator:", services["landing-migrate"]["environment"]["DATABASE_URL"])
        self.assertIn("makan_api:", services["landing-api"]["environment"]["DATABASE_URL"])
        self.assertNotEqual(services["landing-api"]["environment"]["DATABASE_URL"], services["landing-migrate"]["environment"]["DATABASE_URL"])
        self.assertTrue(model["networks"]["landing_database"]["internal"])
        self.assertEqual(10, len(model["volumes"]))
        packaged = {name for name, _ in upgrade.input_files(ROOT)}
        for service in services.values():
            for mount in service.get("volumes", []):
                if mount["type"] == "bind":
                    name = Path(mount["source"]).relative_to(ROOT).as_posix()
                    self.assertTrue(name in packaged or any(item.startswith(name + "/") for item in packaged), name)

    @unittest.skipUnless(shutil.which("dpkg"), "dpkg is required to compare Ubuntu package versions")
    def test_fresh_server_uses_compatible_signed_distribution_packages(self):
        launcher = (ROOT / "deploy.sh").read_text()
        install_functions = launcher[launcher.index("\nrequire_root()") : launcher.index("\nensure_engine()")]
        shell = install_functions.replace("/etc/os-release", "./os-release").replace("/etc/apt/", "./") + """
set -Eeuo pipefail
require_root() { :; }
say() { :; }
die() { echo "$*" >&2; exit 1; }
command() {
  if [[ "$1" == -v && "$2" == docker ]]; then return 1; fi
  builtin command "$@"
}
apt-cache() {
  case "$2" in
    docker.io) echo '  Candidate: 29.1.3-0ubuntu4.1' ;;
    docker-compose-v2) echo '  Candidate: 2.40.3+ds1-0ubuntu1' ;;
    docker-compose) echo '  Candidate: 2.26.1-4' ;;
    docker-buildx) echo '  Candidate: 0.30.1-0ubuntu1' ;;
  esac
}
apt-get() { printf 'apt-get %s\\n' "$*"; }
curl() { echo '403 Forbidden' >&2; return 22; }
systemctl() { printf 'systemctl %s\\n' "$*"; }
install_docker
"""
        for system, release, packages in (
            ("ubuntu", "resolute", "docker.io docker-compose-v2 docker-buildx apparmor"),
            ("debian", "trixie", "docker.io docker-cli docker-compose docker-buildx apparmor"),
        ):
            with self.subTest(system=system):
                (self.folder / "os-release").write_text(f"ID={system}\nVERSION_CODENAME={release}\n")
                result = subprocess.run(["bash", "-c", shell], cwd=self.folder, capture_output=True, text=True, timeout=5)
                self.assertEqual(0, result.returncode, result.stdout + result.stderr)
                self.assertEqual([
                    "apt-get -o Acquire::Retries=2 -o APT::Update::Error-Mode=any update",
                    "apt-get -o Acquire::Retries=2 -o DPkg::Lock::Timeout=120 "
                    "--no-remove install -y --no-install-recommends " + packages,
                    "systemctl enable --now docker",
                ], result.stdout.splitlines())
                self.assertFalse((self.folder / "sources.list.d/makanapp-docker.sources").exists())

    @unittest.skipUnless(shutil.which("dpkg"), "dpkg is required to compare Ubuntu package versions")
    def test_fresh_minimal_ubuntu_enables_universe_before_trying_the_docker_repository(self):
        (self.folder / "os-release").write_text("ID=ubuntu\nVERSION_CODENAME=resolute\n")
        launcher = (ROOT / "deploy.sh").read_text()
        install_functions = launcher[launcher.index("\nrequire_root()") : launcher.index("\nensure_engine()")]
        shell = install_functions.replace("/etc/os-release", "./os-release").replace("/etc/apt/", "./") + """
set -Eeuo pipefail
require_root() { :; }
say() { :; }
die() { echo "$*" >&2; exit 1; }
command() {
  if [[ "$1" == -v && ( "$2" == docker || "$2" == add-apt-repository ) ]]; then return 1; fi
  builtin command "$@"
}
apt-cache() {
  if [[ -f universe ]]; then printf '  Candidate: 29.1.3-0ubuntu4.1\\n'; fi
}
apt-get() { printf 'apt-get %s\\n' "$*"; }
add-apt-repository() { printf 'add-apt-repository %s\\n' "$*"; touch universe; }
curl() { echo '403 Forbidden' >&2; return 22; }
systemctl() { printf 'systemctl %s\\n' "$*"; }
install_docker
"""
        result = subprocess.run(["bash", "-c", shell], cwd=self.folder, capture_output=True, text=True, timeout=5)
        self.assertEqual(0, result.returncode, result.stdout + result.stderr)
        self.assertIn("--no-install-recommends software-properties-common", result.stdout)
        self.assertIn("add-apt-repository --yes --no-update universe", result.stdout)
        self.assertIn("docker.io docker-compose-v2 docker-buildx apparmor", result.stdout)

    def test_unreachable_vendor_repository_does_not_leave_an_active_apt_source(self):
        (self.folder / "os-release").write_text("ID=debian\nVERSION_CODENAME=bookworm\n")
        launcher = (ROOT / "deploy.sh").read_text()
        install_functions = launcher[launcher.index("\nrequire_root()") : launcher.index("\nensure_engine()")]
        shell = install_functions.replace("/etc/os-release", "./os-release").replace("/etc/apt/", "./") + """
set -Eeuo pipefail
require_root() { :; }
say() { :; }
die() { echo "$*" >&2; exit 1; }
command() {
  if [[ "$1" == -v && "$2" == docker ]]; then return 1; fi
  builtin command "$@"
}
apt-get() { :; }
apt-cache() { :; }
curl() { echo '403 Forbidden' >&2; return 22; }
install_docker
"""
        result = subprocess.run(["bash", "-c", shell], cwd=self.folder, capture_output=True, text=True, timeout=5)
        self.assertNotEqual(0, result.returncode)
        self.assertIn("official Docker repository is unreachable", result.stderr)
        self.assertFalse((self.folder / "sources.list.d/makanapp-docker.sources").exists())

    def test_launcher_refuses_new_keys_when_platform_data_exists(self):
        bin_folder = self.folder / "bin"
        bin_folder.mkdir()
        fake_docker = bin_folder / "docker"
        fake_docker.write_text("""#!/bin/bash
if [[ "$1" == --host ]]; then shift 2; fi
case "$1" in
  info) exit 0 ;;
  compose) echo 2.24.0; exit 0 ;;
  volume) echo preserved-platform-data; exit 0 ;;
esac
exit 1
""")
        fake_docker.chmod(0o700)
        missing_file = self.folder / "missing.env"
        environment = dict(os.environ, PATH=str(bin_folder) + os.pathsep + os.environ["PATH"], MAKAN_ENV_FILE=str(missing_file))
        result = subprocess.run(["bash", str(ROOT / "deploy.sh"), "init"], env=environment, capture_output=True, text=True)
        self.assertNotEqual(0, result.returncode)
        self.assertIn("Existing platform volumes", result.stderr)
        self.assertFalse(missing_file.exists())

    def test_launcher_does_not_accept_volume_deletion_flags(self):
        result = subprocess.run(["bash", str(ROOT / "deploy.sh"), "down", "--volumes"], capture_output=True, text=True)
        self.assertNotEqual(0, result.returncode)
        self.assertIn("Unexpected arguments", result.stderr)

    def test_update_without_credentials_does_not_initialize_or_contact_docker(self):
        bin_folder = self.folder / "no-update-engine"
        bin_folder.mkdir()
        docker = bin_folder / "docker"
        docker.write_text("#!/bin/sh\necho 'Update must not contact Docker without credentials' >&2\nexit 90\n")
        docker.chmod(0o700)
        missing_file = self.folder / "missing-update.env"
        environment = dict(os.environ, PATH=str(bin_folder) + os.pathsep + os.environ["PATH"], MAKAN_ENV_FILE=str(missing_file))
        result = subprocess.run(["bash", str(ROOT / "deploy.sh"), "update"], env=environment, capture_output=True, text=True)
        self.assertNotEqual(0, result.returncode)
        self.assertIn("Update requires the existing credential file", result.stderr)
        self.assertNotIn("Update must not contact Docker", result.stderr)
        self.assertFalse(missing_file.exists())

    def test_update_preserves_keys_and_runs_deployment_engine_preflight(self):
        bin_folder = self.folder / "update-engine"
        bin_folder.mkdir()
        docker = bin_folder / "docker"
        docker.write_text("""#!/bin/bash
if [[ "$1" == --host ]]; then shift 2; fi
if [[ "$1" == info ]]; then exit 0; fi
if [[ "$1" == compose && "$2" == version ]]; then echo 2.24.0; exit 0; fi
if [[ "$1" == version ]]; then echo 1.43; exit 0; fi
echo 'Unexpected Docker mutation in update regression test' >&2
exit 90
""")
        docker.chmod(0o700)
        environment = dict(os.environ, PATH=str(bin_folder) + os.pathsep + os.environ["PATH"], MAKAN_ENV_FILE=str(self.env_file))
        before = self.env_file.read_bytes()
        result = subprocess.run(["bash", str(ROOT / "deploy.sh"), "update"], env=environment, capture_output=True, text=True)
        self.assertNotEqual(0, result.returncode)
        self.assertIn("Docker Engine 25+", result.stderr)
        self.assertNotIn("Unexpected Docker mutation", result.stderr)
        self.assertEqual(before, self.env_file.read_bytes())

    def test_update_starts_sites_when_backend_times_out_and_verify_reports_failure(self):
        deployment = self.folder / "deployment"
        deployment.mkdir()
        shutil.copy2(ROOT / "deploy.sh", self.folder)
        shutil.copy2(ROOT / "deployment/jobs.sh", deployment)
        (deployment / "config.py").write_text(f"""import runpy
import sys

command = sys.argv[1]
if command in ('dns', 'public'):
    print(command + ' verified')
elif command == 'backend':
    raise SystemExit('Host backend check timed out')
else:
    runpy.run_path({config.__file__!r}, run_name='__main__')
""")

        binary = self.folder / "engine"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("""#!/bin/bash
shift 2
case "$1" in
  info|ps|rm) exit 0 ;;
  version) echo 1.44; exit 0 ;;
  volume) [[ "$2" == inspect ]] && exit 1; exit 91 ;;
  compose) shift ;;
  *) exit 91 ;;
esac
if [[ "$1" == version ]]; then echo 2.24.0; exit 0; fi
while [[ $# -gt 0 && "$1" != -f ]]; do shift; done
shift 2
case "$1" in
  config|ps|run) exit 0 ;;
  up) printf 'compose %s\\n' "$*"; exit 0 ;;
  exec)
    cat >/dev/null
    case "$3" in app|management) backend=http://94.184.32.84 ;; *) backend=http://94.184.32.84:8090 ;; esac
    [[ "$6" == "$backend" ]] || exit 92
    printf 'Backend checked from %s\\n' "$3"
    if [[ "$3" == app ]]; then exit "${MAKAN_FIXTURE_API_STATUS:-20}"; fi ;;
  *) exit 93 ;;
esac
""")
        docker.chmod(0o700)
        ss = binary / "ss"
        ss.write_text("#!/bin/sh\nexit 0\n")
        ss.chmod(0o700)
        environment = dict(os.environ, PATH=str(binary) + os.pathsep + os.environ["PATH"],
                           MAKAN_ENV_FILE=str(self.env_file), MAKAN_SKIP_BUILD="1")
        launcher = ["bash", str(self.folder / "deploy.sh")]
        before = self.env_file.read_bytes()
        result = subprocess.run(launcher + ["update"], env=environment, capture_output=True, text=True, timeout=10)
        self.assertEqual(0, result.returncode, result.stdout + result.stderr)
        self.assertIn("compose up -d --no-build --wait --wait-timeout 300", result.stdout)
        self.assertIn("public verified", result.stdout)
        self.assertIn("HTTPS verified. All sites are running. Some backend readiness or Swagger checks failed.", result.stdout)
        self.assertNotIn("Deployment verified:", result.stdout)
        for application in ("app", "testapp", "management", "testmanagement"):
            self.assertIn("Backend checked from " + application, result.stdout.splitlines())
        self.assertEqual(before, self.env_file.read_bytes())

        check = subprocess.run(launcher + ["check"], env=environment, capture_output=True, text=True, timeout=10)
        self.assertNotEqual(0, check.returncode)
        self.assertIn("Host backend check timed out", check.stderr)
        verify = subprocess.run(launcher + ["verify"], env=environment, capture_output=True, text=True, timeout=10)
        self.assertEqual(20, verify.returncode, verify.stdout + verify.stderr)
        self.assertIn("public verified", verify.stdout)

        wrong_runtime = subprocess.run(launcher + ["update"], env=dict(environment, MAKAN_FIXTURE_API_STATUS="1"),
                                       capture_output=True, text=True, timeout=10)
        self.assertNotEqual(0, wrong_runtime.returncode)
        self.assertIn("Could not verify the application runtime configuration", wrong_runtime.stderr)

    def test_cleanup_preview_does_not_require_a_running_docker_engine(self):
        bin_folder = self.folder / "no-engine"
        bin_folder.mkdir()
        docker = bin_folder / "docker"
        docker.write_text("#!/bin/sh\necho 'Cleanup must not contact Docker' >&2\nexit 90\n")
        docker.chmod(0o700)
        environment = dict(os.environ, PATH=str(bin_folder) + os.pathsep + os.environ["PATH"])
        result = subprocess.run(["bash", str(ROOT / "deploy.sh"), "clean", "--dry-run"],
                                env=environment, capture_output=True, text=True)
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertIn('"dry_run": true', result.stdout)
        self.assertNotIn("Cleanup must not contact Docker", result.stderr)

    def test_successful_init_followed_by_accidental_legacy_import_keeps_credentials(self):
        bin_folder = self.folder / "read-only-docker"
        bin_folder.mkdir()
        docker = bin_folder / "docker"
        docker.write_text("""#!/bin/bash
if [[ "$1" == --host ]]; then shift 2; fi
if [[ "$1" == info ]]; then exit 0; fi
if [[ "$1" == compose && "$2" == version ]]; then echo 5.7.0; exit 0; fi
echo 'Unexpected Docker mutation in initialization regression test' >&2
exit 90
""")
        docker.chmod(0o700)
        environment = dict(os.environ, PATH=str(bin_folder) + os.pathsep + os.environ["PATH"], MAKAN_ENV_FILE=str(self.env_file))
        before = self.env_file.read_bytes()
        result = subprocess.run(["bash", str(ROOT / "deploy.sh"), "init"], env=environment, capture_output=True, text=True)
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertIn("Initialization complete", result.stdout)
        self.assertIn("bash ./deploy.sh check", result.stdout)
        result = subprocess.run([
            "bash", str(ROOT / "deploy.sh"), "init", "--import-landing-env",
            str(self.folder / "missing-old-production.env"), "--landing-project", "makan-landing-prod",
        ], env=environment, capture_output=True, text=True)
        self.assertNotEqual(0, result.returncode)
        self.assertIn("Legacy environment file does not exist", result.stderr)
        self.assertIn("bash ./deploy.sh up", result.stderr)
        self.assertIn("Setup stopped", result.stderr)
        self.assertNotIn("bash deploy.sh logs", result.stderr)
        self.assertEqual(before, self.env_file.read_bytes())


if __name__ == "__main__":
    unittest.main()
