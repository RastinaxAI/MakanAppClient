import asyncio
import json
import os
import sys
from contextlib import suppress
from io import BytesIO
from textwrap import dedent

import httpx
import pytest
from PIL import Image
from starlette.formparsers import MultiPartParser

from app.main import create_app
from tests.client import api_client
from tests.integration.test_leads import form
from tests.integration.test_phone_otp import enter
from tests.integration.test_phone_otp import phone_context as phone_context

pytestmark = [pytest.mark.integration, pytest.mark.anyio]


@pytest.mark.parametrize("forged", [False, True])
async def test_anonymous_upload_cannot_trigger_multipart_parser(phone_context, monkeypatch, forged):
    config, _, _, _ = phone_context
    parsed = []
    original = MultiPartParser.parse

    async def observe(parser):
        parsed.append(True)
        return await original(parser)

    monkeypatch.setattr(MultiPartParser, "parse", observe)
    async with api_client(create_app(config)) as client:
        if forged:
            client.cookies.set("makan_session", "A" * 43)
        result = await client.post(
            "/api/v1/admin/media",
            headers={"Origin": "http://testserver"},
            data={"alt_text": "Untrusted multipart fixture"},
            files=[("file", (f"part-{i}.png", b"x", "image/png")) for i in range(16)],
        )
        assert result.status_code == 401
        assert not parsed, "Unauthenticated input reached the multipart parser"


@pytest.mark.parametrize("page", [str(2**63), "9" * 1000])
async def test_oversized_pagination_is_rejected_before_database(phone_context, page):
    config, _, _, _ = phone_context
    async with api_client(create_app(config)) as client:
        for path in ("features", "audiences", "faqs", "learn/contents"):
            response = await client.get("/api/v1/" + path, params={"page": page})
            assert response.status_code == 422, (path, response.status_code)
            assert (await client.get("/api/v1/health/live")).status_code == 200


async def test_upload_rejects_extra_files_fields_and_missing_fields(phone_context, tmp_path):
    config, _, _, _ = phone_context
    config = config.model_copy(update={"media_root": tmp_path})
    image = BytesIO()
    Image.new("RGB", (4, 4), "white").save(image, format="PNG")
    file = ("image.png", image.getvalue(), "image/png")
    async with api_client(create_app(config)) as client:
        await enter(client)
        token = (await client.get("/api/v1/admin/auth/csrf")).json()["csrf_token"]
        headers = {"Origin": "http://testserver", "X-CSRF-Token": token}
        for fields, files in (
            ({"alt_text": "fixture"}, [("file", file), ("file", file)]),
            ({"alt_text": "fixture", "unexpected": "x"}, [("file", file)]),
            ({}, [("file", file)]),
        ):
            response = await client.post(
                "/api/v1/admin/media", headers=headers, data=fields, files=files
            )
            assert response.status_code in (400, 422), response.status_code
        assert not list(tmp_path.iterdir())


async def test_forged_identity_and_method_override_never_grant_admin(phone_context):
    config, _, _, ids = phone_context
    async with api_client(create_app(config)) as client:
        headers = {
            "X-Role": "owner",
            "X-Admin-Id": str(ids["owner"]),
            "Authorization": "Bearer " + "A" * 43,
            "X-Forwarded-For": "127.0.0.1",
        }
        client.cookies.set("makan_session", "A" * 43)
        for path in ("accounts", "auth/me", "settings/sms", "leads", "crm/dashboard", "media"):
            response = await client.get("/api/v1/admin/" + path, headers=headers)
            assert response.status_code == 401
        for override in ("PATCH", "DELETE", "PUT"):
            response = await client.post(
                "/api/v1/admin/accounts",
                headers={**headers, "X-HTTP-Method-Override": override},
                json={"phone": "09129999999", "role": "owner", "confirmation_code": "111111"},
            )
            assert response.status_code in (401, 403)


async def test_malformed_payload_burst_does_not_crash_or_create_sessions(phone_context):
    from sqlalchemy import func, select
    from sqlalchemy.orm import Session

    from app.models import AdminSession

    config, engine, _, _ = phone_context
    payloads = [
        b"{",
        b"[]",
        b"null",
        b'{"phone":null}',
        b'{"phone":{"$ne":null}}',
        b'{"phone":"09120000001","role":"owner"}',
        b'{"phone":"\\ud800"}',
        b'{"phone":NaN}',
        b'{"phone":' + b"[" * 1200 + b"0" + b"]" * 1200 + b"}",
        b'{"phone":' + b"9" * 5000 + b"}",
    ]
    async with api_client(create_app(config)) as client:
        gate = asyncio.Semaphore(3)

        async def attack(payload):
            async with gate:
                response = await client.post(
                    "/api/v1/admin/auth/otp/request",
                    content=payload,
                    headers={"Content-Type": "application/json", "Origin": "http://testserver"},
                )
                assert 400 <= response.status_code < 500
                assert "Traceback" not in response.text

        await asyncio.gather(*(attack(payload) for payload in payloads))
        assert (await client.get("/api/v1/health/live")).status_code == 200
    with Session(engine) as session:
        assert session.scalar(select(func.count()).select_from(AdminSession)) == 0


