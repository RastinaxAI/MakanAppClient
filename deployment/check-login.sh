#!/usr/bin/env bash
# Read-only diagnostics for testlearn OTP timeouts. All network probes are GETs.
set -Eeuo pipefail

exec python3 - "$@" <<'PY'
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
import re
import subprocess
from uuid import UUID

BACKEND = "94.184.32.84"
PORTS = (8090, 80)
PATHS = ("/health/live", "/health/ready", "/swagger/index.html", "/api/v1/me")
TRACE_LOG = re.compile(
    r"\[Makan auth\] Upstream request failed\s*\{\s*"
    r"correlationId: ['\"]([a-f0-9-]{36})['\"],\s*"
    r"path: ['\"](/api/v1/(?:auth/otp/(?:challenges|verify)|me))['\"],\s*"
    r"status: (503|504),\s*elapsedMs: ([0-9]{1,9}),?\s*\}"
)

CONTAINER_PROBE = r"""
const http = require('node:http');
const origin = process.argv[2];
const paths = process.argv.slice(3);

function probe(path) {
  return new Promise(resolve => {
    const started = performance.now();
    const elapsed = () => Math.round(performance.now() - started);
    const timeout = path === '/health/ready' ? 17000 : 8000;
    let connected = false;
    const request = http.get(origin + path, {agent: false, signal: AbortSignal.timeout(timeout)}, response => {
      resolve({path, status: response.statusCode, elapsedMs: elapsed()});
      response.destroy();
    });
    request.on('socket', socket => socket.once('connect', () => { connected = true; }));
    request.on('error', error => {
      const phase = connected ? 'HTTP' : 'TCP';
      const result = error.name === 'AbortError' ? `${phase}_TIMEOUT` : `${phase}_ERROR`;
      resolve({path, result, elapsedMs: elapsed()});
    });
  });
}

Promise.all(paths.map(probe)).then(probes => console.log(JSON.stringify({
  routingMatches: process.env.BACKEND_BASE_URL === origin &&
    process.env.APP_ORIGIN === 'https://testlearn.makanapp.org',
  probes,
})));
"""


def probe(address, port, path):
    authority = BACKEND if port == 80 else f"{BACKEND}:{port}"
    deadline = 17 if path == "/health/ready" else 8
    timing = ""
    try:
        response = subprocess.run(
            ["curl", "--disable", "--noproxy", "*", "--silent", "--output", "/dev/null",
             "--connect-timeout", "4", "--max-time", str(deadline), "--header", f"Host: {authority}",
             "--write-out", "%{http_code} %{time_connect} %{time_total}", f"http://{address}:{port}{path}"],
            capture_output=True, text=True, timeout=deadline + 2,
        )
        status, connect, total = response.stdout.split()
        timing = f" elapsed_ms={round(float(total) * 1000)}"
        if status != "000":
            result = f"HTTP {int(status)}"
        else:
            phase = "HTTP" if float(connect) > 0 else "TCP"
            result = f"{phase}_{'TIMEOUT' if response.returncode == 28 else 'ERROR'}"
    except (OSError, ValueError, subprocess.TimeoutExpired):
        result = "PROBE_UNAVAILABLE"
    return f"{address}:{port}{path} {result}{timing}"


def probe_host(address, label):
    jobs = [(address, port, path) for port in PORTS for path in PATHS]
    with ThreadPoolExecutor(max_workers=len(jobs)) as workers:
        for result in workers.map(lambda job: probe(*job), jobs):
            print(f"[{label}] {result}", flush=True)


def check_backend():
    try:
        response = subprocess.run(
            ["ss", "-H", "-ltn", "( sport = :80 or sport = :8090 )"],
            capture_output=True, text=True, check=True, timeout=5,
        )
        listeners = [line.split()[3] for line in response.stdout.splitlines() if len(line.split()) >= 4]
        print("[backend listeners] " + (", ".join(listeners) or "NONE"), flush=True)
    except (OSError, subprocess.SubprocessError):
        print("[backend listeners] UNAVAILABLE", flush=True)
    probe_host("127.0.0.1", "backend loopback")


def check_frontend(trace):
    environment = dict(os.environ)
    environment.pop("DOCKER_CONTEXT", None)
    engine = ["docker", "--host", environment.get("MAKAN_DOCKER_HOST", "unix:///var/run/docker.sock")]

    def docker(*arguments, program=None, timeout=10):
        return subprocess.run(engine + list(arguments), env=environment, input=program,
                              capture_output=True, text=True, timeout=timeout)

    try:
        containers = docker("ps", "--filter", "label=com.docker.compose.project=makan-platform",
                            "--filter", "label=com.docker.compose.service=testapp", "--format", "{{.ID}}")
        containers.check_returncode()
        ids = containers.stdout.split()
        if len(ids) != 1:
            print("[testlearn container] EXPECTED_ONE_RUNNING_TESTAPP", flush=True)
            return
        container = ids[0]
        if trace:
            logs = docker("logs", "--tail", "2000", container)
            matches = [event for event in TRACE_LOG.findall(logs.stdout + "\n" + logs.stderr) if event[0] == trace]
            if matches:
                _, path, status, elapsed = matches[-1]
                print(f"[trace] {trace} {path} HTTP {status} elapsed_ms={elapsed}", flush=True)
            else:
                print(f"[trace] {'LOGS_UNAVAILABLE' if logs.returncode else 'NOT_IN_RECENT_TESTAPP_LOGS'}", flush=True)

        origin = f"http://{BACKEND}:8090"
        response = docker("exec", "-i", container, "node", "-", origin, *PATHS, program=CONTAINER_PROBE, timeout=20)
        response.check_returncode()
        data = json.loads(response.stdout)
        print(f"[testlearn container] routing_matches={str(data['routingMatches']).lower()}", flush=True)
        for item in data["probes"]:
            result = f"HTTP {item['status']}" if "status" in item else item["result"]
            print(f"[testlearn container] {origin}{item['path']} {result} elapsed_ms={item['elapsedMs']}", flush=True)
    except (OSError, ValueError, KeyError, subprocess.SubprocessError):
        print("[testlearn container] DIAGNOSTICS_UNAVAILABLE", flush=True)


parser = argparse.ArgumentParser(description="Check Makan's login path without sending an OTP.")
parser.add_argument("trace", nargs="?", type=UUID, help="optional login correlation ID")
parser.add_argument("--backend", action="store_true", help="run on 94.184.32.84 to check local API listeners")
args = parser.parse_args()
if args.backend:
    check_backend()
else:
    with ThreadPoolExecutor(max_workers=1) as worker:
        host = worker.submit(probe_host, BACKEND, "frontend host")
        check_frontend(str(args.trace) if args.trace else None)
        host.result()
PY
