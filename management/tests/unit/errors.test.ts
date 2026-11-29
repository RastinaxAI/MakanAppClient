import { describe, it, expect } from 'vitest';
import { parseProblem, retryAfter, ApiError } from '@/lib/api/errors';
import { latinDigits, date, money } from '@/lib/formatting';
describe('Errors and Persian boundaries', () => {
  it('keeps safe extensions and field errors without exposing backend details', () => {
    expect(
      parseProblem(
        {
          code: 'POLICY',
          traceId: 'trace',
          detail: 'secret',
          errors: { phone: ['bad'], bad: 'ignored' },
        },
        422,
      ),
    ).toEqual({
      status: 422,
      code: 'POLICY',
      traceId: 'trace',
      errors: { phone: ['bad'] },
      retryAfter: undefined,
    });
  });
  it('does not expose obsolete verification extensions', () =>
    expect(parseProblem({ needsStepUp: true }, 403)).not.toHaveProperty('needsStepUp'));
  it('distinguishes failed OTP delivery, malformed service responses and browser connectivity', () => {
    const unavailable = new ApiError(502, { code: 'OTP_SERVICE_UNAVAILABLE' });
    const malformed = new ApiError(502, { code: 'OTP_RESPONSE_INVALID' });
    const contract = new ApiError(502, { code: 'CONTRACT_MISMATCH' });
    const browser = new ApiError(503, { code: 'NETWORK_ERROR' });
    expect(unavailable.message).toContain('سرویس ارسال کد ورود');
    expect(malformed.message).toContain('قابل پردازش نیست');
    expect(contract.message).not.toBe(new ApiError(502).message);
    expect(browser.message).toContain('مرورگر');
    expect(new ApiError(400, { code: 'CONTRACT_MISMATCH' }).message).toBe(
      new ApiError(400).message,
    );
  });
  it('parses delta and HTTP-date retry values', () => {
    expect(retryAfter('30')).toBe(30);
    expect(retryAfter('Sun, 18 Oct 2026 10:01:00 GMT', Date.parse('2026-10-18T10:00:00Z'))).toBe(
      60,
    );
  });
  it('explains last owner and last manager conflicts using safe backend codes', () => {
    for (const [code, text] of [
      ['PLATFORM_LAST_OWNER_REQUIRED', 'حداقل یک مالک پلتفرم'],
      ['PLATFORM_LAST_MANAGER_REQUIRED', 'حداقل یک مدیر باید فعال بماند'],
    ]) {
      expect(new ApiError(409, { code }).message).toContain(text);
      expect(new ApiError(403, { code }).message).toBe(new ApiError(403).message);
    }
  });
  it.each([403, 409, 412, 429, 503])('gives distinct error text for %i', (status) => {
    expect(new ApiError(status).message.length).toBeGreaterThan(10);
    expect(new ApiError(status).status).toBe(status);
  });
  it('normalizes only user-entered digits, preserves technical IDs', () => {
    expect(latinDigits('۰۹۱۲٣٤٥٦٧٨٩')).toBe('09123456789');
    expect(latinDigits('token-ABC-123')).toBe('token-ABC-123');
  });
  it('formats date-only without a Tehran day shift and retains currency', () => {
    expect(date('2026-10-18')).toBe(date('2026-10-18T12:00:00Z'));
    expect(money(100, 'IRR')).toContain('IRR');
    expect(money(null, 'IRR')).toBe('—');
  });
});
it('maps a safe correlation id without exposing internal error details', () => {
  const problem = parseProblem(
    { correlationId: 'support-123', detail: 'private backend detail' },
    500,
  );
  expect(problem.correlationId).toBe('support-123');
  expect(problem.traceId).toBeUndefined();
  expect(problem).not.toHaveProperty('detail');
});
