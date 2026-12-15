"""Exercise the actual single-file installer without touching a server or Docker."""

from contextlib import redirect_stdout
import fcntl
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from deployment import config, upgrade


class UpgradeTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="makan-upgrade-test-")
        self.addCleanup(self.temporary.cleanup)
        self.folder = Path(self.temporary.name)
        self.source, self.target = self.folder / "source", self.folder / "installed"
        for name in upgrade.FILES:
            path = self.source / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("fixture\n")
        for tree in upgrade.TREES:
            path = self.source / tree / "current.txt"
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("new source\n")
        for name in ("deployment/upgrade.py", "deployment/config.py", ".env.production.example"):
            shutil.copy2(ROOT / name, self.source / name)
        for folder in upgrade.CLIENTS:
            application = folder.split("/")[0]
            (self.source / folder / "config/network.json").write_text(json.dumps({
                "backendOrigin": "http://94.184.32.84" + (":8090" if application == "testlearn" else ""),
                "appOrigin": f"https://{application}.makanapp.org",
            }))
        for folder in upgrade.PANELS:
            path = self.source / folder / "src/lib/server/config.ts"
            path.parent.mkdir(parents=True, exist_ok=True)
            backend = "http://94.184.32.84" + (":8090" if folder == "testmanagement" else "")
            path.write_text("const backend = new URL(process.env.BACKEND_BASE_URL ?? '" + backend + "');\n")
        (self.source / "deploy.sh").write_text("""#!/bin/bash
set -euo pipefail
[[ "$1" == update ]]
[[ ! -v MAKAN_SKIP_BUILD ]]
[[ -f "$MAKAN_ENV_FILE" ]]
flock -n .deployment/deploy.lock true
printf 'Deployment verified (test fixture)\n' > upgrade-invoked.txt
""")
        self.target.mkdir()
        (self.target / "deploy.sh").write_text("old launcher\n")
        for tree in upgrade.SOURCE_TREES:
            path = self.target / tree / "obsolete.txt"
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("old source\n")
        self.env_file = self.target / ".env.production"
        with redirect_stdout(io.StringIO()):
            config.initialize(self.env_file)
        self.credentials = self.env_file.read_bytes()
        for name in ("learn/web/.makan-sessions/session.keep", "testlearn/web/.next/server/keep", "landing/.media/keep"):
            path = self.target / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(b"private existing runtime data")
        self.bundle = self.folder / "makanapp-upgrade.sh"
        with redirect_stdout(io.StringIO()):
            upgrade.make_package(self.source, self.bundle)
        self.payload = self.bundle.read_bytes().partition(upgrade.MARKER)[2]
        self.checksum = hashlib.sha256(self.payload).hexdigest()

    def install(self, extra_environment=None, args=(), target=None):
        environment = {key: value for key, value in os.environ.items() if key != "MAKAN_ENV_FILE"}
        environment["MAKAN_SKIP_BUILD"] = "1"
        environment.update(extra_environment or {})
        return subprocess.run(["bash", str(self.bundle), "--directory", str(target or self.target), *args],
                              env=environment, capture_output=True, text=True, timeout=30)

    def pack_real_launcher(self):
        for name in ("deploy.sh", "deployment/jobs.sh"):
            shutil.copy2(ROOT / name, self.source / name)
        with redirect_stdout(io.StringIO()):
            upgrade.make_package(self.source, self.bundle)

    def mutated_archive(self, extra=None, tamper=False, symlink=False, crossed_route=False, crossed_panel=None):
        manifest, files = upgrade.read_bundle(self.bundle, self.checksum)
        if extra:
            files[extra] = b"must not escape"
            manifest["files"][extra] = {"sha256": hashlib.sha256(files[extra]).hexdigest(), "size": len(files[extra]), "mode": 0o644}
        if tamper:
            files["deploy.sh"] = b"changed after manifest creation"
        if crossed_route:
            name = "learn/web/config/network.json"
            values = json.loads(files[name])
            values["backendOrigin"] = "http://94.184.32.84:8090"
            files[name] = json.dumps(values).encode()
            manifest["files"][name].update(sha256=hashlib.sha256(files[name]).hexdigest(), size=len(files[name]))
        if crossed_panel:
            name = crossed_panel + "/src/lib/server/config.ts"
            wrong = "http://94.184.32.84" + (":8090" if crossed_panel == "management" else "")
            files[name] = ("const backend = new URL(process.env.BACKEND_BASE_URL ?? '" + wrong + "');\n").encode()
            manifest["files"][name].update(sha256=hashlib.sha256(files[name]).hexdigest(), size=len(files[name]))
        files[upgrade.MANIFEST] = json.dumps(manifest).encode()
        buffer = io.BytesIO()
        with tarfile.open(fileobj=buffer, mode="w:gz") as archive:
            for name, body in files.items():
                member = tarfile.TarInfo(name)
                member.size = len(body)
                archive.addfile(member, io.BytesIO(body))
            if symlink:
                member = tarfile.TarInfo("learn/web/src/link")
                member.type, member.linkname = tarfile.SYMTYPE, "/etc/passwd"
                archive.addfile(member)
        payload = buffer.getvalue()
        path = self.folder / "modified-bundle.sh"
        path.write_bytes(b"header" + upgrade.MARKER + payload)
        return path, hashlib.sha256(payload).hexdigest()

    def test_single_file_updates_sources_and_preserves_credentials_and_runtime_data(self):
        result = self.install()
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertTrue((self.target / "upgrade-invoked.txt").is_file())
        self.assertEqual(self.credentials, self.env_file.read_bytes())
        self.assertEqual(0o600, self.env_file.stat().st_mode & 0o777)
        for tree in upgrade.SOURCE_TREES:
            self.assertEqual("new source\n", (self.target / tree / "current.txt").read_text())
            self.assertFalse((self.target / tree / "obsolete.txt").exists())
        for name in ("learn/web/.makan-sessions/session.keep", "testlearn/web/.next/server/keep", "landing/.media/keep"):
            self.assertEqual(b"private existing runtime data", (self.target / name).read_bytes())
        backups = list((self.target / ".deployment/source-backups").iterdir())
        self.assertEqual(1, len(backups))
        self.assertEqual(0o700, backups[0].stat().st_mode & 0o777)
        self.assertEqual("old source\n", (backups[0] / "trees/learn/web/src/obsolete.txt").read_text())
        self.assertEqual("old launcher\n", (backups[0] / "files/deploy.sh").read_text())

    def test_existing_installation_can_add_the_renamed_client_directories(self):
        for previous, name in (("app", "learn"), ("testapp", "testlearn")):
            (self.target / name).rename(self.target / previous)
        result = self.install()
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertEqual(self.credentials, self.env_file.read_bytes())
        for previous, name in (("app", "learn"), ("testapp", "testlearn")):
            self.assertEqual("new source\n", (self.target / name / "web/src/current.txt").read_text())
            self.assertEqual("old source\n", (self.target / previous / "web/src/obsolete.txt").read_text())

    def test_missing_credentials_do_not_generate_keys_or_change_sources(self):
        self.env_file.unlink()
        result = self.install()
        self.assertNotEqual(0, result.returncode)
        self.assertIn("no new keys were created", result.stderr)
        self.assertFalse(self.env_file.exists())
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.assertFalse((self.target / ".deployment").exists())

    def test_prebuilt_upgrade_loads_the_matching_archive_before_applying_sources(self):
        archive = self.folder / "images.tar.zst"
        archive.write_bytes(b"matching image archive")
        launcher = self.source / "deploy.sh"
        launcher.write_text(launcher.read_text().replace('[[ ! -v MAKAN_SKIP_BUILD ]]', '[[ "$MAKAN_SKIP_BUILD" == 1 ]]'))
        with patch.object(upgrade.subprocess, "check_output", side_effect=["abc0123\n", ""]), redirect_stdout(io.StringIO()):
            upgrade.make_package(self.source, self.bundle, archive)

        binary = self.folder / "bin"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("""#!/bin/bash
set -euo pipefail
shift 2
case "$1" in
  compose) printf 'makan-platform-app:local\\nmakan-platform-edge:local\\n' ;;
  image)
    [[ "$2" == load && "$(cat)" == 'matching image archive' ]]
    printf 'Loaded image: makan-platform-app:local\\n'
    if [[ -z "${MAKAN_TEST_PARTIAL_IMAGE_ARCHIVE:-}" ]]; then
      printf 'Loaded image: makan-platform-edge:local\\n'
    fi ;;
  *) exit 90 ;;
esac
""")
        docker.chmod(0o700)
        environment = {"PATH": str(binary) + os.pathsep + os.environ["PATH"]}
        args = ("--images", str(archive))
        mismatch = self.folder / "mismatched.tar.zst"
        mismatch.write_bytes(b"different archive")
        failed = self.install(environment, ("--images", str(mismatch)))
        self.assertIn("Image archive checksum failed", failed.stderr)
        partial = self.install(dict(environment, MAKAN_TEST_PARTIAL_IMAGE_ARCHIVE="1"), args)
        self.assertIn("missing deployment images: makan-platform-edge:local", partial.stderr)
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.assertFalse((self.target / "upgrade-invoked.txt").exists())

        result = self.install(environment, args)
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertTrue((self.target / "upgrade-invoked.txt").is_file())
        self.assertEqual(self.credentials, self.env_file.read_bytes())

    def test_embedded_client_update_preserves_the_other_sites_and_rolls_back_unhealthy_images(self):
        self.check_embedded_update("clients", ("app", "testapp"), "Client")

    def test_embedded_web_update_preserves_landing_api_and_database_and_rolls_back_unhealthy_images(self):
        self.check_embedded_update("web", ("app", "testapp", "management", "testmanagement", "landing-web"), "Website")

    def check_embedded_update(self, scope, selected, title):
        images = self.folder / "web.tar.zst"
        images.write_bytes(b"embedded site images")
        (self.target / "deployment").mkdir()
        shutil.copy2(ROOT / "deployment/config.py", self.target / "deployment/config.py")
        shutil.copy2(ROOT / ".env.production.example", self.target / ".env.production.example")
        configuration = {"services": {}}
        for service, host in (("app", "learn"), ("testapp", "testlearn"),
                              ("management", "management"), ("testmanagement", "testmanagement")):
            configuration["services"][service] = {
                "image": f"makan-platform-{service}:local",
                "environment": {
                    "BACKEND_BASE_URL": "http://94.184.32.84" + (":8090" if host.startswith("test") else ""),
                    "APP_ORIGIN": f"https://{host}.makanapp.org",
                    "COOKIE_SECURE": "true",
                },
            }
        configuration["services"]["landing-web"] = {
            "image": "makan-platform-landing-web:local",
            "environment": {"API_INTERNAL_URL": "http://landing-api:8000"},
        }
        compose_fixture = self.folder / "compose.json"
        compose_fixture.write_text(json.dumps(configuration))
        with patch.object(upgrade.subprocess, "check_output", side_effect=["abc0123\n", ""]), redirect_stdout(io.StringIO()):
            upgrade.make_package(self.source, self.bundle, images, scope=scope)
        images.unlink()
        original = self.bundle.read_bytes()
        binary = self.folder / "engine"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("""#!/bin/bash
set -euo pipefail
shift 2
case "$1:$2" in
  compose:--env-file)
    shift 9
    case "$*" in
      'config --format json') cat "$MAKAN_COMPOSE_FIXTURE" ;;
      "up -d --no-deps --no-build --pull never --wait --wait-timeout 120 $MAKAN_TEST_SERVICES")
        if flock -n .deployment/deploy.lock true; then exit 93; fi
        printf 'start\\n' >> client-ops.txt
        if [[ -v MAKAN_TEST_UNHEALTHY && ! -f first-start-failed ]]; then
          touch first-start-failed
          exit 91
        fi ;;
      *) exit 92 ;;
    esac ;;
  image:inspect)
    [[ "$*" == "image inspect --format {{.Id}} $MAKAN_TEST_IMAGES" ]]
    shift 4
    for image; do
      service=${image#makan-platform-}
      printf 'sha256:old-%s\\n' "${service%:local}"
    done ;;
  image:load)
    [[ "$(cat)" == 'embedded site images' ]]
    read -r -a services <<< "$MAKAN_TEST_SERVICES"
    printf 'Loaded image: makan-platform-%s:abc0123\\n' "${services[@]}" ;;
  image:tag)
    printf '%s\\n' "$*" >> client-ops.txt ;;
  *) exit 90 ;;
esac
""")
        docker.chmod(0o700)
        environment = {
            "PATH": str(binary) + os.pathsep + os.environ["PATH"],
            "MAKAN_COMPOSE_FIXTURE": str(compose_fixture),
            "MAKAN_TEST_SERVICES": " ".join(selected),
            "MAKAN_TEST_IMAGES": " ".join(f"makan-platform-{service}:local" for service in sorted(selected)),
        }
        self.bundle.write_bytes(original[:-1])
        corrupt = self.install(environment)
        self.assertIn("Image archive checksum failed", corrupt.stderr)
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.bundle.write_bytes(original)
        blank = self.folder / "fresh"
        fresh = self.install(environment, ("--fresh", "--server-ip", "203.0.113.42"), blank)
        self.assertIn("requires an existing installation", fresh.stderr)
        self.assertFalse(blank.exists())
        wrong_config = json.loads(compose_fixture.read_text())
        wrong_config["services"]["testapp"]["environment"]["BACKEND_BASE_URL"] = "http://94.184.32.84"
        wrong_fixture = self.folder / "wrong-compose.json"
        wrong_fixture.write_text(json.dumps(wrong_config))
        wrong = self.install(dict(environment, MAKAN_COMPOSE_FIXTURE=str(wrong_fixture)))
        self.assertIn("Existing Compose routing for testlearn is incorrect", wrong.stderr)
        self.assertFalse((self.target / "client-ops.txt").exists())

        unhealthy = self.install(dict(environment, MAKAN_TEST_UNHEALTHY="1"))
        self.assertNotEqual(0, unhealthy.returncode)
        self.assertIn(f"Restoring the previous {title.lower()} images", unhealthy.stderr)
        operations = (self.target / "client-ops.txt").read_text()
        self.assertEqual(2, operations.splitlines().count("start"))
        self.assertIn("image tag sha256:old-testapp makan-platform-testapp:local", operations)
        self.assertTrue((self.target / "learn/web/src/obsolete.txt").is_file())

        result = self.install(environment)
        self.assertEqual(0, result.returncode, result.stdout + result.stderr)
        self.assertIn("Loaded image: makan-platform-testapp:abc0123", result.stdout)
        self.assertIn(f"{title} update complete", result.stdout)
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.assertFalse((self.target / "learn/web/src/obsolete.txt").exists())
        self.assertEqual("new source\n", (self.target / "testlearn/web/src/current.txt").read_text())
        _, _, _, source_trees = upgrade.deployment_inputs(scope)
        for tree in upgrade.SOURCE_TREES:
            self.assertEqual(tree not in source_trees, (self.target / tree / "obsolete.txt").is_file())
            self.assertEqual(tree in source_trees, (self.target / tree / "current.txt").is_file())
        self.assertEqual(self.credentials, self.env_file.read_bytes())

    def test_fresh_bundle_initializes_a_new_server_and_retries_with_the_same_credentials(self):
        self.pack_real_launcher()
        target = self.folder / "empty frontend server"
        target.mkdir()
        binary = self.folder / "fresh-engine"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("""#!/bin/bash
if [[ "$1" == --host ]]; then shift 2; fi
if flock -n .deployment/deploy.lock true; then
    echo 'Fresh installation lost the deployment lock' >&2
    exit 90
fi
case "$1" in
    info|volume) exit 0 ;;
    compose) echo 2.24.0 ;;
    version) echo 1.43 ;;
    *) exit 90 ;;
esac
""")
        docker.chmod(0o700)
        environment = {"PATH": str(binary) + os.pathsep + os.environ["PATH"]}
        args = ("--fresh", "--server-ip", "203.0.113.42", "--server-ipv6", "2001:db8::42")
        result = self.install(environment, args, target)
        self.assertIn("Production credentials created", result.stdout)
        self.assertIn("Docker Engine 25+", result.stderr)
        self.assertNotIn("lost the deployment lock", result.stderr)
        env = target / ".env.production"
        self.assertEqual(0o600, env.stat().st_mode & 0o777)
        values = config.validate(env)
        self.assertEqual("203.0.113.42", values["MAKAN_SERVER_IP"])
        self.assertEqual("2001:db8::42", values["MAKAN_SERVER_IPV6"])
        self.assertEqual("rastinaxoffice@gmail.com", values["MAKAN_ACME_EMAIL"])
        self.assertEqual("new source\n", (target / "learn/web/src/current.txt").read_text())
        before = env.read_bytes()
        retry = self.install(environment, args, target)
        self.assertIn("Resuming the fresh installation", retry.stdout)
        self.assertIn("Existing credentials validated and preserved", retry.stdout)
        self.assertIn("Docker Engine 25+", retry.stderr)
        self.assertEqual(before, env.read_bytes())
        for key in config.SECRET_KEYS:
            self.assertNotIn(values[key], result.stdout + result.stderr + retry.stdout + retry.stderr)

    def test_fresh_prebuilt_bundle_initializes_then_loads_without_building(self):
        target = self.folder / "new server"
        archive = self.folder / "images.tar.zst"
        archive.write_bytes(b"fresh deployment images")
        (self.source / "deploy.sh").write_text("""#!/bin/bash
set -euo pipefail
[[ /proc/$$/fd/$MAKAN_DEPLOY_LOCK_FD -ef .deployment/deploy.lock ]]
case "$1" in
  init)
    [[ "$2" == --server-ip && ! -v MAKAN_SKIP_BUILD ]]
    shift
    python3 deployment/config.py init "$@" --env-file "$MAKAN_ENV_FILE"
    touch .deployment/engine-ready ;;
  update)
    [[ "$MAKAN_SKIP_BUILD" == 1 && -f .deployment/images-loaded && -f "$MAKAN_ENV_FILE" ]]
    touch upgrade-invoked.txt ;;
  *) exit 91 ;;
esac
""")
        with patch.object(upgrade.subprocess, "check_output", side_effect=["abc0123\n", ""]), redirect_stdout(io.StringIO()):
            upgrade.make_package(self.source, self.bundle, archive)

        binary = self.folder / "fresh-prebuilt-engine"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("""#!/bin/bash
set -euo pipefail
shift 2
[[ -f .deployment/engine-ready ]]
case "$1" in
  compose)
    [[ "$2" == --env-file && -f "$3" ]]
    printf 'makan-platform-app:local\\nmakan-platform-edge:local\\n' ;;
  image)
    [[ "$2" == load && "$(cat)" == 'fresh deployment images' ]]
    printf 'Loaded image: makan-platform-app:local\\n'
    if [[ -z "${MAKAN_TEST_PARTIAL_IMAGE_ARCHIVE:-}" ]]; then
      printf 'Loaded image: makan-platform-edge:local\\n'
      touch .deployment/images-loaded
    fi ;;
  *) exit 90 ;;
esac
""")
        docker.chmod(0o700)
        environment = {"PATH": str(binary) + os.pathsep + os.environ["PATH"]}
        fresh_args = ("--fresh", "--server-ip", "203.0.113.42", "--images")
        wrong_archive = self.folder / "wrong-images.tar.zst"
        wrong_archive.write_bytes(b"wrong build")
        wrong = self.install(environment, (*fresh_args, str(wrong_archive)), target)
        self.assertIn("Image archive checksum failed", wrong.stderr)
        self.assertFalse(target.exists())

        partial = self.install(dict(environment, MAKAN_TEST_PARTIAL_IMAGE_ARCHIVE="1"),
                               (*fresh_args, str(archive)), target)
        self.assertIn("missing deployment images: makan-platform-edge:local", partial.stderr)
        self.assertFalse((target / "upgrade-invoked.txt").exists())
        env_file = target / ".env.production"
        credentials = env_file.read_bytes()

        retry = self.install(environment, (*fresh_args, str(archive)), target)
        self.assertEqual(0, retry.returncode, retry.stderr)
        self.assertIn("Resuming the fresh installation", retry.stdout)
        self.assertIn("Loading the verified image archive", retry.stdout)
        self.assertTrue((target / "upgrade-invoked.txt").is_file())
        self.assertEqual(credentials, env_file.read_bytes())
        self.assertEqual("203.0.113.42", config.validate(env_file)["MAKAN_SERVER_IP"])

    def test_fresh_bundle_does_not_replace_an_existing_installation(self):
        self.pack_real_launcher()
        result = self.install(args=("--fresh", "--server-ip", "203.0.113.42"))
        self.assertNotEqual(0, result.returncode)
        self.assertIn("already contains files", result.stderr)
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.assertEqual(self.credentials, self.env_file.read_bytes())
        self.assertFalse((self.target / upgrade.FRESH_INSTALL_RECORD).exists())

    def test_fresh_bundle_validates_server_address_before_writing_sources(self):
        target = self.folder / "untouched"
        for args in (("--fresh",), ("--server-ip", "203.0.113.42"),
                     ("--fresh", "--server-ip", "2001:db8::42")):
            with self.subTest(args=args):
                result = self.install(args=args, target=target)
                self.assertNotEqual(0, result.returncode)
                self.assertFalse(target.exists())

    def test_external_credential_path_is_reused_without_creating_a_local_env_file(self):
        external = self.folder / "original-production.env"
        self.env_file.replace(external)
        result = self.install({"MAKAN_ENV_FILE": str(external)})
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertEqual(self.credentials, external.read_bytes())
        self.assertFalse(self.env_file.exists())
        self.assertTrue((self.target / "upgrade-invoked.txt").is_file())

    def test_invalid_existing_credentials_stop_before_source_replacement(self):
        self.env_file.chmod(0o644)
        result = self.install()
        self.assertNotEqual(0, result.returncode)
        self.assertEqual(self.credentials, self.env_file.read_bytes())
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.assertFalse((self.target / "upgrade-invoked.txt").exists())

    def test_incomplete_upload_fails_before_any_source_changes(self):
        self.bundle.write_bytes(self.bundle.read_bytes()[:-17])
        result = self.install()
        self.assertNotEqual(0, result.returncode)
        self.assertIn("checksum failed", result.stderr)
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.assertEqual(self.credentials, self.env_file.read_bytes())

    def test_manifest_integrity_prevents_copying_tampered_files(self):
        bundle, checksum = self.mutated_archive(tamper=True)
        with self.assertRaisesRegex(ValueError, "integrity"):
            upgrade.read_bundle(bundle, checksum)

    def test_packaging_crossed_client_settings_retains_the_previous_valid_bundle(self):
        original_bundle = self.bundle.read_bytes()
        for application, other in (("learn", "testlearn"), ("testlearn", "learn")):
            path = self.source / application / "web/config/network.json"
            original_settings = path.read_text()
            for key, value in (("backendOrigin", "http://94.184.32.84" + (":8090" if other == "testlearn" else "")),
                               ("appOrigin", f"https://{other}.makanapp.org")):
                with self.subTest(application=application, key=key):
                    values = json.loads(original_settings)
                    values[key] = value
                    path.write_text(json.dumps(values))
                    try:
                        with self.assertRaisesRegex(ValueError, "Client routing mismatch"):
                            upgrade.make_package(self.source, self.bundle)
                        self.assertEqual(original_bundle, self.bundle.read_bytes())
                    finally:
                        path.write_text(original_settings)

    def test_a_valid_checksum_cannot_admit_crossed_client_routing(self):
        bundle, checksum = self.mutated_archive(crossed_route=True)
        with self.assertRaisesRegex(ValueError, "Client routing mismatch"):
            upgrade.read_bundle(bundle, checksum)
        self.assertEqual(self.credentials, self.env_file.read_bytes())
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())

    def test_packaging_crossed_panel_settings_preserves_the_previous_bundle(self):
        original_bundle = self.bundle.read_bytes()
        for panel in upgrade.PANELS:
            with self.subTest(panel=panel):
                path = self.source / panel / "src/lib/server/config.ts"
                original = path.read_bytes()
                wrong = "http://94.184.32.84" + (":8090" if panel == "management" else "")
                path.write_text("const backend = new URL(process.env.BACKEND_BASE_URL ?? '" + wrong + "');\n")
                try:
                    with self.assertRaisesRegex(ValueError, "Panel routing mismatch"):
                        upgrade.make_package(self.source, self.bundle)
                    self.assertEqual(original_bundle, self.bundle.read_bytes())
                finally:
                    path.write_bytes(original)

    def test_a_valid_checksum_cannot_admit_crossed_panel_routing(self):
        for panel in upgrade.PANELS:
            with self.subTest(panel=panel):
                bundle, checksum = self.mutated_archive(crossed_panel=panel)
                with self.assertRaisesRegex(ValueError, "Panel routing mismatch"):
                    upgrade.read_bundle(bundle, checksum)
        self.assertEqual(self.credentials, self.env_file.read_bytes())
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())

    def test_component_specs_stay_local_and_cannot_enter_an_upgrade(self):
        for extension in (".cy.ts", ".cy.tsx"):
            name = "learn/web/src/components/unused" + extension
            (self.source / name).parent.mkdir(parents=True, exist_ok=True)
            (self.source / name).write_text("describe('local component test', () => {})")
            self.assertNotIn(name, dict(upgrade.input_files(self.source)))
            bundle, checksum = self.mutated_archive(extra=name)
            with self.assertRaisesRegex(ValueError, "component tests"):
                upgrade.read_bundle(bundle, checksum)

    def test_private_and_traversal_paths_cannot_enter_the_installed_tree(self):
        for name in ("../outside", "/etc/passwd", ".env.production", "learn/web/src/.env.local", "learn/web/public/private.key"):
            with self.subTest(name=name):
                bundle, checksum = self.mutated_archive(extra=name)
                with self.assertRaises(ValueError):
                    upgrade.read_bundle(bundle, checksum)

    def test_catalog_compiler_and_format_settings_enter_the_upgrade_together(self):
        for folder in upgrade.CLIENTS:
            (self.source / folder / "scripts/build-public-brand.mjs").write_text("import './generate-copy.mjs';\n")
            (self.source / folder / "scripts/generate-copy.mjs").write_text("// Catalog compiler fixture\n")
            (self.source / folder / ".prettierrc.json").write_text('{"singleQuote":true}\n')
        with redirect_stdout(io.StringIO()):
            upgrade.make_package(self.source, self.bundle)
        checksum = hashlib.sha256(self.bundle.read_bytes().partition(upgrade.MARKER)[2]).hexdigest()
        _, files = upgrade.read_bundle(self.bundle, checksum)
        for folder in upgrade.CLIENTS:
            for name in ("scripts/generate-copy.mjs", ".prettierrc.json"):
                self.assertEqual((self.source / folder / name).read_bytes(), files[folder + "/" + name])

    def test_missing_catalog_build_input_retains_the_previous_valid_bundle(self):
        original_bundle = self.bundle.read_bytes()
        for folder in upgrade.CLIENTS:
            entry = self.source / folder / "scripts/build-public-brand.mjs"
            original_entry = entry.read_bytes()
            for missing in ("scripts/generate-copy.mjs", ".prettierrc.json"):
                with self.subTest(folder=folder, missing=missing):
                    entry.write_text("import './generate-copy.mjs';\n")
                    for name in ("scripts/generate-copy.mjs", ".prettierrc.json"):
                        (self.source / folder / name).write_text("{}\n")
                    (self.source / folder / missing).unlink()
                    try:
                        with self.assertRaisesRegex(ValueError, "Missing client build input"):
                            upgrade.make_package(self.source, self.bundle)
                        self.assertEqual(original_bundle, self.bundle.read_bytes())
                    finally:
                        entry.write_bytes(original_entry)
                        for name in ("scripts/generate-copy.mjs", ".prettierrc.json"):
                            (self.source / folder / name).unlink(missing_ok=True)

    def test_archive_links_are_rejected(self):
        bundle, checksum = self.mutated_archive(symlink=True)
        with self.assertRaisesRegex(ValueError, "regular files"):
            upgrade.read_bundle(bundle, checksum)

    def test_destination_symlink_does_not_write_outside_the_installation(self):
        source_tree = self.target / "learn/web/src"
        outside = self.folder / "outside"
        source_tree.replace(outside)
        source_tree.symlink_to(outside, target_is_directory=True)
        result = self.install()
        self.assertNotEqual(0, result.returncode)
        self.assertIn("symlink", result.stderr)
        self.assertEqual("old source\n", (outside / "obsolete.txt").read_text())
        self.assertFalse((outside / "current.txt").exists())

    def test_an_active_deployment_blocks_source_replacement(self):
        work = self.target / ".deployment"
        work.mkdir()
        with (work / "deploy.lock").open("w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            result = self.install(args=("--wait-for-lock", "0"))
        self.assertNotEqual(0, result.returncode)
        self.assertIn("deployment/backup/operator command is running", result.stderr)
        self.assertIn("fuser -v " + str(work / "deploy.lock"), result.stderr)
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        self.assertFalse((work / "source-backups").exists())

    def test_waiting_upgrade_proceeds_when_the_current_deployment_releases_its_lock(self):
        work = self.target / ".deployment"
        work.mkdir()
        command = ["bash", str(self.bundle), "--directory", str(self.target), "--wait-for-lock", "6"]
        with (work / "deploy.lock").open("a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            with subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                  text=True) as process:
                try:
                    for line in process.stdout:
                        if "Waiting up to" in line:
                            break
                    else:
                        self.fail("The installer did not wait for the deployment lock")
                    self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
                    self.assertFalse((work / "source-backups").exists())
                finally:
                    fcntl.flock(lock, fcntl.LOCK_UN)
                _, error = process.communicate(timeout=10)
                self.assertEqual(0, process.returncode, error)
        self.assertTrue((self.target / "upgrade-invoked.txt").is_file())
        self.assertEqual(self.credentials, self.env_file.read_bytes())

    def test_real_launcher_uses_the_installer_lock_through_docker_preflight(self):
        self.pack_real_launcher()
        binary = self.folder / "engine"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("""#!/bin/bash
if [[ "$1" == --host ]]; then shift 2; fi
if flock -n .deployment/deploy.lock true; then
    echo 'Upgrade lost the deployment lock' >&2
    exit 90
fi
case "$1" in
    info) exit 0 ;;
    compose) echo 2.24.0 ;;
    version) echo 1.43 ;;
    *) exit 90 ;;
esac
""")
        docker.chmod(0o700)
        result = self.install({"PATH": str(binary) + os.pathsep + os.environ["PATH"]})
        self.assertNotEqual(0, result.returncode)
        self.assertIn("Docker Engine 25+", result.stderr)
        self.assertNotIn("Upgrade lost the deployment lock", result.stderr)
        self.assertEqual(self.credentials, self.env_file.read_bytes())
        with (self.target / ".deployment/deploy.lock").open("a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)

    def test_copy_failure_restores_previous_sources_before_deployment(self):
        stage, backup = self.folder / "stage", self.folder / "backup"
        backup.mkdir()
        for tree in upgrade.SOURCE_TREES:
            directory = stage / tree
            directory.mkdir(parents=True)
            (directory / "current.txt").write_text("new")
        (stage / "deploy.sh").write_text("new launcher")
        original_replace = Path.replace

        def failing_replace(path, destination):
            if path == stage / "deploy.sh":
                raise OSError("simulated full disk")
            return original_replace(path, destination)

        with patch.object(Path, "replace", failing_replace):
            with self.assertRaisesRegex(OSError, "full disk"):
                upgrade.replace_sources(self.target, stage, backup, {"deploy.sh": b"new launcher"})
        self.assertEqual("old launcher\n", (self.target / "deploy.sh").read_text())
        for tree in upgrade.SOURCE_TREES:
            self.assertEqual("old source\n", (self.target / tree / "obsolete.txt").read_text())
            self.assertFalse((self.target / tree / "current.txt").exists())

    def test_package_entrypoint_does_not_require_or_contact_docker(self):
        for name in ("deploy.sh", "deployment/jobs.sh"):
            shutil.copy2(ROOT / name, self.source / name)
        binary = self.folder / "bin"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("#!/bin/sh\necho 'Docker must not be contacted during packaging' >&2\nexit 90\n")
        docker.chmod(0o700)
        environment = dict(os.environ, PATH=str(binary) + os.pathsep + os.environ["PATH"])
        result = subprocess.run(["bash", str(self.source / "deploy.sh"), "package"], env=environment,
                                capture_output=True, text=True, timeout=30)
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertTrue((self.source / "release/makanapp-upgrade.sh").is_file())
        self.assertNotIn("Docker must not be contacted", result.stderr)


if __name__ == "__main__":
    unittest.main()
