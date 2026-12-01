'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';
import * as uiText from '@/content/fa';
import Link from 'next/link';
import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ShieldCheck } from '@/components/ui/icons';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { BrandMark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { V4List, V4Row } from '@/components/v4/page';
import { AuthLayout } from './auth-layout';
import s from './welcome.module.css';
import { PageLead } from '@/components/ui/page-lead';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForWelcomePage = { text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3 };

const LoginHelp = dynamic(() => import('./login-help'));
const t = uiText.v6Ui;
export function WelcomePage() {
  const uiText = useInterfaceCopy(interfaceCopyForWelcomePage);

  const [help, setHelp] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  return (
    <>
      <AuthLayout view="welcome">
        <section className={uiClass('rx-main')}>
          <header className={uiClass('rx-head ' + s.header)}>
            <BrandMark />
            <div className={uiClass('grow')}>
              <h1 className={s.title}>{t.authWelcomeTitle}</h1>
              <p>{t.authWelcomeTitle}</p>
            </div>
            <Link
              className={uiClass('rx-icon-button')}
              href="/personal/notifications"
              aria-label={uiText.text_9f2a436a61f3}
            >
              <FigmaIcon name="bell" />
            </Link>
          </header>
          <div className={uiClass('rx-content ' + s.viewport)}>
            <div className={uiClass('rx-workspace')}>
              <div className={uiClass('rx-body-grid ' + s.content)}>
                <PageLead
                  title={t.authWelcomeLead}
                  description={t.authWelcomeIntro}
                  icon={<FigmaIcon name="book-open" size={27} />}
                />
                <section className={uiClass('card ' + s.startCard)}>
                  <p>{t.authMessenger}</p>
                  <Button asChild className={s.start}>
                    <Link href="/enter">
                      <FigmaIcon name="arrow-left" />
                      {t.authStart}
                    </Link>
                  </Button>
                </section>
                <div className={uiClass('tagline')}>
                  <V4List>
                    <V4Row
                      title={t.authTerms}
                      description={t.authTermsHint}
                      icon={<ShieldCheck />}
                      onClick={() => {
                        trigger.current =
                          document.activeElement instanceof HTMLButtonElement
                            ? document.activeElement
                            : null;
                        setHelp(true);
                      }}
                    />
                  </V4List>
                </div>
              </div>
            </div>
          </div>
        </section>
      </AuthLayout>
      {help && (
        <LoginHelp onClose={() => setHelp(false)} returnFocus={() => trigger.current?.focus()} />
      )}
    </>
  );
}
