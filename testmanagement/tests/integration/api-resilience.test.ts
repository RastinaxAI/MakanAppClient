import { afterAll, afterEach, beforeAll, expect, it } from 'vitest';
import { delay, http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { request } from '@/lib/api/client';

const endpoint = 'http://127.0.0.1:3100/api/backend/api/admin/v1/school-applications';
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

it.each([400, 401, 403, 404, 409, 422, 429, 500, 503])(
  'preserves HTTP %i as a failed operation without retrying a write',
  async (status) => {
    let attempts = 0;
    server.use(
      http.post(endpoint, () => {
        attempts++;
        return HttpResponse.json(
          { code: 'QA_REJECTED' },
          { status, headers: status === 429 ? { 'Retry-After': '0' } : undefined },
        );
      }),
    );
    await expect(request(endpoint, { method: 'POST', body: '{}' })).rejects.toMatchObject({
      status,
      kind: 'http',
      ...(status === 429 ? { problem: { retryAfter: 0 } } : {}),
    });
    expect(attempts).toBe(1);
  },
);

it('drops an earlier account response after a context change while data is in flight', async () => {
  let releaseResponse!: () => void;
  let notifyStart!: () => void;
  const started = new Promise<void>((resolve) => {
    notifyStart = resolve;
  });
  const release = new Promise<void>((resolve) => {
    releaseResponse = resolve;
  });
  server.use(
    http.get(endpoint, async () => {
      notifyStart();
      await release;
      return HttpResponse.json({ items: ['fixture'] });
    }),
  );
  let current = true;
  const response = request(endpoint, {}, { revision: 'fixture', isCurrent: () => current });
  const rejection = expect(response).rejects.toMatchObject({ name: 'AbortError' });
  await started;
  current = false;
  releaseResponse();
  await rejection;
});

it('keeps user cancellation separate from an HTTP failure', async () => {
  server.use(
    http.get(endpoint, async () => {
      await delay(50);
      return HttpResponse.json({ items: [] });
    }),
  );
  const controller = new AbortController();
  const response = request(endpoint, { signal: controller.signal });
  controller.abort();
  await expect(response).rejects.toMatchObject({ name: 'AbortError' });
});
