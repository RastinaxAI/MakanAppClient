"""Exercise the two backend routes and sanitized login diagnostics."""

import os
from pathlib import Path
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "check-login.sh"
TRACE = "05000000-0000-4000-8000-000000000001"


class LoginCheckTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix="makan-login-check-")
        self.addCleanup(temporary.cleanup)
        binary = Path(temporary.name)
        docker = binary / "docker"
        docker.write_text("""#!/usr/bin/env python3
import json, sys

command, *args = sys.argv[3:]
if command == 'ps':
    assert 'label=com.docker.compose.project=makan-platform' in args
    print(next(value.split('=')[-1] for value in args if value.startswith('label=com.docker.compose.service=')))
elif command == 'logs':
    print('Synthetic log detail that should stay private')
    print("[Makan auth] Upstream request failed {correlationId: '05000000-0000-4000-8000-000000000001', path: '/api/v1/auth/otp/challenges', status: 504, elapsedMs: 20012}")
elif command == 'exec':
    _, service, _, _, backend, origin, *paths = args
    host = {'app': 'learn', 'testapp': 'testlearn'}.get(service, service)
    assert origin == f'https://{host}.makanapp.org'
    assert backend == 'http://94.184.32.84' + (':8090' if host.startswith('test') else '')
    assert "process.env.COOKIE_SECURE === 'true'" in sys.stdin.read()
    print(json.dumps({'routingMatches': True, 'probes': [
        {'path': path, 'status': 200, 'elapsedMs': 6} for path in paths
    ]}))
else:
    raise SystemExit(90)
""")
        curl = binary / "curl"
        curl.write_text("#!/bin/bash\n[[ ${!#} == http://94.184.32.84:* ]] && printf '200 0.020 0.150'\n")
        docker.chmod(0o700)
        curl.chmod(0o700)
        self.env = dict(os.environ, PATH=str(binary) + os.pathsep + os.environ["PATH"])

    def run_check(self, *args):
        return subprocess.run(["bash", str(SCRIPT), *args], env=self.env,
                              text=True, capture_output=True, timeout=10)

    def test_port_selects_both_test_frontends_and_filters_trace(self):
        run = self.run_check("8090", "--trace", TRACE)
        self.assertEqual(0, run.returncode, run.stderr)
        self.assertIn("[testlearn container] routing_matches=true", run.stdout)
        self.assertIn("[testmanagement container] routing_matches=true", run.stdout)
        self.assertNotIn("[learn container]", run.stdout)
        self.assertIn(f"trace={TRACE} /api/v1/auth/otp/challenges HTTP 504", run.stdout)
        self.assertNotIn("Synthetic log detail", run.stdout)

    def test_default_checks_all_sites_and_bare_trace_keeps_test_scope(self):
        all_sites = self.run_check()
        self.assertEqual(0, all_sites.returncode, all_sites.stderr)
        for host in ("learn", "management", "testlearn", "testmanagement"):
            self.assertIn(f"[{host} container] routing_matches=true", all_sites.stdout)
        trace = self.run_check(TRACE)
        self.assertEqual(0, trace.returncode, trace.stderr)
        self.assertIn(f"trace={TRACE}", trace.stdout)
        self.assertNotIn("[learn container]", trace.stdout)

    def test_invalid_target_gets_a_port_and_correlation_hint(self):
        run = self.run_check("8123")
        self.assertEqual(2, run.returncode)
        self.assertIn("use port 80 or 8090, or copy the full login correlation ID", run.stderr)
        self.assertEqual("", run.stdout)
