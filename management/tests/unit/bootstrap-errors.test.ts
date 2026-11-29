import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { getAuthorizedState } from '@/lib/server/backend';
import { readSession } from '@/lib/server/session';

vi.mock('@/lib/server/session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/session')>()),
  readSession: vi.fn(),
}));
const id = '00000000-0000-4000-8000-000000000001';
const principal = {
  userId: id,
  personId: null,
  displayName: 'Fixture',
  roles: ['FixtureOwner'],
  permissions: ['platform.access'],
};
beforeEach(() => {
  process.env.SESSION_SECRET = '0'.repeat(64);
  process.env.PLATFORM_OWNER_ROLE_KEYS = '["FixtureOwner"]';
  process.env.APP_ORIGIN = 'http://127.0.0.1:3100';
  vi.mocked(readSession).mockResolvedValue({
    userId: id,
    accessToken: 'fixture',
    refreshToken: 'fixture-refresh',
    expiresAtUtc: '2099-01-01T00:00:00Z',
    refreshExpiresAtUtc: '2099-02-01T00:00:00Z',
    revision: 'r1',
  });
});
afterEach(() => vi.unstubAllGlobals());
function responses(profile: () => Response, owner = () => Response.json(principal)) {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockImplementation((input: URL) =>
        String(input).endsWith('/api/admin/v1/me') ? owner() : profile(),
      ),
  );
}
it('keeps a profile service code and both support IDs through the session bootstrap boundary', async () => {
  responses(() =>
    Response.json(
      {
        code: 'PROFILE_BACKEND_UNAVAILABLE',
        traceId: 'profile-trace',
        correlationId: 'profile-corr',
        detail: 'PRIVATE',
      },
      { status: 503 },
    ),
  );
  await expect(getAuthorizedState('fixture')).rejects.toMatchObject({
    status: 503,
    problem: {
      code: 'PROFILE_BACKEND_UNAVAILABLE',
      traceId: 'profile-trace',
      correlationId: 'profile-corr',
    },
  });
});
it('a malformed successful profile is a controlled contract failure and keeps its correlation header', async () => {
  responses(
    () =>
      new Response('broken', {
        headers: { 'Content-Type': 'application/json', 'X-Correlation-ID': 'profile-header' },
      }),
  );
  await expect(getAuthorizedState('fixture')).rejects.toMatchObject({
    status: 502,
    problem: { code: 'CONTRACT_MISMATCH', correlationId: 'profile-header' },
  });
});
it('a malformed owner bootstrap does not admit the user or lose the upstream correlation', async () => {
  responses(
    () => Response.json({}),
    () => new Response('broken', { headers: { 'X-Correlation-ID': 'owner-header' } }),
  );
  await expect(getAuthorizedState('fixture')).rejects.toMatchObject({
    status: 502,
    problem: { code: 'CONTRACT_MISMATCH', correlationId: 'owner-header' },
  });
});
