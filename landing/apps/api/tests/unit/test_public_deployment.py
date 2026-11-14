import json
import subprocess
import sys
from pathlib import Path

import pytest


def render(tmp_path, environment):
    script = (Path(__file__).resolve().parents[4] / "setup.sh").read_text()
    marker = 'python3 - "$RUNTIME_DIR/compose.source.json" "$RUNTIME_COMPOSE" <<\'PY\'\n'
    program = script.split(marker, 1)[1].split("\nPY\n", 1)[0]
    source, output = tmp_path / "source.json", tmp_path / "runtime.json"
    source.write_text(
        json.dumps(
            {
                "services": {
                    "api": {"environment": environment},
                    "web": {"networks": {"application": {}}},
                    "db": {},
                    "caddy": {},
                }
            }
        )
    )
    result = subprocess.run(
        [sys.executable, "-c", program, str(source), str(output)],
        capture_output=True,
        text=True,
        check=False,
    )
    return result, output


def test_public_nginx_runtime_keeps_internal_services_on_loopback(tmp_path):
    result, output = render(
        tmp_path,
        {
            "APP_ENV": "production",
            "AUTH_OTP_DEBUG": "false",
            "AUTH_LEGACY_PASSWORD_LOGIN": "false",
        },
    )
    assert result.returncode == 0, result.stderr
    services = json.loads(output.read_text())["services"]
    assert "caddy" not in services
    assert "ports" not in services["db"]
    for name in ("web", "api"):
        assert all(port["host_ip"] == "127.0.0.1" for port in services[name]["ports"])


@pytest.mark.parametrize(
    "unsafe",
    [
        {"APP_ENV": "development"},
        {"APP_ENV": "test"},
        {"APP_ENV": ""},
        {"AUTH_OTP_DEBUG": "true"},
        {"AUTH_LEGACY_PASSWORD_LOGIN": "true"},
    ],
)
def test_public_nginx_runtime_rejects_unsafe_authentication_before_writing(tmp_path, unsafe):
    result, output = render(
        tmp_path,
        {
            "APP_ENV": "production",
            "AUTH_OTP_DEBUG": "false",
            "AUTH_LEGACY_PASSWORD_LOGIN": "false",
            **unsafe,
        },
    )
    assert result.returncode != 0
    assert not output.exists()
