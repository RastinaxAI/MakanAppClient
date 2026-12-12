import 'server-only';
import path from 'node:path';
export function serverConfig() {
  if (!process.env.BACKEND_BASE_URL) throw new Error('BACKEND_BASE_URL is required');
  const backend = new URL(process.env.BACKEND_BASE_URL);
  if (
    process.env.MAKAN_TEST_MODE === 'fixture' &&
    !['127.0.0.1', 'localhost', '[::1]'].includes(backend.hostname)
  )
    throw new Error('Fixture tests cannot use an external backend');
  if (
    !['http:', 'https:'].includes(backend.protocol) ||
    backend.username ||
    backend.password ||
    backend.pathname !== '/' ||
    backend.search ||
    backend.hash
  )
    throw new Error('BACKEND_BASE_URL must be an origin');
  const secret = process.env.SESSION_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret))
    throw new Error('Set SESSION_SECRET to a random 32-byte hex value');
  if (process.env.NODE_ENV === 'production' && !process.env.APP_ORIGIN)
    throw new Error('APP_ORIGIN is required');
  const origin = new URL(process.env.APP_ORIGIN ?? 'http://127.0.0.1:3000');
  if (
    !['http:', 'https:'].includes(origin.protocol) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash
  )
    throw new Error('APP_ORIGIN must be an origin');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
  if (process.env.NODE_ENV === 'production' && origin.protocol !== 'https:' && !local)
    throw new Error('Production APP_ORIGIN requires HTTPS');
  if (origin.protocol === 'https:' && process.env.COOKIE_SECURE !== 'true')
    throw new Error('HTTPS requires COOKIE_SECURE=true');
  return {
    backend: backend.origin,
    origin: origin.origin,
    key: Buffer.from(secret, 'hex'),
    sessionDirectory: path.resolve(
      /* turbopackIgnore: true */ process.env.SESSION_DIRECTORY ?? '.makan-sessions',
    ),
    secure: process.env.COOKIE_SECURE === 'true',
  };
}
