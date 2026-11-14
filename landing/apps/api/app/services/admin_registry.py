"""Explicit operator-only replacement of the administrator phone registry."""

from sqlalchemy import delete, select, text
from sqlalchemy.orm import Session

from app.models import Admin, AdminOtp
from app.schemas.otp import normalize_phone
from app.services.auth import audit, revoke_all


def replace_owner(session: Session, phone: str) -> dict[str, int]:
    """Keep historical actor IDs while removing other logins and phone numbers."""
    phone = normalize_phone(phone)
    session.execute(text("SELECT pg_advisory_xact_lock(74120500)"))
    admins = list(
        session.scalars(select(Admin).order_by(Admin.created_at, Admin.id).with_for_update())
    )
    owner = next((row for row in admins if row.phone == phone), None)
    if owner is None:
        # Reuse an owner identity so the site's existing authorship and history remain intact.
        owner = next((row for row in admins if row.role == "owner" and row.is_active), None)
    if owner is None:
        owner = Admin(role="owner", phone=phone, is_active=True)
        session.add(owner)
        session.flush()
        admins.append(owner)
    removed = sum(bool(row.phone) and row.phone != phone for row in admins)
    for row in admins:
        revoke_all(session, row.id)
        row.email = None
        row.password_hash = None
        if row.id != owner.id:
            row.phone = None
            row.is_active = False
    owner.phone = phone
    owner.role = "owner"
    owner.is_active = True
    session.execute(delete(AdminOtp))
    result = {
        "active_admins": 1,
        "removed_phone_numbers": removed,
        "retired_accounts": len(admins) - 1,
    }
    audit(session, None, "admin.exclusive_owner", None, owner.id, result)
    session.flush()
    return result
