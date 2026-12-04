'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRef } from 'react';
import { useI18n } from '@/content/i18n';
import { BrandMark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { AuthLayout, useAuthPolicy } from './auth-layout';
import s from './welcome.module.css';

const AuthPolicy = dynamic(() => import('./policy'));

export function WelcomePage() {
  const { t } = useI18n();
  const policy = useAuthPolicy();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <AuthLayout view="welcome">
        <section className={s.viewport} data-welcome-content>
          <div className={s.content}>
            <BrandMark size={74} />
            <h1>{t('client.brand')}</h1>
            <h2>{t('auth.startTitle')}</h2>
            <p>{t('auth.startHint')}</p>
            <div className={s.actions}>
              <Button asChild>
                <Link href="/enter">{t('auth.startPhone')}</Link>
              </Button>
              <Button
                ref={trigger}
                variant="secondary"
                aria-haspopup="dialog"
                onClick={policy.show}
              >
                {t('auth.policyLabel')}
              </Button>
            </div>
          </div>
        </section>
      </AuthLayout>
      {policy.open && (
        <AuthPolicy fromWelcome close={policy.close} returnFocus={() => trigger.current?.focus()} />
      )}
    </>
  );
}
