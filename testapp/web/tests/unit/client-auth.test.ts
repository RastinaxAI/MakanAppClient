import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  upstream: vi.fn(),
  authenticated: vi.fn(),
  clientId: vi.fn(),
  write: vi.fn(),
  read: vi.fn(),
  remove: vi.fn(),
  state: vi.fn(),
  activity: vi.fn(),
  cookie: vi.fn(),
}));
vi.mock('@/lib/server/backend', async (original) => ({
  ...(await original<typeof import('@/lib/server/backend')>()),
  backendFetch: mocks.upstream,
  authenticatedFetch: mocks.authenticated,
}));
vi.mock('@/lib/server/client-session', () => ({
  CLIENT_COOKIE: 'makan_client_session',
  clientSessionId: mocks.clientId,
  getClientState: mocks.state,
}));
vi.mock('@/lib/server/session', () => ({
  writeSession: mocks.write,
  readSession: mocks.read,
  removeSession: mocks.remove,
  withSessionLock: async (_id: string, work: () => Promise<unknown>) => work(),
  recordSessionActivity: mocks.activity,
  withSessionRead: async (_id: string, work: () => Promise<unknown>) => work(),
  cookieOptions: (expiry?: string) => {
    mocks.cookie(expiry);
    return {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      path: '/',
      maxAge: 3600,
    };
  },
}));
import { POST } from '@/app/api/client/auth/[action]/route';
import { GET as sessionGET, POST as sessionPOST } from '@/app/api/client/session/route';
const user = {
  id: '00000000-0000-4000-8000-000000000001',
  phoneNumber: '+989120000101',
  isProfileComplete: false,
  firstName: null,
  lastName: null,
  displayName: null,
  username: null,
};
function req(action: string, origin = 'http://127.0.0.1:3000', code = '123456') {
  return new Request(`http://127.0.0.1:3000/api/client/auth/${action}`, {
    method: 'POST',
    headers: { Origin: origin, Host: '127.0.0.1:3000', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phoneNumber: '09120000101',
      challengeId: '00000000-0000-4000-8000-000000000002',
      code,
      deviceName: 'test',
    }),
  });
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('APP_ORIGIN', 'http://127.0.0.1:3000');
  vi.stubEnv('SESSION_SECRET', '0'.repeat(64));
  mocks.clientId.mockResolvedValue(undefined);
  mocks.write.mockResolvedValue(undefined);
  mocks.upstream.mockImplementation(async (path: string) =>
    path === '/api/v1/auth/otp/verify'
      ? Response.json({
          accessToken: 'fixture-access',
          refreshToken: 'fixture-refresh',
          tokenType: 'Bearer',
          expiresAtUtc: '2099-01-01T00:00:00Z',
          refreshExpiresAtUtc: '2099-02-01T00:00:00Z',
          user,
        })
      : path === '/api/v1/me'
        ? Response.json(user)
        : new Response(null, { status: 204 }),
  );
});
afterEach(() => vi.unstubAllEnvs());
describe('general-account authentication isolated from the owner session', () => {
  it.each(['', '12345', '1234567', 'abcdef'])(
    'rejects invalid OTP %j before contacting the backend',
    async (code) => {
      const response = await POST(req('verify', 'http://127.0.0.1:3000', code), {
        params: Promise.resolve({ action: 'verify' }),
      });
      expect(response.status).toBe(400);
      expect(mocks.upstream).not.toHaveBeenCalled();
      expect(mocks.write).not.toHaveBeenCalled();
    },
  );
  it('strips privilege and prototype-injection fields before forwarding a login challenge', async () => {
    mocks.upstream.mockResolvedValueOnce(
      Response.json(
        {
          challengeId: '00000000-0000-4000-8000-000000000002',
          expiresAtUtc: '2099-01-01T00:00:00Z',
          resendAvailableAtUtc: '2099-01-01T00:00:00Z',
        },
        { status: 202 },
      ),
    );
    const attack = new Request('http://127.0.0.1:3000/api/client/auth/challenge', {
      method: 'POST',
      headers: {
        Origin: 'http://127.0.0.1:3000',
        Host: '127.0.0.1:3000',
        'Content-Type': 'application/json',
      },
      body: '{"phoneNumber":"09120000199","__proto__":{"isAdmin":true},"isPlatformOwner":true,"role":"Owner"}',
    });
    const response = await POST(attack, { params: Promise.resolve({ action: 'challenge' }) });
    expect(response.status).toBe(202);
    expect(JSON.parse(mocks.upstream.mock.calls[0][1].body)).toEqual({
      phoneNumber: '09120000199',
    });
    expect(Object.hasOwn(Object.prototype, 'isAdmin')).toBe(false);
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it('admits an ordinary identity, keeps tokens server-side and clears the temporary return cookie', async () => {
    const response = await POST(req('verify'), { params: Promise.resolve({ action: 'verify' }) });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ authenticated: true });
    expect(response.cookies.getAll().map((cookie) => cookie.name)).toEqual([
      'makan_client_session',
      'makan_auth_return',
    ]);
    expect(response.cookies.get('makan_auth_return')?.maxAge).toBe(0);
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    expect(response.headers.get('set-cookie')).not.toContain('fixture-access');
    expect(mocks.upstream.mock.calls.map((call) => call[0])).toEqual([
      '/api/v1/auth/otp/verify',
      '/api/v1/me',
    ]);
    expect(mocks.write).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ userId: user.id, accessToken: 'fixture-access' }),
    );
  });
  it('rejects a mismatch between the token principal and verified self identity and revokes the new upstream session', async () => {
    mocks.upstream.mockImplementation(async (path: string) =>
      path === '/api/v1/auth/otp/verify'
        ? Response.json({
            accessToken: 'fixture-access',
            refreshToken: 'fixture-refresh',
            tokenType: 'Bearer',
            expiresAtUtc: '2099-01-01T00:00:00Z',
            refreshExpiresAtUtc: '2099-02-01T00:00:00Z',
            user,
          })
        : path === '/api/v1/me'
          ? Response.json({ ...user, id: '00000000-0000-4000-8000-000000000099' })
          : new Response(null, { status: 204 }),
    );
    const response = await POST(req('verify'), { params: Promise.resolve({ action: 'verify' }) });
    expect(response.status).toBe(502);
    expect(mocks.write).not.toHaveBeenCalled();
    expect(mocks.upstream).toHaveBeenLastCalledWith(
      '/api/v1/auth/logout',
      expect.objectContaining({ method: 'POST', signal: expect.any(AbortSignal) }),
      'fixture-access',
    );
  });
  it('rejects a cross-origin submission before any upstream action', async () => {
    const response = await POST(req('verify', 'http://malicious.invalid'), {
      params: Promise.resolve({ action: 'verify' }),
    });
    expect(response.status).toBe(403);
    expect(mocks.upstream).not.toHaveBeenCalled();
  });
  it('accepts the public HTTPS origin forwarded by Nginx to the internal HTTP server', async () => {
    vi.stubEnv('APP_ORIGIN', 'https://app.makanapp.org');
    vi.stubEnv('COOKIE_SECURE', 'true');
    const request = new Request('http://web:3000/api/client/auth/verify', {
      method: 'POST',
      headers: {
        Origin: 'https://app.makanapp.org',
        Host: 'app.makanapp.org',
        'X-Forwarded-Proto': 'https',
        'Content-Type': 'application/json',
      },
      body: await req('verify').text(),
    });
    const response = await POST(request, { params: Promise.resolve({ action: 'verify' }) });
    expect(response.status).toBe(200);
    expect(mocks.upstream.mock.calls[0][0]).toBe('/api/v1/auth/otp/verify');
  });
  it('rejects a different origin even if it supplies the public host and forwarded headers', async () => {
    vi.stubEnv('APP_ORIGIN', 'https://app.makanapp.org');
    vi.stubEnv('COOKIE_SECURE', 'true');
    const request = new Request('http://web:3000/api/client/auth/verify', {
      method: 'POST',
      headers: {
        Origin: 'https://malicious.invalid',
        Host: 'app.makanapp.org',
        'X-Forwarded-Host': 'app.makanapp.org',
        'X-Forwarded-Proto': 'https',
        'Content-Type': 'application/json',
      },
      body: await req('verify').text(),
    });
    const response = await POST(request, { params: Promise.resolve({ action: 'verify' }) });
    expect(response.status).toBe(403);
    expect(mocks.upstream).not.toHaveBeenCalled();
  });
  it('logs out and clears the personal session and temporary return cookies', async () => {
    mocks.clientId.mockResolvedValue('00000000-0000-4000-8000-000000000003');
    mocks.read.mockResolvedValue({ accessToken: 'fixture-access' });
    mocks.authenticated.mockResolvedValue({ response: new Response(null, { status: 204 }) });
    const response = await POST(req('logout'), { params: Promise.resolve({ action: 'logout' }) });
    expect(response.status).toBe(204);
    expect(response.cookies.getAll().map((cookie) => cookie.name)).toEqual([
      'makan_client_session',
      'makan_auth_return',
    ]);
    expect(response.cookies.get('makan_auth_return')?.maxAge).toBe(0);
    expect(mocks.remove).toHaveBeenCalledWith('00000000-0000-4000-8000-000000000003');
  });
  it('preserves the backend verification failure and its trace without creating a session or reading a profile', async () => {
    const traceId = 'test-backend-trace';
    mocks.upstream.mockResolvedValue(
      Response.json({ code: 'UNEXPECTED_ERROR', traceId }, { status: 500 }),
    );
    const response = await POST(req('verify'), { params: Promise.resolve({ action: 'verify' }) });
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ code: 'UNEXPECTED_ERROR', traceId });
    expect(response.headers.get('set-cookie')).toBeNull();
    expect(mocks.write).not.toHaveBeenCalled();
    expect(mocks.upstream).toHaveBeenCalledTimes(1);
    expect(mocks.upstream.mock.calls[0][0]).toBe('/api/v1/auth/otp/verify');
  });
});

