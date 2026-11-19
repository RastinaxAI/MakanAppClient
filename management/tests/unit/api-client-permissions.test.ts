import { afterEach, it, expect, vi } from 'vitest';
import { request } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
afterEach(() => vi.unstubAllGlobals());
it.each(['PERMISSION_DENIED', 'FORBIDDEN', 'RESOURCE_POLICY_DENIED', undefined])(
  'a 403 %s checks current authority without replaying the command',
  async (code) => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ code }, { status: 403 }));
    vi.stubGlobal('fetch', fetcher);
    const onPermissionDenied = vi.fn();
    await expect(
      request(
        '/api/backend/api/admin/v1/role-assignments',
        { method: 'POST', body: '{}' },
        { revision: 'r1', onPermissionDenied },
      ),
    ).rejects.toBeInstanceOf(ApiError);
    expect(fetcher).toHaveBeenCalledOnce();
    expect(onPermissionDenied).toHaveBeenCalledWith('/api/backend/api/admin/v1/role-assignments');
  },
);
it('a provider failure stays an error and does not pretend permissions changed', async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValue(Response.json({ code: 'UNAVAILABLE' }, { status: 503 }));
  vi.stubGlobal('fetch', fetcher);
  const onPermissionDenied = vi.fn();
  await expect(
    request('/api/backend/api/admin/v1/roles', {}, { revision: 'r1', onPermissionDenied }),
  ).rejects.toMatchObject({ status: 503 });
  expect(onPermissionDenied).not.toHaveBeenCalled();
  expect(fetcher).toHaveBeenCalledOnce();
});
