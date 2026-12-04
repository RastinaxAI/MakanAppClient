import { clearDraftStorage, clearStoragePrefix } from '@/lib/draft-storage';

/** This application provisions exactly one same-origin BFF, never a public server picker. */
export type RuntimeConfig = Readonly<{
  schemaVersion: 1;
  transport: 'same-origin-bff';
  apiBaseUrl: '/api/client';
  deploymentId: string;
}>;
export const deploymentStorageKey = 'makan:runtime-deployment';
export const runtimeConfigUrl = '/app-config.json';
export const runtimeConfigRequest = {
  cache: 'no-store',
  credentials: 'omit',
  redirect: 'error',
  headers: { Accept: 'application/json' },
} as const satisfies RequestInit;

export class RuntimeConfigError extends Error {
  constructor(
    public readonly code: 'CONFIG_UNAVAILABLE' | 'CONFIG_INVALID',
    public readonly requestId: string,
  ) {
    super(code);
    this.name = 'RuntimeConfigError';
  }
}
export function validateRuntimeConfig(raw: unknown, appOrigin: string): RuntimeConfig {
  const origin = new URL(appOrigin);
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname);
  if (
    origin.username ||
    origin.password ||
    origin.search ||
    origin.hash ||
    origin.pathname !== '/' ||
    (origin.protocol !== 'https:' && !(local && origin.protocol === 'http:'))
  ) {
    throw new RuntimeConfigError('CONFIG_INVALID', crypto.randomUUID());
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw))
    throw new RuntimeConfigError('CONFIG_INVALID', crypto.randomUUID());
  const value = raw as Record<string, unknown>;
  const keys = ['schemaVersion', 'transport', 'apiBaseUrl', 'deploymentId'];
  // This four-field bootstrap contract must reject extras without loading the
  // form-validation library into every application route.
  if (
    Object.keys(value).length !== keys.length ||
    !keys.every((key) => Object.hasOwn(value, key)) ||
    value.schemaVersion !== 1 ||
    value.transport !== 'same-origin-bff' ||
    value.apiBaseUrl !== '/api/client' ||
    typeof value.deploymentId !== 'string' ||
    !/^[a-f0-9]{16}$/.test(value.deploymentId)
  )
    throw new RuntimeConfigError('CONFIG_INVALID', crypto.randomUUID());
  return Object.freeze({
    schemaVersion: 1,
    transport: 'same-origin-bff',
    apiBaseUrl: '/api/client',
    deploymentId: value.deploymentId,
  });
}
export async function loadRuntimeConfig({
  signal,
  appOrigin,
  fetchImpl = fetch,
}: {
  signal: AbortSignal;
  appOrigin: string;
  fetchImpl?: typeof fetch;
}): Promise<RuntimeConfig> {
  const requestId = crypto.randomUUID();
  let response: Response;
  try {
    response = await fetchImpl(runtimeConfigUrl, { ...runtimeConfigRequest, signal });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new RuntimeConfigError('CONFIG_UNAVAILABLE', requestId);
  }
  if (!response.ok)
    throw new RuntimeConfigError(
      'CONFIG_UNAVAILABLE',
      response.headers.get('X-Request-Id') ?? requestId,
    );
  if (!response.headers.get('Content-Type')?.toLowerCase().includes('application/json'))
    throw new RuntimeConfigError('CONFIG_INVALID', requestId);
  let raw: unknown;
  try {
    raw = await response.json();
  } catch {
    throw new RuntimeConfigError('CONFIG_INVALID', requestId);
  }
  return validateRuntimeConfig(raw, appOrigin);
}

/** A deployment change ends local auth before any private feature is mounted. */
export async function bindRuntimeDeployment(
  config: RuntimeConfig,
  options: {
    signal: AbortSignal;
    session?: Storage;
    persistent?: Storage;
    fetchImpl?: typeof fetch;
  },
) {
  const { session, persistent, signal, fetchImpl = fetch } = options;
  let previous: string | null = null;
  try {
    previous =
      session?.getItem(deploymentStorageKey) ?? persistent?.getItem(deploymentStorageKey) ?? null;
  } catch {}
  const changed = !!previous && previous !== config.deploymentId;
  if (changed) {
    // Revoke private references before network I/O: an interrupted reset must not retain them.
    try {
      if (session) {
        clearDraftStorage(session);
        session.removeItem('makan:auth:return-to');
      }
    } catch {}
    try {
      if (persistent) clearStoragePrefix(persistent, 'makan:assistant:history-references:');
    } catch {}
    const response = await fetchImpl('/api/client/auth/reset-local-session', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      signal,
    });
    if (response.status !== 204)
      throw new RuntimeConfigError('CONFIG_UNAVAILABLE', crypto.randomUUID());
  }
  if (signal.aborted) throw signal.reason;
  try {
    session?.setItem(deploymentStorageKey, config.deploymentId);
  } catch {}
  try {
    persistent?.setItem(deploymentStorageKey, config.deploymentId);
  } catch {}
  return changed;
}
