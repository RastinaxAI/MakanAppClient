"""Support encrypted console OTP credentials while preserving existing SMS settings."""

import sqlalchemy as sa

from alembic import op

revision = "0010_console_otp"
down_revision = "0009_demo_crm"
branch_labels = depends_on = None


def upgrade():
    op.add_column("sms_configuration", sa.Column("encrypted_otp_api_key", sa.LargeBinary()))


def downgrade():
    raise RuntimeError("Destructive downgrade disabled; use a reviewed forward migration")
