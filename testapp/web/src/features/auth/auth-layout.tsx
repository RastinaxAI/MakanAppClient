'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import type { ReactNode } from 'react';
import frameStyles from '@/components/v5/frame.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAuthLayout = { text_53e6fda46753: defaultInterfaceCopy.text_53e6fda46753 };

export function AuthLayout({ children, view }: { children: ReactNode; view?: 'welcome' }) {
  const uiText = useInterfaceCopy(interfaceCopyForAuthLayout);

  return (
    <main className={uiClass('v5-product-viewport ' + frameStyles.viewport)} data-auth-layout>
      <div
        className={uiClass(
          'rx-root auth ' + frameStyles.frame + (view === 'welcome' ? ' ' + frameStyles.auth : ''),
        )}
        data-auth-view={view}
      >
        <section className={uiClass('rx-app-frame')} aria-label={uiText.text_53e6fda46753}>
          {children}
        </section>
      </div>
    </main>
  );
}
