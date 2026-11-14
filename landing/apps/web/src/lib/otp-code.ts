export const OTP_CODE_MAX_LENGTH = 10;

export function isOtpCode(value: string) {
  return /^[0-9]{6,10}$/.test(value);
}
