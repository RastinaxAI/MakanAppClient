import pytest
from pydantic import ValidationError

from app.schemas.otp import OtpVerify, SmsSettingsInput, normalize_otp_api_key


@pytest.mark.parametrize(
    "value",
    [
        "b" * 32,
        "https://console.melipayamak.com/api/send/otp/" + "b" * 32,
    ],
)
def test_console_credentials_accept_only_an_api_key_or_the_fixed_https_endpoint(value):
    assert normalize_otp_api_key(value) == "b" * 32


@pytest.mark.parametrize(
    "value",
    [
        "",
        "b" * 31,
        "b" * 33,
        "http://console.melipayamak.com/api/send/otp/" + "b" * 32,
        "https://console.melipayamak.com.evil.invalid/api/send/otp/" + "b" * 32,
        "https://user@console.melipayamak.com/api/send/otp/" + "b" * 32,
        "https://console.melipayamak.com/api/send/simple/" + "b" * 32,
        "https://console.melipayamak.com/api/send/otp/" + "b" * 32 + "?extra=1",
        "https://console.melipayamak.com/api/send/otp/" + "b" * 32 + "/other",
    ],
)
def test_console_credentials_cannot_change_the_provider_host_or_request_path(value):
    with pytest.raises(ValueError):
        normalize_otp_api_key(value)


def test_console_api_key_is_a_redacted_secret_and_codes_keep_leading_zeroes():
    payload = SmsSettingsInput(
        provider="melipayamak_otp",
        enabled=True,
        debug_mode=False,
        api_key="b" * 32,
        confirmation_code="0123456789",
    )
    assert "b" * 32 not in repr(payload)
    assert OtpVerify(phone="09120000001", code="۰۱۲۳۴۵۶۷۸۹").code == "0123456789"
    for invalid in ("12345", "12345678901", "12a456"):
        with pytest.raises(ValidationError):
            OtpVerify(phone="09120000001", code=invalid)
