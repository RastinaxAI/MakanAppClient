import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from '@/lib/api/client';
import { ApiError, asApiError, parseProblem, retryAfter, retryDelay } from '@/lib/api/errors';
import { problem, safeResponse } from '@/lib/server/backend';

afterEach(() => vi.unstubAllGlobals());
const command = { method: 'POST', body: '{}' };
function respond(response: Response) {
  const fetcher = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}
describe('f8178a4 error transport and recovery', () => {
  it('explains invalid service JSON as a protocol failure rather than a connection failure', () => {
    expect(new ApiError(502, { code: 'INVALID_JSON' }).message).toContain(
      'پاسخ سرویس قابل پردازش نیست',
    );
  });
  it('keeps both support IDs, actual HTTP status, domain code and field errors; drops private details', () => {
    const p = parseProblem(
      {
        status: 409,
        code: 'SUBMISSION_DEADLINE_PASSED',
        traceId: 'trace-1',
        correlationId: 'correlation-2',
        detail: 'PRIVATE',
        stack: 'PRIVATE',
        errors: { reason: ['دلیل را وارد کنید.'] },
        requiredAction: 'REFETCH_ASSIGNMENT_AND_ATTEMPT',
        operationState: 'NotApplied',
        retryable: false,
      },
      409,
    );
    expect(p).toMatchObject({
      status: 409,
      code: 'SUBMISSION_DEADLINE_PASSED',
      traceId: 'trace-1',
      correlationId: 'correlation-2',
      errors: { reason: ['دلیل را وارد کنید.'] },
      operationState: 'NotApplied',
      retryable: false,
    });
    expect(JSON.stringify(p)).not.toContain('PRIVATE');
    expect(new ApiError(409, p).message).toContain('مهلت تحویل');
  });
  it.each([
    [null, undefined],
    ['', undefined],
    ['-1', undefined],
    ['NaN', undefined],
    ['Infinity', undefined],
    ['1e3', undefined],
    ['0', 0],
    ['1.2', 2],
    ['2', 2],
  ] as const)('validates Retry-After %s', (value, result) =>
    expect(retryAfter(value)).toBe(result),
  );
  it('preserves a valid zero and a separate header correlation without inventing a trace', () => {
    const p = parseProblem(
      {},
      503,
      undefined,
      new Headers({
        'Retry-After': '0',
        'X-Correlation-ID': 'correlation-only',
        'X-Request-ID': 'request-3',
      }),
    );
    expect(p).toMatchObject({
      correlationId: 'correlation-only',
      requestId: 'request-3',
      retryAfter: 0,
    });
    expect(p.traceId).toBeUndefined();
    expect(retryDelay(new ApiError(503, p))).toBe(0);
  });
  it.each([400, 401, 403, 404, 405, 412, 413, 415])(
    'creates a safe, coded local BFF error for HTTP %i',
    async (status) => {
      const r = problem(status);
      const body = await r.json();
      expect(r.status).toBe(status);
      expect(body.code).toBeTruthy();
      expect(body.correlationId).toBe(r.headers.get('X-Correlation-ID'));
      expect(body.traceId).toBeTruthy();
      expect(r.headers.get('Content-Type')).toContain('application/problem+json');
    },
  );
  it('preserves Allow, independent IDs and a custom 405 code through the BFF', async () => {
    const r = await safeResponse(
      Response.json(
        {
          status: 405,
          code: 'DOMAIN_METHOD_RULE',
          traceId: 'trace-a',
          correlationId: 'corr-b',
          detail: 'PRIVATE',
        },
        { status: 405, headers: { Allow: 'PATCH', 'X-Correlation-ID': 'corr-b' } },
      ),
    );
    expect(r.status).toBe(405);
    expect(r.headers.get('Allow')).toBe('PATCH');
    expect(await r.json()).toMatchObject({
      code: 'DOMAIN_METHOD_RULE',
      traceId: 'trace-a',
      correlationId: 'corr-b',
      allow: 'PATCH',
    });
  });
  it('retains non-JSON 416 file semantics and range headers', async () => {
    const r = await safeResponse(
      new Response(null, {
        status: 416,
        headers: { 'Content-Range': 'bytes */25', 'Accept-Ranges': 'bytes' },
      }),
    );
    expect(r.status).toBe(416);
    expect(r.headers.get('Content-Range')).toBe('bytes */25');
    expect(r.headers.get('Content-Type')).toBeNull();
    expect(await r.text()).toBe('');
  });
  it('retains safe partial media bytes and range headers', async () => {
    const r = await safeResponse(
      new Response(new Uint8Array([1, 2]), {
        status: 206,
        headers: {
          'Content-Type': 'image/png',
          'Content-Range': 'bytes 0-1/25',
          'Accept-Ranges': 'bytes',
        },
      }),
    );
    expect(r.status).toBe(206);
    expect(r.headers.get('Content-Range')).toBe('bytes 0-1/25');
    expect(new Uint8Array(await r.arrayBuffer())).toEqual(new Uint8Array([1, 2]));
  });
  it.each([401, 413, 415, 502])(
    'keeps a non-JSON HTTP %i and its support header without a parser exception',
    async (status) => {
      respond(
        new Response('<html>PRIVATE TOKEN</html>', {
          status,
          headers: { 'Content-Type': 'text/html', 'X-Correlation-ID': 'header-correlation' },
        }),
      );
      await expect(request('/api/session', command)).rejects.toMatchObject({
        status,
        problem: { correlationId: 'header-correlation' },
      });
      try {
        await request('/api/session', command);
      } catch (error) {
        expect(JSON.stringify(error)).not.toContain('PRIVATE');
      }
    },
  );
  it.each([
    ['text/html', '<html>login</html>', 'UNEXPECTED_CONTENT_TYPE'],
    ['application/json', 'broken', 'INVALID_JSON'],
    ['application/json', '', 'EMPTY_RESPONSE'],
  ])('rejects HTTP 200 with %s instead of finishing a write', async (mime, body, code) => {
    const fetcher = respond(new Response(body, { headers: { 'Content-Type': mime } }));
    await expect(request('/api/backend/command', command)).rejects.toMatchObject({
      status: 200,
      kind: 'invalid-response',
      outcomeUnknown: true,
      problem: { code },
    });
    expect(fetcher).toHaveBeenCalledOnce();
  });
  it('rejects a ProblemDetails body inside HTTP 200 while preserving the real transport status', async () => {
    respond(
      Response.json({
        status: 409,
        code: 'SUBMISSION_DEADLINE_PASSED',
        traceId: 'trace',
        correlationId: 'corr',
        detail: 'PRIVATE',
      }),
    );
    await expect(request('/api/backend/command', command)).rejects.toMatchObject({
      status: 200,
      kind: 'invalid-response',
      problem: { reportedStatus: 409, code: 'SUBMISSION_DEADLINE_PASSED' },
    });
  });
  it('the BFF never validates a problem body as a successful DTO', async () => {
    const r = await safeResponse(
      Response.json({ status: 422, code: 'MESSAGE_SAFETY_BLOCKED', detail: 'PRIVATE' }),
      { type: 'object' },
    );
    expect(r.status).toBe(200);
    expect(r.headers.get('Content-Type')).toContain('application/problem+json');
    expect(await r.text()).not.toContain('PRIVATE');
  });
  it('distinguishes a business capability envelope from a ProblemDetails response', async () => {
    const body = {
      authorized: true,
      retrievalAvailable: false,
      errorCode: 'AI_SOURCE_RETRIEVAL_NOT_AVAILABLE',
    };
    respond(Response.json(body));
    expect(await request('/api/capability')).toEqual(body);
  });
  it('requires an explicit contract choice for an empty 200 but accepts declared void commands', async () => {
    respond(new Response(null));
    await expect(
      request('/api/availability', command, undefined, { allowEmpty: true }),
    ).resolves.toBeUndefined();
  });
  it('treats 202 as pending, with an explicit exception for the OTP challenge stage', async () => {
    const fetcher = vi
      .fn()
      .mockImplementation(() => Response.json({ challengeId: 'challenge' }, { status: 202 }));
    vi.stubGlobal('fetch', fetcher);
    await expect(request('/api/command', command)).rejects.toMatchObject({
      status: 202,
      kind: 'pending',
      preserveIntent: true,
    });
    await expect(
      request('/api/auth/challenge', command, undefined, { allowAccepted: true }),
    ).resolves.toEqual({ challengeId: 'challenge' });
  });
  it.each([
    ['network', () => new TypeError('PRIVATE DNS')],
    ['timeout', () => new DOMException('PRIVATE', 'TimeoutError')],
  ] as const)(
    'a %s failure has no fabricated HTTP status and does not replay a write',
    async (kind, error) => {
      const fetcher = vi.fn().mockRejectedValue(error());
      vi.stubGlobal('fetch', fetcher);
      await expect(request('/api/backend/command', command)).rejects.toMatchObject({
        status: null,
        kind,
        outcomeUnknown: true,
        preserveIntent: true,
      });
      expect(fetcher).toHaveBeenCalledOnce();
    },
  );
  it('keeps caller cancellation distinct from transport and upstream timeouts', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('cancelled', 'AbortError')));
    try {
      await request('/api/read');
    } catch (error) {
      expect(asApiError(error)).toMatchObject({ status: null, kind: 'cancelled' });
    }
  });
  it('an upstream service authorization failure does not expire the user or retry generation', async () => {
    const dispatchEvent = vi.fn();
    vi.stubGlobal('window', { dispatchEvent });
    const fetcher = respond(
      Response.json(
        { code: 'AI_SERVICE_UNAUTHORIZED' },
        { status: 503, headers: { 'Retry-After': '0' } },
      ),
    );
    await expect(request('/api/service', command)).rejects.toMatchObject({
      status: 503,
      problem: { code: 'AI_SERVICE_UNAUTHORIZED', retryAfter: 0 },
    });
    expect(dispatchEvent).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledOnce();
  });
  it.each([
    'AI_OPERATION_IN_PROGRESS',
    'AI_OPERATION_OUTCOME_UNKNOWN',
    'AI_OPERATION_ALREADY_COMPLETED',
  ])('preserves the published operation intent for %s', (code) =>
    expect(new ApiError(409, { code }, 'http', 'POST').preserveIntent).toBe(true),
  );
});
