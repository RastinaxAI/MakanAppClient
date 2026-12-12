import * as uiText from '@/content/fa';
import { latinDigits } from './formatting';

export const phoneInputMessage = uiText.text_5d42ae33c835;
export const otpInputMessage = uiText.text_551172e4a77d;
export const normalizeAuthDigits = (value: string) => latinDigits(value).replace(/[\s-]/g, '');
// The inline +98 field displays the national significant number. The auth/BFF
// contract still receives the existing eleven-digit Iranian mobile number.
export function iranPhoneInput(value: string) {
  const digits = normalizeAuthDigits(value).replace(/[^0-9]/g, '');
  if (digits.startsWith('0098')) return digits.slice(4).replace(/^0/, '');
  if (digits.startsWith('98') && digits.length >= 12) return digits.slice(2).replace(/^0/, '');
  return digits.startsWith('09') ? digits.slice(1) : digits;
}
export function iranPhoneForAuth(value: string) {
  const number = iranPhoneInput(value);
  return number.startsWith('9') ? '0' + number : number;
}
export const validLoginPhone = (value: string) => /^09\d{9}$/.test(normalizeAuthDigits(value));
export const validLoginOtp = (value: string) => /^\d{6}$/.test(normalizeAuthDigits(value));
