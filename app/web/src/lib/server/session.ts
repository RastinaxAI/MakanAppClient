import 'server-only';
import { randomBytes, createCipheriv, createDecipheriv, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile, rename, unlink, link } from 'node:fs/promises';
import path from 'node:path';
import { serverConfig } from './config';

export type Session = {
  accessToken: string;
  refreshToken: string;
  expiresAtUtc: string;
  refreshExpiresAtUtc: string;
  revision: string;
  userId?: string;
  contextSignature?: string;
  messagingConnections?: { hash: string; revision: string; createdAt: number }[];
  lastActivityAtUtc?: string;
  backendOrigin?: string;
};
/** One server-side marker binds pre-migration sessions without exposing credentials. */
export async function sessionBackendBinding() {
  const config = serverConfig();
  await mkdir(config.sessionDirectory, { recursive: true, mode: 0o700 });
  const target = path.join(config.sessionDirectory, '.backend-binding');
  try {
    return (await readFile(target, 'utf8')).trim();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const temporary = target + '.' + randomUUID() + '.tmp';
  await writeFile(temporary, config.backend, { flag: 'wx', mode: 0o600 });
  try {
    await link(temporary, target);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
  } finally {
    await unlink(temporary).catch(() => {});
  }
  return (await readFile(target, 'utf8')).trim();
}
export const sessionIdleSeconds = 30 * 24 * 60 * 60;
export function validSessionId(id: string | undefined): id is string {
  return !!id && /^[0-9a-f-]{36}$/.test(id);
}
export function seal(value: Session) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', serverConfig().key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]);
}
export function unseal(data: Buffer): Session {
  const decipher = createDecipheriv('aes-256-gcm', serverConfig().key, data.subarray(0, 12));
  decipher.setAuthTag(data.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString('utf8'),
  ) as Session;
}
export async function readSession(id: string | undefined): Promise<Session | null> {
  if (!validSessionId(id)) return null;
  try {
    const value = unseal(await readFile(path.join(serverConfig().sessionDirectory, id)));
    const binding = value.backendOrigin ?? (await sessionBackendBinding());
    if (binding !== serverConfig().backend) return null;
    const refreshExpiry = Date.parse(value.refreshExpiresAtUtc);
    const activity =
      value.lastActivityAtUtc === undefined ? null : Date.parse(value.lastActivityAtUtc);
    if (
      !Number.isFinite(refreshExpiry) ||
      refreshExpiry <= Date.now() ||
      (activity !== null &&
        (!Number.isFinite(activity) || activity + sessionIdleSeconds * 1000 <= Date.now())) ||
      'phase' in value
    ) {
      await removeSession(id);
      return null;
    }
    return { ...value, backendOrigin: binding };
  } catch {
    return null;
  }
}
/** Caller holds the exclusive session lock, after checking current backend authorization. */
export async function recordSessionActivity(id: string) {
  const current = await readSession(id);
  if (!current) return null;
  const next = { ...current, lastActivityAtUtc: new Date().toISOString() };
  await writeSession(id, next);
  return next;
}
export async function writeSession(id: string, value: Session) {
  if (!validSessionId(id)) throw new Error('Invalid session');
  const dir = serverConfig().sessionDirectory;
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const target = path.join(dir, id);
  const temp = target + '.' + randomUUID() + '.tmp';
  const backendOrigin = serverConfig().backend;
  if (value.backendOrigin && value.backendOrigin !== backendOrigin)
    throw new Error('Session target changed');
  await sessionBackendBinding();
  await writeFile(temp, seal({ ...value, backendOrigin }), { mode: 0o600 });
  await rename(temp, target);
}
export async function removeSession(id: string) {
  if (validSessionId(id))
    await unlink(path.join(serverConfig().sessionDirectory, id)).catch(() => {});
}
export const cookieOptions = (refreshExpiresAtUtc?: string) => ({
  httpOnly: true,
  secure: serverConfig().secure,
  sameSite: 'strict' as const,
  path: '/',
  maxAge: refreshExpiresAtUtc
    ? Math.max(
        0,
        Math.min(
          sessionIdleSeconds,
          Math.floor((Date.parse(refreshExpiresAtUtc) - Date.now()) / 1000),
        ),
      )
    : sessionIdleSeconds,
});

export { withSessionLock, withSessionRead } from './session-lock';
