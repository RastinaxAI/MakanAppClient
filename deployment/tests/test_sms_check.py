"""The SMS probe must read the running server without mutating accounts or sending SMS."""

import ast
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


class SmsCheckTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="makan-sms-check-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        for name in ("deployment/config.py", ".env.production.example", "compose.production.yaml"):
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / name, path)
        self.credentials = self.root / ".env.production"
        with redirect_stdout(io.StringIO()):
            config.initialize(self.credentials)
        self.before = self.credentials.read_bytes()
        binary = self.root / "bin"
        binary.mkdir()
        self.trace = self.root / "trace.json"
        docker = binary / "docker"
        docker.write_text("""#!/usr/bin/env python3
import json, os, pathlib, sys
pathlib.Path(os.environ['CHECK_TRACE']).write_text(json.dumps(sys.argv[1:]))
print('{"diagnosis":"CHECK_EXECUTED"}')
""")
        docker.chmod(0o700)
        self.environment = dict(os.environ, PATH=str(binary) + os.pathsep + os.environ["PATH"],
                                MAKAN_ROOT=str(self.root), MAKAN_ENV_FILE=str(self.credentials),
                                CHECK_TRACE=str(self.trace), COMPOSE_PROJECT_NAME="unrelated")

    def test_probe_uses_the_existing_api_and_private_credential_file(self):
        code, output = run_terminal(["bash", str(ROOT / "deployment/check-sms.sh")],
                                    env=self.environment, timeout=15)
        self.assertEqual(0, code, output)
        self.assertIn('"diagnosis":"CHECK_EXECUTED"', output)
        args = json.loads(self.trace.read_text())
        self.assertEqual("makan-platform", args[args.index("-p") + 1])
        self.assertEqual(str(self.credentials), args[args.index("--env-file") + 1])
        self.assertEqual(["exec", "landing-api", "python", "-c"], args[args.index("exec"):-1])
        self.assertIn("SET TRANSACTION READ ONLY", args[-1])
        self.assertNotIn("run", args)
        self.assertEqual(self.before, self.credentials.read_bytes())
        for value in config.validate(self.credentials).values():
            if len(value) == 64:
                self.assertNotIn(value, output + self.trace.read_text())

    def test_phone_input_requires_an_interactive_terminal(self):
        result = subprocess.run(["bash", str(ROOT / "deployment/check-sms.sh")],
                                env=self.environment, capture_output=True, text=True)
        self.assertNotEqual(0, result.returncode)
        self.assertIn("interactive SSH terminal", result.stderr)
        self.assertFalse(self.trace.exists())

    def test_embedded_program_only_executes_read_only_sql_and_never_calls_sms(self):
        shell = (ROOT / "deployment/check-sms.sh").read_text()
        source = shell.split("<<'SMS_DIAGNOSTIC_PYTHON'\n", 1)[1].split("\nSMS_DIAGNOSTIC_PYTHON", 1)[0]
        tree = ast.parse(source)
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
                self.assertNotIn(node.func.id, {"send_code", "console_code", "provider_call", "request_code"})
                if node.func.id == "text":
                    self.assertIsInstance(node.args[0], ast.Constant)
                    self.assertTrue(node.args[0].value.startswith(("SELECT ", "SET TRANSACTION READ ONLY")))


if __name__ == "__main__":
    unittest.main()
