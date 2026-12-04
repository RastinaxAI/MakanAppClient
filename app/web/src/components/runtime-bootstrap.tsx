'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useI18n } from '@/content/i18n';
import {
  bindRuntimeDeployment,
  deploymentStorageKey,
  loadRuntimeConfig,
  RuntimeConfigError,
  type RuntimeConfig,
} from '@/config/runtime';
import { Button } from '@/components/ui/button';
import s from './runtime-bootstrap.module.css';

declare global {
  interface Window {
    makanRuntimeConfigLoad?: { controller: AbortController; response: Promise<Response> };
  }
}

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; config: RuntimeConfig }
  | { kind: 'failed'; error: RuntimeConfigError };
const Context = createContext<RuntimeConfig | null>(null);
export function RuntimeBootstrap({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [attempt, retry] = useState(0);
  const [state, setState] = useState<State>({ kind: 'loading' });
  useEffect(() => {
    // The document starts the same public request while the application loads.
    // Consume it once. Retry and storage changes use a fresh request.
    const initial = window.makanRuntimeConfigLoad;
    delete window.makanRuntimeConfigLoad;
    const controller = initial?.controller ?? new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Configuration timed out')), 10000);
    let active = true;
    setState({ kind: 'loading' });
    void loadRuntimeConfig({
      signal: controller.signal,
      appOrigin: location.origin,
      fetchImpl: initial ? () => initial.response : undefined,
    })
      .then(async (config) => {
        let session: Storage | undefined, persistent: Storage | undefined;
        try {
          session = window.sessionStorage;
        } catch {}
        try {
          persistent = window.localStorage;
        } catch {}
        const changed = await bindRuntimeDeployment(config, {
          signal: controller.signal,
          session,
          persistent,
        });
        if (changed && typeof BroadcastChannel !== 'undefined') {
          const channel = new BroadcastChannel('makan-client-session');
          channel.postMessage('changed');
          channel.close();
        }
        return config;
      })
      .then(
        (config) => {
          if (active) setState({ kind: 'ready', config });
        },
        (error) => {
          if (active)
            setState({
              kind: 'failed',
              error:
                error instanceof RuntimeConfigError
                  ? error
                  : new RuntimeConfigError('CONFIG_UNAVAILABLE', crypto.randomUUID()),
            });
        },
      )
      .finally(() => clearTimeout(timer));
    const changed = (event: StorageEvent) => {
      if (event.key === deploymentStorageKey && event.newValue !== event.oldValue)
        retry((value) => value + 1);
    };
    window.addEventListener('storage', changed);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
      window.removeEventListener('storage', changed);
    };
  }, [attempt]);
  if (state.kind === 'loading')
    return (
      <div className={s.status} role="status">
        {t('common.loading')}
      </div>
    );
  if (state.kind === 'failed')
    return (
      <main className={s.status}>
        <section className={s.card} role="alert">
          <h1>{t('config.title')}</h1>
          <p>{t('config.description')}</p>
          <small>
            {t('config.reference')} <bdi dir="ltr">{state.error.requestId}</bdi>
          </small>
          <Button onClick={() => retry((value) => value + 1)}>{t('common.retry')}</Button>
        </section>
      </main>
    );
  return <Context.Provider value={state.config}>{children}</Context.Provider>;
}
export function useRuntimeConfig() {
  const config = useContext(Context);
  if (!config) throw Error('Runtime configuration has not been validated');
  return config;
}
