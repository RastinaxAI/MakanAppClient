"""Exercise interactive SMS operator routing without credentials or real Docker mutations."""

from contextlib import redirect_stdout
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from deployment import config
from deployment.tests.terminal import run_terminal


class OperatorCommandTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="makan-sms-operator-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        for name in ("deploy.sh", "deployment/jobs.sh", "deployment/config.py", ".env.production.example"):
            destination = self.root / name
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / name, destination)
        self.env_file = self.root / "production.env"
        with redirect_stdout(io.StringIO()):
            config.initialize(self.env_file)
        self.original_credentials = self.env_file.read_bytes()
        self.trace = self.root / "operator-argv.json"
        binary = self.root / "bin"
        binary.mkdir()
        docker = binary / "docker"
        docker.write_text("""#!/usr/bin/env python3
import json, os, pathlib, sys
args = sys.argv[1:]
assert args[:2] == ['--host', 'unix:///var/run/docker.sock']
args = args[2:]
if args == ['info']:
    raise SystemExit(0)
if args[:2] == ['compose', 'version']:
    print('2.24.0')
    raise SystemExit(0)
if args[0] == 'compose' and 'run' in args:
    assert os.isatty(0) and os.isatty(1), 'private input requires the SSH terminal'
    pathlib.Path(os.environ['MAKAN_OPERATOR_TRACE']).write_text(json.dumps(args))
    print('OPERATOR_COMMAND_EXECUTED')
    raise SystemExit(0)
raise SystemExit(90)
""")
        docker.chmod(0o700)
        self.environment = dict(os.environ, PATH=str(binary) + os.pathsep + os.environ["PATH"],
                                MAKAN_ENV_FILE=str(self.env_file), MAKAN_OPERATOR_TRACE=str(self.trace),
                                DOCKER_CONTEXT="desktop-linux", COMPOSE_PROJECT_NAME="unrelated")

    def test_interactive_sms_commands_keep_project_credentials_and_select_the_provider(self):
        for command, module, actions in (("sms-otp", "sms", ["configure-otp"]),
                                         ("sms", "sms", ["configure"]),
                                         ("landing-login", "login", [])):
            with self.subTest(command=command):
                status, output = run_terminal(["bash", str(self.root / "deploy.sh"), command],
                                              env=self.environment, timeout=15)
                self.assertEqual(0, status, output)
                self.assertIn("OPERATOR_COMMAND_EXECUTED", output)
                arguments = json.loads(self.trace.read_text())
                self.assertEqual("makan-platform", arguments[arguments.index("-p") + 1])
                self.assertEqual(str(self.env_file), arguments[arguments.index("--env-file") + 1])
                self.assertEqual(["run", "--rm", "--no-deps", "landing-api", "python", "-m",
                                  "app.commands." + module] + actions,
                                 arguments[arguments.index("run"):])
                self.assertEqual(self.original_credentials, self.env_file.read_bytes())
                for value in config.validate(self.env_file).values():
                    if len(value) == 64:
                        self.assertNotIn(value, output + self.trace.read_text())

    def test_console_setup_requires_a_terminal_before_running_the_provider_command(self):
        for command in ("sms-otp", "landing-login"):
            with self.subTest(command=command):
                result = subprocess.run(["bash", str(self.root / "deploy.sh"), command],
                                        env=self.environment, capture_output=True, text=True)
                self.assertNotEqual(0, result.returncode)
                self.assertIn("needs an interactive terminal", result.stderr)
                self.assertFalse(self.trace.exists())
                self.assertEqual(self.original_credentials, self.env_file.read_bytes())


class PanelInstallerEnvironmentTests(unittest.TestCase):
    def test_standalone_panel_updates_select_their_backend_without_replacing_credentials(self):
        marker = 'python3 - "$ENV_FILE" <<\'PYTHON\'\n'
        with tempfile.TemporaryDirectory(prefix="makan-panel-settings-") as temporary:
            target = Path(temporary) / "production.env"
            for application in ("management", "testmanagement"):
                source = (ROOT / application / "setup.sh").read_text()
                program = source.split(marker, 1)[1].split("\nPYTHON", 1)[0]
                expected = "http://94.184.32.84" + (":8090" if application.startswith("test") else "")
                for configured in ("", "http://94.184.32.84", "http://94.184.32.84:8090",
                                   "http://127.0.0.1:4567"):
                    with self.subTest(application=application, configured=configured):
                        secret = "a" * 64
                        permissions = '{"GET /api/admin/v1/roles":"platform.roles.read"}'
                        target.write_text(f"SESSION_SECRET={secret}\nBACKEND_BASE_URL={configured}\n"
                                          f"PERMISSION_BINDINGS={permissions}\n")
                        target.chmod(0o600)
                        result = subprocess.run([sys.executable, "-c", program, str(target)],
                                                capture_output=True, text=True, check=True)
                        values = config.dotenv(target)
                        self.assertEqual(configured if configured.startswith("http://127.0.0.1")
                                         else expected, values["BACKEND_BASE_URL"])
                        self.assertEqual(f"https://{application}.makanapp.org", values["APP_ORIGIN"])
                        self.assertEqual(secret, values["SESSION_SECRET"])
                        self.assertEqual(permissions, values["PERMISSION_BINDINGS"])
                        self.assertEqual(0o600, target.stat().st_mode & 0o777)
                        self.assertNotIn(secret, result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
