import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from '@/lib/api/client';
afterEach(() => {
  vi.unstubAllGlobals();
});
it('accepts an empty HEAD response without inventing a JSON parser failure', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
  await expect(request('/head', { method: 'HEAD' })).resolves.toBeUndefined();
});
it('does not accept a ProblemDetails envelope as a successful HTTP200 response', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 503, code: 'AI_SERVICE_UNAVAILABLE' }), {
        headers: {
          'Content-Type': 'application/problem+json',
          'X-Correlation-ID': 'invalid-response',
        },
      }),
    ),
  );
  await expect(request('/invalid-success')).rejects.toMatchObject({
    status: 502,
    problem: { code: 'CONTRACT_MISMATCH', correlationId: 'invalid-response' },
  });
});
it('distinguishes a browser transport failure with no HTTP response from server503', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  await expect(request('/unreachable')).rejects.toMatchObject({
    status: 0,
    problem: { code: 'NETWORK_ERROR' },
  });
});
it.each([200, 201])('accepts only declared completed source-create status %i', async (status) => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json({ sourceId: 'created' }, { status })),
  );
  await expect(request('/source', { expectedStatus: [200, 201] })).resolves.toEqual({
    sourceId: 'created',
  });
});
it.each([202, 204])(
  'does not turn source-create HTTP %i into a completed receipt',
  async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(request('/source', { expectedStatus: [200, 201] })).rejects.toMatchObject({
      status: 502,
      problem: { code: 'CONTRACT_MISMATCH' },
    });
  },
);
it('retains strict single-status consumers when another endpoint accepts 201', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({}, { status: 201 })));
  await expect(request('/different-operation', { expectedStatus: 200 })).rejects.toMatchObject({
    status: 502,
    problem: { code: 'CONTRACT_MISMATCH' },
  });
});
describe('late responses from a previous personal account or context', () => {
  it.each([200, 401])(
    'discards HTTP %i when the context changes during response body decoding',
    async (status) => {
      let release!: (value: unknown) => void;
      let current = true;
      const dispatchEvent = vi.fn();
      vi.stubGlobal('window', { dispatchEvent });
      const response = Response.json({}, { status });
      response.json = () =>
        new Promise((resolve) => {
          release = resolve;
        });
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
      const pending = request(
        '/api/client/session',
        {},
        { revision: 'old', isCurrent: () => current },
      );
      await Promise.resolve();
      current = false;
      release({ previousAccount: true });
      await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
      expect(dispatchEvent).not.toHaveBeenCalled();
    },
  );
  it('does not start a delayed write closure from an account or context that has already changed', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    await expect(
      request(
        '/api/backend/previous-context',
        { method: 'POST', body: '{}' },
        { revision: 'old', isCurrent: () => false },
      ),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([200, 401, 409])(
    'discards late HTTP %i before handling its data, expiry or context event',
    async (status) => {
      let release!: (response: Response) => void;
      const dispatchEvent = vi.fn(),
        changed = vi.fn();
      vi.stubGlobal('window', { dispatchEvent });
      vi.stubGlobal(
        'fetch',
        vi.fn(
          () =>
            new Promise<Response>((resolve) => {
              release = resolve;
            }),
        ),
      );
      let current = true;
      const pending = request(
        '/api/client/session',
        {},
        { revision: 'old', isCurrent: () => current, onContextChanged: changed },
      );
      current = false;
      release(Response.json({ code: 'CONTEXT_CHANGED', private: 'previous-account' }, { status }));
      await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
      expect(dispatchEvent).not.toHaveBeenCalled();
      expect(changed).not.toHaveBeenCalled();
    },
  );
});

it('session verification can handle a current 401 without recursively expiring the browser, while ordinary requests still emit expiry', async () => {
  const dispatchEvent = vi.fn(),
    onUnauthorized = vi.fn();
  vi.stubGlobal('window', { dispatchEvent });
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(() => Promise.resolve(Response.json({}, { status: 401 }))),
  );
  await expect(
    request('/api/client/session', {}, { revision: '', onUnauthorized }),
  ).rejects.toMatchObject({ status: 401 });
  expect(onUnauthorized).toHaveBeenCalledTimes(1);
  expect(dispatchEvent).not.toHaveBeenCalled();
  await expect(request('/api/client/backend/operation')).rejects.toMatchObject({ status: 401 });
  expect(dispatchEvent).toHaveBeenCalledTimes(1);
});
