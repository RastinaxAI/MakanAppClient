'use client';

import * as Dialog from '@radix-ui/react-dialog';
import Link from 'next/link';
import { useI18n } from '@/content/i18n';
import { Button } from '@/components/ui/button';
import { ArrowRight } from '@/components/ui/icons';
import layout from './login.module.css';
import s from './policy.module.css';

export default function AuthPolicy({
  close,
  returnFocus,
  fromWelcome = false,
}: {
  close: () => void;
  returnFocus: () => void;
  fromWelcome?: boolean;
}) {
  const { t } = useI18n();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Content
          className={s.page}
          data-auth-policy-view
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus();
          }}
        >
          <header className={layout.header}>
            <button type="button" aria-label={t('common.back')} onClick={close}>
              <ArrowRight size={22} aria-hidden="true" />
            </button>
            <h2>{t('client.brand')}</h2>
          </header>
          <div className={s.scroll}>
            <div className={s.body}>
              <Dialog.Title asChild>
                <h1>{t('auth.policyLabel')}</h1>
              </Dialog.Title>
              <Dialog.Description className={s.description}>
                {t('auth.policyPublication')}
              </Dialog.Description>
              <div className={s.topics}>
                <details>
                  <summary>{t('auth.policyTerms')}</summary>
                  <p>{t('auth.terms')}</p>
                </details>
                <details>
                  <summary>{t('auth.policyPrivacy')}</summary>
                  <p>{t('auth.privacyBody')}</p>
                </details>
                <details>
                  <summary>{t('auth.policyOptions')}</summary>
                  <p>{t('auth.policyOptionsBody')}</p>
                </details>
              </div>
              <footer>
                {fromWelcome ? (
                  <Button asChild>
                    <Link href="/enter">{t('auth.returnToLogin')}</Link>
                  </Button>
                ) : (
                  <Button type="button" onClick={close}>
                    {t('auth.returnToLogin')}
                  </Button>
                )}
              </footer>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
