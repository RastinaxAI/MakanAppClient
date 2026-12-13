#!/usr/bin/env bash
# Read-only landing diagnosis. No SMS requests, account changes or secret output.
set -Eeuo pipefail
umask 077

ROOT="${MAKAN_ROOT:-/opt/makanapp}"
ENV_FILE="${MAKAN_ENV_FILE:-$ROOT/.env.production}"
DOCKER=(docker --host "${MAKAN_DOCKER_HOST:-unix:///var/run/docker.sock}")
[[ -f "$ROOT/compose.production.yaml" && -f "$ENV_FILE" ]] || {
  printf 'Existing deployment or credential file not found. Set MAKAN_ROOT/MAKAN_ENV_FILE.\n' >&2
  exit 1
}
[[ -t 0 && -t 1 ]] || { printf 'Run this check in an interactive SSH terminal.\n' >&2; exit 1; }
unset DOCKER_CONTEXT COMPOSE_PROFILES COMPOSE_FILE COMPOSE_PROJECT_NAME
while read -r key; do unset "$key"; done < <(python3 "$ROOT/deployment/config.py" keys)
python3 "$ROOT/deployment/config.py" validate --env-file "$ENV_FILE"

PROGRAM="$(cat <<'SMS_DIAGNOSTIC_PYTHON'
import json
import re
from getpass import getpass

import httpx
from sqlalchemy import inspect, text

from app.core.config import Settings
from app.core.security import Security
from app.db.session import build_engine
from app.services.sms import OTP_BASE_URL


def console_reachability():
    url = httpx.URL(OTP_BASE_URL).copy_with(path="/")
    try:
        with httpx.Client(timeout=5, follow_redirects=False) as client:
            response = client.head(url)
        return f"HTTP {response.status_code}"
    except httpx.TimeoutException:
        return "TIMEOUT"
    except httpx.RequestError:
        return "CONNECTION_FAILED"


def diagnose(phone):
    settings = Settings()
    security = Security(settings)
    engine = build_engine(settings)
    try:
        with engine.connect() as connection:
            transaction = connection.begin()
            connection.execute(text("SET TRANSACTION READ ONLY"))
            inspector = inspect(connection)
            sms_columns = {column["name"] for column in inspector.get_columns("sms_configuration")}
            admin_columns = {column["name"] for column in inspector.get_columns("admins")}
            schema_ready = "phone" in admin_columns and "encrypted_otp_api_key" in sms_columns
            report = {
                "environment": settings.app_env,
                "migration": connection.execute(text("SELECT version_num FROM alembic_version")).scalar(),
                "phone_and_console_schema_ready": schema_ready,
            }
            if not schema_ready:
                report["diagnosis"] = "MIGRATION_REQUIRED"
                transaction.rollback()
                return report
            admin = connection.execute(text("SELECT is_active FROM admins WHERE phone=:phone"), {"phone": phone}).first()
            report["phone_registered_as_active_admin"] = bool(admin and admin.is_active)
            report["active_admins"] = connection.execute(text("SELECT count(*) FROM admins WHERE is_active IS TRUE")).scalar()
            report["active_admins_with_phone"] = connection.execute(text("SELECT count(*) FROM admins WHERE is_active IS TRUE AND phone IS NOT NULL")).scalar()
            row = connection.execute(text("SELECT * FROM sms_configuration WHERE id=1")).mappings().first()
            console = bool(row and row["encrypted_otp_api_key"])
            credentials = console or bool(row and row["encrypted_username"] and row["encrypted_password"] and row["body_id"])
            report["sms_provider"] = "console_otp" if console else "legacy_pattern"
            report["sms_enabled"] = bool(row and row["enabled"])
            report["sms_credentials_present"] = credentials
            report["debug_mode"] = settings.app_env in ("development", "test") and bool(row["debug_mode"] if row else settings.auth_otp_debug)
            decryptable = False
            if credentials:
                try:
                    if console:
                        token = security.decrypt(row["encrypted_otp_api_key"], "sms:console-otp")
                        decryptable = bool(re.fullmatch(r"[a-fA-F0-9]{32}", token))
                    else:
                        decryptable = bool(security.decrypt(row["encrypted_username"], "sms:username") and security.decrypt(row["encrypted_password"], "sms:password"))
                except Exception:
                    # No ciphertext, plaintext or exception text is emitted.
                    decryptable = False
            report["sms_credentials_decryptable"] = decryptable
            latest = connection.execute(text("SELECT admin_id,delivered,debug_code FROM admin_otps WHERE phone_digest=:digest AND purpose='login' ORDER BY created_at DESC LIMIT 1"), {"digest": security.digest("otp-phone", phone)}).mappings().first()
            report["latest_login_request"] = {
                "exists": latest is not None,
                "matched_registered_admin": bool(latest and latest["admin_id"]),
                "provider_response_accepted": bool(latest and latest["admin_id"] and latest["delivered"] and not latest["debug_code"]),
                "debug_code": bool(latest and latest["debug_code"]),
            }
            if not report["sms_enabled"] or not credentials:
                report["diagnosis"] = "SMS_NOT_CONFIGURED"
            elif not report["phone_registered_as_active_admin"]:
                report["diagnosis"] = "PHONE_NOT_REGISTERED_AS_ACTIVE_ADMIN"
            elif report["debug_mode"]:
                report["diagnosis"] = "LOCAL_FIXED_OTP_MODE"
            elif not decryptable:
                report["diagnosis"] = "SMS_CREDENTIALS_CANNOT_BE_DECRYPTED"
            elif latest and not latest["admin_id"]:
                report["diagnosis"] = "PHONE_REGISTERED_AFTER_LAST_REQUEST"
            elif report["latest_login_request"]["provider_response_accepted"]:
                report["diagnosis"] = "PROVIDER_ACCEPTED_REQUEST_CARRIER_DELIVERY_UNCONFIRMED"
            else:
                report["diagnosis"] = "NO_SUCCESSFUL_PROVIDER_RESPONSE_FOR_THIS_PHONE"
            transaction.rollback()
            return report
    finally:
        engine.dispose()


try:
    phone = getpass("Administrator phone to check (hidden): ").strip()
    phone = phone.translate(str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789"))
    phone = re.sub(r"[\s()-]", "", phone)
    for prefix in ("+98", "0098"):
        if phone.startswith(prefix):
            phone = "0" + phone[len(prefix):]
            break
    if not re.fullmatch(r"09[0-9]{9}", phone):
        raise ValueError("Invalid phone")
    report = diagnose(phone)
    report["melipayamak_console_https"] = console_reachability()
    print(json.dumps(report, indent=2))
except Exception:
    print(json.dumps({"diagnosis": "CHECK_FAILED", "next_step": "Check migration/container health; no credentials or account data were changed."}))
    raise SystemExit(1) from None
SMS_DIAGNOSTIC_PYTHON
)"

"${DOCKER[@]}" compose --parallel 1 --project-directory "$ROOT" --env-file "$ENV_FILE" \
  -p makan-platform -f "$ROOT/compose.production.yaml" exec landing-api python -c "$PROGRAM"
