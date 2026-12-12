import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { serverConfig } from '@/lib/server/config';

beforeEach(() => {
  vi.stubEnv('SESSION_SECRET', 'a'.repeat(64));
  vi.stubEnv('BACKEND_BASE_URL', undefined);
  vi.stubEnv('APP_ORIGIN', undefined);
});
afterEach(() => vi.unstubAllEnvs());

it('requires explicit operator settings in production and never falls back to an old target', () => {
  vi.stubEnv('NODE_ENV', 'production');
  expect(() => serverConfig()).toThrow('BACKEND_BASE_URL is required');
  vi.stubEnv('BACKEND_BASE_URL', 'https://api.example.invalid');
  expect(() => serverConfig()).toThrow('APP_ORIGIN is required');
  vi.stubEnv('APP_ORIGIN', 'https://app.example.invalid');
  vi.stubEnv('COOKIE_SECURE', 'true');
  expect(serverConfig()).toMatchObject({
    backend: 'https://api.example.invalid',
    origin: 'https://app.example.invalid',
  });
});

it('keeps local fixture servers isolated through explicit settings', () => {
  vi.stubEnv('MAKAN_TEST_MODE', 'fixture');
  vi.stubEnv('BACKEND_BASE_URL', 'http://127.0.0.1:3457');
  vi.stubEnv('APP_ORIGIN', 'http://127.0.0.1:3132');
  expect(serverConfig()).toMatchObject({
    backend: 'http://127.0.0.1:3457',
    origin: 'http://127.0.0.1:3132',
  });
});

it('requires an explicit development backend without changing operator settings', () => {
  vi.stubEnv('NODE_ENV', 'development');
  expect(() => serverConfig()).toThrow('BACKEND_BASE_URL is required');
  vi.stubEnv('BACKEND_BASE_URL', 'http://127.0.0.1:3457');
  expect(serverConfig().backend).toBe('http://127.0.0.1:3457');
});
it('rejects non-local HTTP app origins and insecure HTTPS cookies in production', () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('BACKEND_BASE_URL', 'https://api.example.invalid');
  vi.stubEnv('APP_ORIGIN', 'http://app.example.invalid');
  expect(() => serverConfig()).toThrow('HTTPS');
  vi.stubEnv('APP_ORIGIN', 'https://app.example.invalid');
  vi.stubEnv('COOKIE_SECURE', 'false');
  expect(() => serverConfig()).toThrow('COOKIE_SECURE');
});
