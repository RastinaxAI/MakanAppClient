'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from '@/components/ui/icons';
import s from './login.module.css';
import frameStyles from '@/components/layout/frame.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAuthLayout = { text_53e6fda46753: defaultInterfaceCopy.text_53e6fda46753 };

const policyEvent = 'makan-policy-view';
function subscribeToPolicy(notify: () => void) {
  window.addEventListener('popstate', notify);
  window.addEventListener(policyEvent, notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener(policyEvent, notify);
  };
}
const policyOpen = () => new URLSearchParams(location.search).get('view') === 'policy';
export function useAuthPolicy() {
  const open = useSyncExternalStore(subscribeToPolicy, policyOpen, () => false);
  function show() {
    if (policyOpen()) return;
    const url = new URL(location.href);
    url.searchParams.set('view', 'policy');
    history.pushState({ makanAuthPolicy: true }, '', url);
    window.dispatchEvent(new Event(policyEvent));
  }
  function close() {
    if (history.state?.makanAuthPolicy) {
      history.back();
      return;
    }
    const url = new URL(location.href);
    url.searchParams.delete('view');
    history.replaceState(null, '', url);
    window.dispatchEvent(new Event(policyEvent));
  }
  return { open, show, close };
}

export function AuthLayout({
  children,
  view,
  onBack,
  help,
}: {
  children: ReactNode;
  view?: 'welcome';
  onBack?: () => void;
  help?: ReactNode;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForAuthLayout);
  const { t } = useI18n();

  return (
    <main className={uiClass('v5-product-viewport ' + frameStyles.viewport)} data-auth-layout>
      <div className={uiClass('rx-root auth', frameStyles.frame)} data-auth-view={view}>
        <section className={uiClass('rx-app-frame')} aria-label={uiText.text_53e6fda46753}>
          <header className={s.header}>
            {view === 'welcome' ? (
              <span />
            ) : onBack ? (
              <button type="button" onClick={onBack} aria-label={t('common.back')}>
                <ArrowRight size={22} />
              </button>
            ) : (
              <Link href="/welcome" aria-label={t('common.back')}>
                <ArrowRight size={22} />
              </Link>
            )}
            <h2>{t('client.brand')}</h2>
            <div className={s.headerEnd}>{help}</div>
          </header>
          {children}
        </section>
      </div>
    </main>
  );
}
