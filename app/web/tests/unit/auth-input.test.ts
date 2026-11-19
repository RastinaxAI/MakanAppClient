import { describe, expect, it } from 'vitest';
import { phoneInputSchema, otpInputSchema } from '@/lib/auth-input';
import { iranPhoneInput, iranPhoneForAuth, validLoginPhone } from '@/lib/auth-identifiers';
describe('V10.1 inline +98 UI with the unchanged auth contract', () => {
  it.each(['9123456789', '09123456789', '۰۹۱۲ ۳۴۵ ۶۷۸۹', '+989123456789', '00989123456789'])(
    'normalizes supported input %s to one canonical account number',
    (value) => {
      expect(iranPhoneInput(value)).toBe('9123456789');
      expect(iranPhoneForAuth(value)).toBe('09123456789');
      expect(phoneInputSchema.parse(iranPhoneForAuth(value))).toBe('09123456789');
    },
  );
  it.each(['912345678', '91234567890', '08123456789', '+12025550171'])(
    'keeps incomplete or non-Iranian login input %s invalid',
    (value) => {
      expect(validLoginPhone(iranPhoneForAuth(value))).toBe(false);
    },
  );
});
describe('Iranian 11-digit mobile login numbers', () => {
  it.each([
    ['۰۹۱۲ ۳۴۵ ۶۷۸۹', '09123456789'],
    ['۰۹۱۰۰۰۰۰۰۰۰', '09100000000'],
    ['09100000005', '09100000005'],
  ])('normalizes %s without changing the account identity', (input, expected) => {
    expect(phoneInputSchema.parse(input)).toBe(expected);
  });
  it.each([
    '123456',
    '0910000000',
    '091000000000',
    '08100000000',
    '+989100000000',
    '+12025550171',
    '<script>',
  ])('rejects invalid identifier %s', (input) => {
    expect(phoneInputSchema.safeParse(input).success).toBe(false);
  });
});

describe('exact six-digit login code', () => {
  it.each(['123456', '۱۲۳۴۵۶', '١٢٣٤٥٦'])('accepts and normalizes %s', (value) => {
    expect(otpInputSchema.parse(value)).toBe('123456');
  });
  it.each(['', '1234', '12345', '1234567', '12345678', '12a456', '۱۲۳۴۵'])(
    'rejects %s',
    (value) => {
      expect(otpInputSchema.safeParse(value).success).toBe(false);
    },
  );
});
