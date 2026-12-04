'use client';
import { PageLead } from '@/components/ui/page-lead';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import Link from 'next/link';
import { ArrowLeft, FolderSync, UserRoundPlus, UsersRound } from '@/components/ui/icons';
import { base } from './shared';
import { ProductPage } from '@/components/layout/product-page';
import { InvitationsPage } from './invitations';
import { SentInvitations } from './sent-invitations';
import s from './manager-workspace.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForManagerInvitations = {
  text_141ab31cbb75: defaultInterfaceCopy.text_141ab31cbb75,
  text_48eb62b1b116: defaultInterfaceCopy.text_48eb62b1b116,
  text_589d5004f227: defaultInterfaceCopy.text_589d5004f227,
  text_69a24d13a391: defaultInterfaceCopy.text_69a24d13a391,
  text_8987b66cfbc9: defaultInterfaceCopy.text_8987b66cfbc9,
  text_afeb96c95c63: defaultInterfaceCopy.text_afeb96c95c63,
  text_e61d50d522fa: defaultInterfaceCopy.text_e61d50d522fa,
};

export function ManagerInvitations() {
  const uiText = useInterfaceCopy(interfaceCopyForManagerInvitations);
  const { t } = useI18n();

  return (
    <ProductPage
      id="MK-110"
      title={uiText.text_141ab31cbb75}
      subtitle={uiText.text_69a24d13a391}
      back={base}
      kind="list"
      moreLabel={uiText.text_589d5004f227}
      onMore={() => window.dispatchEvent(new Event('makan:education-sections'))}
    >
      <PageLead
        variant="form"
        title={t('sectionNav.inviteMember')}
        description={uiText.text_141ab31cbb75}
      />
      <div className={uiClass(s.stack)}>
        <nav className={uiClass(s.invitationActions)} aria-label={uiText.text_e61d50d522fa}>
          <Link className={uiClass(s.primaryAction)} href={base + '/guardians/new'}>
            <UserRoundPlus size={22} />
            <span>{uiText.text_afeb96c95c63}</span>
            <ArrowLeft size={17} />
          </Link>
          <Link href={base + '/people'}>
            <FolderSync size={22} />
            <span>{uiText.text_8987b66cfbc9}</span>
            <ArrowLeft size={17} />
          </Link>
          <Link href={base + '/members'}>
            <UsersRound size={22} />
            <span>{uiText.text_48eb62b1b116}</span>
            <ArrowLeft size={17} />
          </Link>
        </nav>
        <SentInvitations />
        <InvitationsPage />
      </div>
    </ProductPage>
  );
}
