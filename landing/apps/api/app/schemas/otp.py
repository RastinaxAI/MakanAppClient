import re
from typing import Literal
from urllib.parse import urlsplit

from pydantic import Field, SecretStr, field_validator

from app.schemas.common import StrictSchema

OTP_CODE_PATTERN = r"^[0-9]{6,10}$"


def normalize_otp_api_key(value: str) -> str:
    value = value.strip()
    if "://" in value:
        url = urlsplit(value)
        if (
            url.scheme != "https"
            or url.netloc != "console.melipayamak.com"
            or url.query
            or url.fragment
            or not url.path.startswith("/api/send/otp/")
        ):
            raise ValueError("نشانی سرویس رمز یک‌بارمصرف معتبر نیست.")
        value = url.path.removeprefix("/api/send/otp/")
    if not re.fullmatch(r"[0-9a-fA-F]{32}", value):
        raise ValueError("کلید سرویس رمز یک‌بارمصرف معتبر نیست.")
    return value


def normalize_phone(value: str) -> str:
    value = value.translate(str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789"))
    value = re.sub(r"[\s()-]", "", value)
    if value.startswith("+98"):
        value = "0" + value[3:]
    elif value.startswith("0098"):
        value = "0" + value[4:]
    if not re.fullmatch(r"09[0-9]{9}", value):
        raise ValueError("شماره همراه معتبر ایران را وارد کنید.")
    return value


class OtpRequest(StrictSchema):
    phone: str = Field(min_length=10, max_length=24)

    @field_validator("phone")
    @classmethod
    def normalize(cls, value):
        return normalize_phone(value)


class OtpVerify(OtpRequest):
    code: str = Field(pattern=OTP_CODE_PATTERN)

    @field_validator("code", mode="before")
    @classmethod
    def digits(cls, value):
        return (
            value.translate(str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")).strip()
            if isinstance(value, str)
            else value
        )


class OtpStatus(StrictSchema):
    accepted: bool = True
    retry_after: int = 60
    expires_in: int = 300
    debug: bool = False
    message: str = "اگر شماره شما در فهرست مدیران فعال باشد، کد ورود ارسال می‌شود."


class LoginConfiguration(StrictSchema):
    debug: bool
    legacy: bool = False


class SmsSettingsOutput(StrictSchema):
    provider: Literal["melipayamak", "melipayamak_otp"] = "melipayamak"
    enabled: bool = False
    debug_mode: bool = False
    debug_allowed: bool = False
    credentials_configured: bool = False
    body_id: int | None = None
    row_version: int = 1


class SmsSettingsInput(StrictSchema):
    provider: Literal["melipayamak", "melipayamak_otp"] = "melipayamak"
    enabled: bool
    debug_mode: bool
    username: SecretStr | None = Field(default=None, min_length=1, max_length=128)
    password: SecretStr | None = Field(default=None, min_length=1, max_length=256)
    body_id: int | None = Field(default=None, ge=1, le=2147483647)
    api_key: SecretStr | None = Field(default=None, min_length=1, max_length=300)
    confirmation_code: str = Field(pattern=OTP_CODE_PATTERN)

    @field_validator("api_key")
    @classmethod
    def valid_api_key(cls, value):
        return SecretStr(normalize_otp_api_key(value.get_secret_value())) if value else value