describe('verified foreground session renewal', () => {
  it('never lets a passive GET renew the cookie or activity deadline', async () => {
    mocks.clientId.mockResolvedValue('current-session');
    mocks.state.mockResolvedValue({ user, revision: 'current' });
    const response = await sessionGET();
    expect(response.status).toBe(200);
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(mocks.activity).not.toHaveBeenCalled();
  });
  it('validates the current identity before renewing and uses the latest backend expiry', async () => {
    mocks.clientId.mockResolvedValue('current-session');
    mocks.state.mockResolvedValue({ user, revision: 'after-refresh' });
    mocks.read.mockResolvedValueOnce({ userId: user.id, revision: 'after-refresh' });
    mocks.activity.mockResolvedValue({ refreshExpiresAtUtc: '2099-03-01T00:00:00Z' });
    const response = await sessionPOST(req('activity'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ user, revision: 'after-refresh' });
    expect(mocks.state.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.activity.mock.invocationCallOrder[0],
    );
    expect(mocks.activity).toHaveBeenCalledWith('current-session');
    expect(mocks.cookie).toHaveBeenCalledWith('2099-03-01T00:00:00Z');
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(mocks.state).toHaveBeenCalledTimes(1);
  });
  it('rechecks the workspace when its revision changes before activity can be recorded', async () => {
    mocks.clientId.mockResolvedValue('current-session');
    mocks.state
      .mockResolvedValueOnce({ user, revision: 'before-switch' })
      .mockResolvedValueOnce({ user, revision: 'after-switch' });
    mocks.read.mockResolvedValueOnce({ userId: user.id, revision: 'after-switch' });
    mocks.activity.mockResolvedValueOnce({ refreshExpiresAtUtc: '2099-03-01T00:00:00Z' });
    const response = await sessionPOST(req('activity'));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ revision: 'after-switch' });
    expect(mocks.state).toHaveBeenCalledTimes(2);
  });
  it('leaves activity unchanged when the session is removed after verification', async () => {
    mocks.clientId.mockResolvedValue('current-session');
    mocks.state.mockResolvedValueOnce({ user, revision: 'verified' });
    mocks.read.mockResolvedValueOnce(null);
    const response = await sessionPOST(req('activity'));
    expect(response.status).toBe(401);
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(mocks.activity).not.toHaveBeenCalled();
  });
  it('rejects cross-origin renewal without checking or extending the session', async () => {
    const response = await sessionPOST(req('activity', 'https://external.invalid'));
    expect(response.status).toBe(403);
    expect(mocks.state).not.toHaveBeenCalled();
    expect(mocks.activity).not.toHaveBeenCalled();
  });
  it('does not renew a backend-revoked or locally expired identity', async () => {
    mocks.clientId.mockResolvedValue('current-session');
    mocks.state.mockResolvedValue(null);
    const response = await sessionPOST(req('activity'));
    expect(response.status).toBe(401);
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(mocks.activity).not.toHaveBeenCalled();
  });
});
