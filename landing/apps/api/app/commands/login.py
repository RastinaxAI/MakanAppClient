"""Prepare a registered administrator and console OTP atomically on the trusted host."""

import os
from getpass import getpass

from cryptography.exceptions import InvalidTag
from sqlalchemy import delete, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.security import Security
from app.db.session import build_engine
from app.models import AdminOtp, SmsConfiguration
from app.schemas.otp import normalize_otp_api_key, normalize_phone
from app.services.admin_registry import ensure_login_phone
from app.services.auth import audit


def prepare_login(session: Session, security: Security, phone: str, api_key: str | None) -> str:
    """Caller owns the transaction; any configuration failure rolls back the phone binding."""
    phone = normalize_phone(phone)
    api_key = normalize_otp_api_key(api_key) if api_key else None
    registration = ensure_login_phone(session, phone)
    session.execute(text("SELECT pg_advisory_xact_lock(74120800)"))
    row = session.get(SmsConfiguration, 1)
    if not api_key:
        if not row or not row.encrypted_otp_api_key:
            raise ValueError("No console OTP key is saved. Run landing-login and enter the key.")
        try:
            normalize_otp_api_key(security.decrypt(row.encrypted_otp_api_key, "sms:console-otp"))
        except (InvalidTag, ValueError, TypeError):
            raise ValueError(
                "The saved OTP key cannot be read. Preserve AUTH_MFA_KEY "
                "and enter the OTP key again."
            ) from None
    changed = bool(api_key or not row.enabled or row.debug_mode)
    if changed:
        if not row:
            row = SmsConfiguration(id=1, row_version=1)
            session.add(row)
        if api_key:
            row.encrypted_otp_api_key = security.encrypt(api_key, "sms:console-otp")
            row.encrypted_username = row.encrypted_password = None
            row.body_id = None
        row.enabled = True
        row.debug_mode = False
        row.row_version += 1
        session.execute(delete(AdminOtp))
        audit(session, None, "settings.sms_operator_login", None, entity_type="settings")
    elif registration != "already_registered":
        session.execute(
            delete(AdminOtp).where(AdminOtp.phone_digest == security.digest("otp-phone", phone))
        )
    session.flush()
    return registration


def main():
    if not os.isatty(0) or not os.isatty(1):
        raise SystemExit("Landing login setup requires an interactive terminal (ssh -t).")
    try:
        phone = normalize_phone(getpass("Administrator phone (hidden): "))
        supplied = getpass("Console OTP API key or full HTTPS URL (Enter keeps the saved key): ")
        api_key = normalize_otp_api_key(supplied) if supplied.strip() else None
    except ValueError:
        raise SystemExit("Invalid phone or console OTP key; nothing changed.") from None
    settings = Settings()
    engine = build_engine(settings)
    try:
        with Session(engine) as session, session.begin():
            registration = prepare_login(session, Security(settings), phone, api_key)
        print(f"Landing login ready: {registration}; console OTP enabled; debug disabled.")
        print("No SMS was sent. Request a fresh code at https://makanapp.org/admin/login")
        print("If you recently requested a code, wait 60 seconds before requesting another.")
    except ValueError as error:
        raise SystemExit(str(error)) from None
    except SQLAlchemyError:
        raise SystemExit(
            "Database check failed; no changes committed. Check migrations and health."
        ) from None
    finally:
        engine.dispose()


if __name__ == "__main__":
    main()
