import { describe, it, expect } from 'vitest';
import { parseProblem, retryAfter, ApiError, validationMessages } from '@/lib/api/errors';
import { latinDigits, date, money } from '@/lib/formatting';
import { safeResponse } from '@/lib/server/backend';
describe('Errors and Persian boundaries', () => {
  it('distinguishes form validation from a media policy denial at the same422status', () => {
    const validation = new ApiError(422, {
      code: 'REQUEST_INVALID',
      errors: { phoneNumber: ['private'] },
    });
    expect(validation.message).toContain('اطلاعات فرم');
    const policy = new ApiError(422, {
      code: 'MESSAGE_SAFETY_BLOCKED',
      errors: { text: ['private'] },
    });
    expect(policy.message).not.toBe(validation.message);
    expect(policy.message).not.toContain('private');
  });
  it('projects safe validation feedback without rendering private field values or prototype keys', () => {
    const problem = parseProblem(
      JSON.parse(
        '{"errors":{"__proto__":["PRIVATE"],"phoneNumber":["PRIVATE_PHONE"],"$.answerText":["PRIVATE_ANSWER"]},"traceId":"<script>"}',
      ),
      422,
    );
    const labels = validationMessages(problem);
    expect(labels.every((value) => typeof value === 'string')).toBe(true);
    const messages = labels.join(' ');
    expect(messages).toContain('شمارهٔ همراه');
    expect(messages).toContain('متن پاسخ');
    expect(messages).not.toContain('PRIVATE');
    expect(problem.traceId).toBeUndefined();
    expect(Object.hasOwn(problem.errors!, '__proto__')).toBe(true);
    expect(Object.prototype).not.toHaveProperty('PRIVATE');
  });
  it('preserves the deadline recovery contract through both BFF and browser projection', async () => {
    const response = await safeResponse(
      Response.json(
        {
          code: 'SUBMISSION_DEADLINE_PASSED',
          operationState: 'NotApplied',
          requiredAction: 'REFETCH_ASSIGNMENT_AND_ATTEMPT',
          retryable: false,
          detail: 'private backend details',
        },
        { status: 409, headers: { 'X-Correlation-ID': 'deadline-trace' } },
      ),
    );
    const problem = parseProblem(await response.json(), response.status);
    expect(problem).toMatchObject({
      status: 409,
      code: 'SUBMISSION_DEADLINE_PASSED',
      requiredAction: 'REFETCH_ASSIGNMENT_AND_ATTEMPT',
      operationState: 'NotApplied',
      retryable: false,
      correlationId: 'deadline-trace',
    });
    expect(response.headers.get('X-Correlation-ID')).toBe('deadline-trace');
    expect(new ApiError(409, problem).message).toContain('مهلت');
    expect(JSON.stringify(problem)).not.toContain('private');
  });
  it('retains media review instructions without promoting them into success or retry permission', () => {
    for (const requiredAction of ['WAIT_FOR_MEDIA_REVIEW', 'MEDIA_REJECTED_KEEP_DRAFT'])
      expect(
        parseProblem(
          { code: 'MESSAGE_SAFETY_REVIEW_REQUIRED', requiredAction, retryable: false },
          422,
        ),
      ).toMatchObject({ requiredAction, retryable: false, status: 422 });
  });
  it('keeps the HTTP status and header correlation for an empty or non-JSON failure', () => {
    expect(
      parseProblem(null, 401, null, new Headers({ 'X-Correlation-ID': 'header-only' })),
    ).toMatchObject({ status: 401, correlationId: 'header-only', traceId: 'header-only' });
    expect(parseProblem({ status: 200, detail: 'HTML stack' }, 503).status).toBe(503);
  });
  it('rounds valid retry delays upwards and never creates a NaN/negative wait', () => {
    expect(retryAfter('1.2')).toBe(2);
    expect(retryAfter('0')).toBe(0);
    for (const value of ['bad-date', '-4', 'Infinity', '1e309'])
      expect(retryAfter(value)).toBeUndefined();
  });
  it('keeps file range errors and rounded backoff without treating a200problem as success', async () => {
    const method = await safeResponse(
      Response.json(
        { code: 'METHOD_NOT_ALLOWED' },
        {
          status: 405,
          headers: { Allow: 'GET, HEAD' },
        },
      ),
    );
    expect(method.status).toBe(405);
    expect(method.headers.get('Allow')).toBe('GET, HEAD');
    const range = await safeResponse(
      Response.json(
        { code: 'REQUEST_INVALID' },
        {
          status: 416,
          headers: { 'Content-Range': 'bytes */100' },
        },
      ),
    );
    expect(range.status).toBe(416);
    expect(range.headers.get('Content-Range')).toBe('bytes */100');
    const waiting = await safeResponse(
      Response.json(
        { code: 'AI_RATE_LIMITED' },
        {
          status: 429,
          headers: { 'Retry-After': '1.2' },
        },
      ),
    );
    expect(waiting.headers.get('Retry-After')).toBe('2');
    expect((await waiting.json()).retryAfter).toBe(2);
    const invalid = await safeResponse(
      new Response('{"status":503}', {
        headers: { 'Content-Type': 'application/problem+json', 'X-Correlation-ID': 'bad-envelope' },
      }),
    );
    expect(invalid.status).toBe(502);
    expect(invalid.headers.get('X-Correlation-ID')).toBe('bad-envelope');
  });
  it('distinguishes an unavailable recipient from a missing conversation without guessing the privacy or age cause', () => {
    const problem = parseProblem(
      { code: 'DIRECT_RECIPIENT_NOT_AVAILABLE', traceId: 'trace-qa' },
      404,
    );
    const error = new ApiError(404, problem);
    expect(error.message).toContain('این مخاطب');
    expect(error.problem.traceId).toBe('trace-qa');
    expect(new ApiError(404, { code: 'CONVERSATION_NOT_FOUND' }).message).toContain('این گفتگو');
    expect(new ApiError(404).message).toBe('این مورد در دسترس نیست.');
  });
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