@pytest.mark.parametrize("kind", ["demo", "contact"])
@pytest.mark.parametrize("text", ["Fixture \ud800", "Fixture \udfff"])
async def test_invalid_unicode_in_public_forms_is_a_client_error(phone_context, kind, text):
    config, _, _, _ = phone_context
    async with api_client(create_app(config)) as client:
        payload = await form(client, kind, full_name=text)
        response = await client.post(
            "/api/v1/leads/demo" if kind == "demo" else "/api/v1/contact",
            content=json.dumps(payload, ensure_ascii=True).encode("ascii"),
            headers={"Origin": "http://testserver", "Content-Type": "application/json"},
        )
        assert response.status_code == 422
        assert (await client.get("/api/v1/health/live")).status_code == 200


async def test_http_service_survives_four_incomplete_upload_connections(
    phone_context, tmp_path, request
):
    config, _, _, _ = phone_context
    ready = tmp_path / "fixture-port.txt"
    log_path = tmp_path / "fixture-http.log"
    program = dedent(
        """
        import socket, sys
        from pathlib import Path
        import uvicorn
        from app.core import middleware
        from app.main import create_app

        middleware.BODY_READ_SECONDS = 0.2
        listener = socket.socket()
        listener.bind(("127.0.0.1", 0))
        listener.listen(16)
        Path(sys.argv[1]).write_text(str(listener.getsockname()[1]))
        server = uvicorn.Server(uvicorn.Config(
            create_app(), log_level="error", access_log=False, proxy_headers=False
        ))
        server.run(sockets=[listener])
        """
    )
    with log_path.open("wb") as log:
        process = await asyncio.create_subprocess_exec(
            sys.executable,
            "-c",
            program,
            str(ready),
            env={**os.environ, "DATABASE_URL": config.database_url.get_secret_value()},
            stdout=log,
            stderr=log,
        )
    try:
        # Starting a fresh interpreter under a full-suite CPU load needs separate grace.
        for _ in range(300):
            if ready.exists() or process.returncode is not None:
                break
            await asyncio.sleep(0.05)
        assert ready.exists(), "Isolated HTTP fixture failed: " + log_path.read_text()[-1500:]
        port = int(ready.read_text())
        async with httpx.AsyncClient(base_url=f"http://127.0.0.1:{port}", timeout=2) as client:
            deadline = asyncio.get_running_loop().time() + 10
            while asyncio.get_running_loop().time() < deadline:
                try:
                    response = await client.get("/api/v1/health/live", timeout=0.5)
                    if response.status_code == 200:
                        break
                except httpx.TransportError:
                    pass
                await asyncio.sleep(0.05)
            else:
                pytest.fail("The isolated API never became ready")

            async def partial_upload():
                reader, writer = await asyncio.open_connection("127.0.0.1", port)
                try:
                    writer.write(
                        b"POST /api/v1/admin/media HTTP/1.1\r\nHost: testserver\r\n"
                        b"Content-Type: multipart/form-data; boundary=fixture\r\n"
                        b"Content-Length: 100\r\n\r\n--fixture"
                    )
                    await writer.drain()
                    assert (await client.get("/api/v1/health/live")).status_code == 200
                    response = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), 2)
                    assert response.startswith(b"HTTP/1.1 408 ")
                    assert b"connection: close" in response.lower()
                finally:
                    writer.close()
                    with suppress(ConnectionError):
                        await writer.wait_closed()

            await asyncio.gather(*(partial_upload() for _ in range(4)))
            assert (await client.get("/api/v1/health/live")).status_code == 200
            assert (await client.get("/api/v1/admin/auth/me")).status_code == 401

            gate = asyncio.Semaphore(4)
            latencies = []

            async def mixed_attack(index):
                async with gate:
                    started = asyncio.get_running_loop().time()
                    kind = index % 4
                    if kind == 0:
                        result = await client.get("/api/v1/features", params={"page": str(2**63)})
                        assert result.status_code == 422
                    elif kind == 1:
                        result = await client.get(
                            "/api/v1/admin/accounts",
                            headers={"Cookie": "makan_session=" + "A" * 43, "X-Role": "owner"},
                        )
                        assert result.status_code == 401
                    elif kind == 2:
                        result = await client.post(
                            "/api/v1/admin/auth/otp/request",
                            content=b"{",
                            headers={"Content-Type": "application/json"},
                        )
                        assert result.status_code in (400, 422)
                    else:
                        result = await client.post(
                            "/api/v1/admin/media",
                            data={"alt_text": "Untrusted upload"},
                            files={"file": ("fixture.png", b"x", "image/png")},
                        )
                        assert result.status_code == 401
                    latencies.append((asyncio.get_running_loop().time() - started) * 1000)
                    if index % 10 == 0:
                        assert (await client.get("/api/v1/health/live")).status_code == 200

            await asyncio.gather(*(mixed_attack(index) for index in range(80)))
            assert (await client.get("/api/v1/health/live")).status_code == 200
            request.node.user_properties.extend(
                [
                    ("bounded_http_attack_requests", 84),
                    ("maximum_attack_concurrency", 4),
                    ("attack_response_p95_ms", round(sorted(latencies)[75], 2)),
                ]
            )
    finally:
        if process.returncode is None:
            process.terminate()
            try:
                await asyncio.wait_for(process.wait(), 5)
            except TimeoutError:
                process.kill()
                await process.wait()
