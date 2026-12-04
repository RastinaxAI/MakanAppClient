'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { usePersonal } from '@/features/personal/provider';
import { Button, buttonClass } from '@/components/ui/button';
import Link from 'next/link';
import { ProductPage } from '@/components/layout/product-page';
import s from './connected.module.css';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { SceneFooterPortal } from '@/components/layout/page-slots';
import { useViewState } from '@/components/hooks/use-view-state';
import { contextSignature } from '@/lib/client-surface';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForFrameNotice = {
  text_2224cd680a48: defaultInterfaceCopy.text_2224cd680a48,
  text_b90ffe172b6d: defaultInterfaceCopy.text_b90ffe172b6d,
};
const interfaceCopyForStaticConnectedFrame1 = {
  integration80c: defaultInterfaceCopy.integration80c,
  navigation_extracurricular: defaultInterfaceCopy.navigation_extracurricular,
  text_22e1884c93fc: defaultInterfaceCopy.text_22e1884c93fc,
};

const base = '/personal/extracurricular';
/** Preserve valid older drafts while moving independent views off school context keys. */
export function useClassViewState<T>(
  legacyKey: string,
  initial: T,
  validate: (value: unknown) => value is T,
) {
  const { session } = usePersonal();
  const key = legacyKey
    .replace(contextSignature(session.context), 'account')
    .replace(':' + session.revision + ':', ':account:');
  return useViewState(key, initial, validate, legacyKey);
}
export function useFrameActions() {
  const router = useRouter(),
    { session } = usePersonal();
  const [notice, setNotice] = useState('');
  const name =
    session.user.displayName ||
    [session.user.firstName, session.user.lastName].filter(Boolean).join(' ') ||
    uiText.text_8b4cb595cd35;
  return {
    name,
    notice,
    setNotice,
    router,
  };
}
export function FrameNotice({ message, close }: { message: string; close: () => void }) {
  const uiText = useInterfaceCopy(interfaceCopyForFrameNotice);

  return (
    <Dialog
      open={!!message}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent title={uiText.text_2224cd680a48}>
        <p>{message}</p>
        <div className={uiClass('confirm-actions')}>
          <Button onClick={close}>{uiText.text_b90ffe172b6d}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export function StaticConnectedFrame({
  id,
  title,
  children,
  back = base,
  actions,
  menu,
  subtitle = uiText.text_22e1884c93fc,
  contextTitle,
  kind,
  mobileFooter,
  headerTools,
  leading,
  primary = false,
  classHome = false,
}: {
  id: string;
  back?: string;
  title?: string;
  children: ReactNode;
  actions?: ReactNode;
  menu?: ReactNode;
  subtitle?: string;
  contextTitle?: string;
  kind?: 'form' | 'list' | 'article' | 'dashboard' | 'status';
  mobileFooter?: ReactNode;
  headerTools?: ReactNode;
  leading?: ReactNode;
  primary?: boolean;
  classHome?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForStaticConnectedFrame1);

  return (
    <ProductPage
      id={id}
      title={title ?? uiText.navigation_extracurricular}
      back={back}
      subtitle={subtitle}
      contextTitle={contextTitle}
      kind={kind}
      footerSlot={!!mobileFooter}
      contentWidth={classHome ? 706 : undefined}
      contentClassName={classHome ? s.homeContent : undefined}
      actions={actions}
      headerTools={headerTools}
      leading={leading}
      suppressDefaultMenu={primary && !menu}
      menu={
        menu ?? (
          <nav className={uiClass('stack')}>
            <Link className={uiClass(buttonClass('button button-outline'))} href={base}>
              {uiText.navigation_extracurricular}
            </Link>
            <Link
              className={uiClass(buttonClass('button button-outline'))}
              href={base + '/requests'}
            >
              {uiText.integration80c.requests}
            </Link>
          </nav>
        )
      }
    >
      <div className={uiClass('app-body', s.body)}>{children}</div>
      {menu && headerTools && (
        <div className={uiClass('stack')} data-page-actions>
          {menu}
        </div>
      )}
      {mobileFooter && (
        <SceneFooterPortal>
          <div className={s.mobileFooter}>{mobileFooter}</div>
        </SceneFooterPortal>
      )}
    </ProductPage>
  );
}
