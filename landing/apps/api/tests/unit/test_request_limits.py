import asyncio

import httpx
import pytest
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Route

from app.core.middleware import RequestContextMiddleware


@pytest.mark.anyio
@pytest.mark.parametrize("method", ["POST", "PUT", "PATCH", "DELETE"])
async def test_admin_body_limit_rejects_before_reading_the_payload_in_a_route(method):
    calls = []

    async def update(request):
        calls.append(await request.body())
        return JSONResponse({"updated": True})

    app = RequestContextMiddleware(
        Starlette(routes=[Route("/api/v1/admin/crm/automations", update, methods=[method])])
    )
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    ) as client:
        small = await client.request(method, "/api/v1/admin/crm/automations", content=b"{}")
        assert small.status_code == 200
        calls.clear()

        async def chunks():
            yield b"x" * 16384
            yield b"x"

        large = await client.request(method, "/api/v1/admin/crm/automations", content=chunks())
        assert large.status_code == 413
        assert large.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"
        assert large.headers["cache-control"] == "no-store"
        assert not calls


@pytest.mark.anyio
async def test_incomplete_body_has_a_deadline_without_blocking_other_requests(monkeypatch):
    from app.core import middleware

    monkeypatch.setattr(middleware, "BODY_READ_SECONDS", 0.04, raising=False)
    started = asyncio.Event()
    reached_route = []

    async def route(request):
        reached_route.append(True)
        return JSONResponse({"ok": True})

    async def health(request):
        return JSONResponse({"status": "ok"})

    async def incomplete():
        yield b"{"
        started.set()
        await asyncio.Event().wait()

    app = RequestContextMiddleware(
        Starlette(
            routes=[
                Route("/api/v1/admin/crm/automations", route, methods=["PUT"]),
                Route("/health", health),
            ]
        )
    )
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    ) as client:
        task = asyncio.create_task(
            client.put("/api/v1/admin/crm/automations", content=incomplete())
        )
        await asyncio.wait_for(started.wait(), 1)
        assert (await client.get("/health")).status_code == 200
        try:
            result = await asyncio.wait_for(task, 0.3)
        except TimeoutError:
            pytest.fail("An incomplete request body can hold a connection indefinitely")
        assert result.status_code == 408
        assert result.json()["error"]["code"] == "REQUEST_TIMEOUT"
        assert not reached_route
