import json

import httpx
import pytest
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.commands import login as login_command
from app.commands.login import prepare_login
from app.core.config import Settings
from app.core.security import Security
from app.main import create_app
from app.models import Admin, AuditLog, SmsConfiguration
from tests.client import api_client

pytestmark = pytest.mark.integration
PHONE = "09120000001"
KEY = "c" * 32


def configuration(runtime):
    return Settings(database_url=runtime.render_as_string(hide_password=False))


def test_setup_keeps_the_existing_legacy_owner_identity_and_other_admins(database_factory):
    with database_factory() as (_, runtime, engine):
        security = Security(configuration(runtime))
        with Session(engine) as session, session.begin():
            owner = Admin(email="owner@example.org", password_hash="existing-hash", role="owner")
            editor = Admin(phone="09120000002", role="editor")
            session.add_all([owner, editor])
            session.flush()
            owner_id, editor_id = owner.id, editor.id
        with Session(engine) as session, session.begin():
            assert prepare_login(session, security, "+۹۸۹۱۲۰۰۰۰۰۰۱", KEY) == "bound_legacy_owner"
        with Session(engine) as session:
            owner = session.get(Admin, owner_id)
            editor = session.get(Admin, editor_id)
            assert owner.phone == PHONE and owner.email == "owner@example.org"
            assert owner.password_hash == "existing-hash" and owner.is_active
            assert editor.phone == "09120000002" and editor.is_active and editor.role == "editor"
            assert session.scalar(select(func.count()).select_from(Admin)) == 2
            row = session.get(SmsConfiguration, 1)
            encrypted, version = row.encrypted_otp_api_key, row.row_version
            assert encrypted != KEY.encode()
            assert security.decrypt(encrypted, "sms:console-otp") == KEY
            audit_count = session.scalar(select(func.count()).select_from(AuditLog))
        with Session(engine) as session, session.begin():
            assert prepare_login(session, security, PHONE, None) == "already_registered"
        with Session(engine) as session:
            row = session.get(SmsConfiguration, 1)
            assert row.encrypted_otp_api_key == encrypted and row.row_version == version
            assert session.scalar(select(func.count()).select_from(AuditLog)) == audit_count


@pytest.mark.parametrize("kind", ["different_phone", "inactive", "ambiguous_owners"])
def test_setup_refuses_to_replace_or_activate_existing_accounts(database_factory, kind):
    with database_factory() as (_, runtime, engine):
        security = Security(configuration(runtime))
        with Session(engine) as session, session.begin():
            if kind == "different_phone":
                session.add(Admin(role="owner", phone="09120000003"))
            elif kind == "inactive":
                session.add(Admin(role="owner", phone=PHONE, is_active=False))
            else:
                session.add_all([Admin(role="owner"), Admin(role="owner")])
        with pytest.raises(ValueError), Session(engine) as session, session.begin():
            prepare_login(session, security, PHONE, KEY)
        with Session(engine) as session:
            assert session.get(SmsConfiguration, 1) is None
            assert session.scalar(select(func.count()).select_from(AuditLog)) == 0
            active = select(Admin.id).where(Admin.phone == PHONE, Admin.is_active)
            assert session.scalar(active) is None


@pytest.mark.parametrize("registry", ["empty", "legacy"])
def test_missing_saved_otp_key_rolls_back_the_admin_change(database_factory, registry):
    with database_factory() as (_, runtime, engine):
        security = Security(configuration(runtime))
        if registry == "legacy":
            with Session(engine) as session, session.begin():
                session.add(Admin(role="owner", email="owner@example.org"))
        with pytest.raises(ValueError, match="No console OTP key"), Session(engine) as session:
            with session.begin():
                prepare_login(session, security, PHONE, None)
        with Session(engine) as session:
            assert session.scalar(select(Admin.id).where(Admin.phone == PHONE)) is None
            assert session.get(SmsConfiguration, 1) is None
            assert session.scalar(select(func.count()).select_from(AuditLog)) == 0


def test_unreadable_saved_key_rolls_back_and_explicit_reentry_can_repair_it(database_factory):
    with database_factory() as (_, runtime, engine):
        security = Security(configuration(runtime))
        with Session(engine) as session, session.begin():
            session.add(Admin(role="owner"))
            session.add(SmsConfiguration(id=1, encrypted_otp_api_key=b"unreadable", row_version=1))
        with pytest.raises(ValueError, match="cannot be read"), Session(engine) as session:
            with session.begin():
                prepare_login(session, security, PHONE, None)
        with Session(engine) as session:
            assert session.scalar(select(Admin.phone)) is None
            assert session.get(SmsConfiguration, 1).encrypted_otp_api_key == b"unreadable"
        with Session(engine) as session, session.begin():
            prepare_login(session, security, PHONE, KEY)
        with Session(engine) as session:
            assert security.decrypt(
                session.get(SmsConfiguration, 1).encrypted_otp_api_key, "sms:console-otp"
            ) == KEY


def test_setup_requires_private_interactive_input(monkeypatch):
    monkeypatch.setattr(login_command.os, "isatty", lambda descriptor: False)
    with pytest.raises(SystemExit, match="interactive terminal"):
        login_command.main()


@pytest.mark.anyio
async def test_setup_then_real_production_login_contract_uses_provider_code(database_factory):
    with database_factory() as (_, runtime, engine):
        settings = Settings(
            database_url=runtime.render_as_string(hide_password=False),
            app_env="production",
            auth_allowed_origins=["https://makanapp.org"],
        )
        with Session(engine) as session, session.begin():
            assert prepare_login(session, Security(settings), PHONE, KEY) == "created"
        app = create_app(settings)
        deliveries = []

        def deliver(request):
            assert request.method == "POST"
            assert str(request.url) == "https://console.melipayamak.com/api/send/otp/" + KEY
            assert json.loads(request.content) == {"to": PHONE}
            deliveries.append(True)
            return httpx.Response(200, json={"code": "0123456789", "status": "عملیات موفق"})

        async with api_client(app, "https://makanapp.org") as client:
            app.state.sms_test_transport = httpx.MockTransport(deliver)
            client.headers.update(
                {
                    "X-Makan-Proxy-Key": settings.proxy_shared_secret.get_secret_value(),
                    "X-Makan-Client-IP": "127.0.0.1",
                }
            )

            async def action(path, body):
                csrf = (await client.get("/api/v1/admin/auth/csrf")).json()["csrf_token"]
                return await client.post(
                    "/api/v1/admin/" + path,
                    headers={"Origin": "https://makanapp.org", "X-CSRF-Token": csrf},
                    json=body,
                )

            response = await action("auth/otp/request", {"phone": PHONE})
            assert response.status_code == 200 and not response.json()["debug"]
            assert deliveries == [True] and "0123456789" not in response.text
            response = await action("auth/otp/verify", {"phone": PHONE, "code": "۰۱۲۳۴۵۶۷۸۹"})
            assert response.status_code == 200 and response.json()["role"] == "owner"
            assert "Secure" in response.headers["set-cookie"]
            assert "HttpOnly" in response.headers["set-cookie"]
