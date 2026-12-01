import { describe, expect, it, vi } from 'vitest';
import {
  bindRuntimeDeployment,
  deploymentStorageKey,
  loadRuntimeConfig,
  validateRuntimeConfig,
} from '@/config/runtime';
const valid = {
  schemaVersion: 1,
  transport: 'same-origin-bff',
  apiBaseUrl: '/api/client',
  deploymentId: 'a'.repeat(16),
} as const;
const signal = () => new AbortController().signal;
function storage(values: Record<string, string> = {}) {
  const data = new Map(Object.entries(values));
  return {
    get length() {
      return data.size;
    },
    key: (index: number) => [...data.keys()][index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    clear: () => data.clear(),
  } satisfies Storage;
}
describe('runtime connection trust boundary', () => {
  it.each([
    null,
    [],
    {},
    { ...valid, schemaVersion: '1' },
    { ...valid, transport: 'direct' },
    { ...valid, deploymentId: 'invalid' },
    { ...valid, secret: 'must-not-be-accepted' },
  ])('rejects malformed or extended bootstrap configuration %#', (raw) => {
    expect(() => validateRuntimeConfig(raw, 'https://app.example.invalid')).toThrow(
      'CONFIG_INVALID',
    );
  });
  it.each([
    'https://attacker.invalid/api/client',
    '//attacker.invalid',
    '/api/client/../auth',
    '/api/client%2fbackend',
    '/api/other',
    null,
  ])('rejects an unprovisioned credential destination %s', (apiBaseUrl) => {
    expect(() =>
      validateRuntimeConfig({ ...valid, apiBaseUrl }, 'https://app.example.invalid'),
    ).toThrow('CONFIG_INVALID');
  });
  it.each([
    'http://app.example.invalid',
    'https://user:pass@app.example.invalid',
    'https://app.example.invalid/path',
    'https://app.example.invalid?server=elsewhere',
  ])('rejects an invalid deployment origin %s', (appOrigin) => {
    expect(() => validateRuntimeConfig(valid, appOrigin)).toThrow('CONFIG_INVALID');
  });
  it('fetches fresh config from the application before returning a usable transport', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(Response.json(valid));
    await expect(
      loadRuntimeConfig({ signal: signal(), appOrigin: 'http://127.0.0.1:3132', fetchImpl }),
    ).resolves.toEqual(valid);
    expect(fetchImpl).toHaveBeenCalledExactlyOnceWith(
      '/app-config.json',
      expect.objectContaining({ cache: 'no-store', credentials: 'omit', redirect: 'error' }),
    );
  });
  it.each([
    new Response('old HTML', { headers: { 'Content-Type': 'text/html' } }),
    new Response('{', { headers: { 'Content-Type': 'application/json' } }),
    new Response(null, { status: 503 }),
  ])('fails closed without a fallback target', async (response) => {
    const fetchImpl = vi.fn().mockResolvedValue(response);
    await expect(
      loadRuntimeConfig({ signal: signal(), appOrigin: 'https://app.example.invalid', fetchImpl }),
    ).rejects.toThrow(/CONFIG_/);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it('keeps drafts and auth intact on the first migration and ordinary reload', async () => {
    const session = storage({ 'makan:draft:message:one': 'private draft' }),
      persistent = storage();
    const fetchImpl = vi.fn();
    await expect(
      bindRuntimeDeployment(valid, { session, persistent, signal: signal(), fetchImpl }),
    ).resolves.toBe(false);
    await expect(
      bindRuntimeDeployment(valid, { session, persistent, signal: signal(), fetchImpl }),
    ).resolves.toBe(false);
    expect(session.getItem('makan:draft:message:one')).toBe('private draft');
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it('ends local auth and clears only private app references when the operator changes deployment', async () => {
    const session = storage({
      [deploymentStorageKey]: 'b'.repeat(16),
      'makan:draft:message:one': 'draft',
      'makan:auth:return-to': '/personal/messages/old',
      unrelated: 'keep',
    });
    const persistent = storage({
      'makan:assistant:history-references:account': 'old refs',
      'makan-theme': 'dark',
    });
    const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    await expect(
      bindRuntimeDeployment(valid, { session, persistent, signal: signal(), fetchImpl }),
    ).resolves.toBe(true);
    expect(fetchImpl).toHaveBeenCalledExactlyOnceWith(
      '/api/client/auth/reset-local-session',
      expect.objectContaining({ method: 'POST', credentials: 'same-origin' }),
    );
    expect(session.getItem('makan:draft:message:one')).toBeNull();
    expect(session.getItem('unrelated')).toBe('keep');
    expect(persistent.getItem('makan-theme')).toBe('dark');
    expect(persistent.getItem('makan:assistant:history-references:account')).toBeNull();
  });
  it.each(['network interruption', 'server failure'])(
    'revokes old private references before reset I/O on %s',
    async (failure) => {
      const previous = 'b'.repeat(16);
      const session = storage({
        [deploymentStorageKey]: previous,
        'makan:draft:deployment-check': 'private',
        unrelated: 'keep',
      });
      const persistent = storage({
        'makan:assistant:history-references:account': 'old refs',
        'makan-theme': 'dark',
      });
      let draftAtRequest: string | null | undefined;
      const fetchImpl = vi.fn(async () => {
        draftAtRequest = session.getItem('makan:draft:deployment-check');
        if (failure === 'network interruption') throw new Error('Reset interrupted');
        return new Response(null, { status: 503 });
      });
      await expect(
        bindRuntimeDeployment(valid, { session, persistent, signal: signal(), fetchImpl }),
      ).rejects.toThrow();
      expect(draftAtRequest).toBeNull();
      expect(session.getItem('makan:draft:deployment-check')).toBeNull();
      expect(persistent.getItem('makan:assistant:history-references:account')).toBeNull();
      expect(session.getItem(deploymentStorageKey)).toBe(previous);
      expect(session.getItem('unrelated')).toBe('keep');
      expect(persistent.getItem('makan-theme')).toBe('dark');
    },
  );
  it('does not activate a new deployment after a failed local reset', async () => {
    const session = storage({ [deploymentStorageKey]: 'b'.repeat(16) });
    await expect(
      bindRuntimeDeployment(valid, {
        session,
        signal: signal(),
        fetchImpl: vi.fn().mockResolvedValue(new Response(null, { status: 503 })),
      }),
    ).rejects.toThrow('CONFIG_UNAVAILABLE');
    expect(session.getItem(deploymentStorageKey)).toBe('b'.repeat(16));
  });
});
