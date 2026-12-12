'use client';
import { usePersonal } from '@/features/personal/provider';
import { SchoolContextPicker } from '@/features/personal/workspaces';
import { ProductPage } from '@/components/layout/product-page';
import { PageLead } from '@/components/ui/page-lead';
import { useI18n } from '@/content/i18n';

export function WorkspaceSelection() {
  const { t } = useI18n();
  const { session } = usePersonal();
  const destination =
    session.context.workspaceType === 'Personal' ? '/personal/education' : '/personal/profile';
  const title = t('profile.schoolRoleAccess');
  return (
    <ProductPage
      id="PRO03"
      title={title}
      back="/personal/profile"
      kind="form"
      contentWidth={560}
      suppressDefaultMenu
    >
      <PageLead variant="form" title={title} description={t('profile.selectRoleAccess')} />
      <SchoolContextPicker layout="page" destination={destination} />
    </ProductPage>
  );
}
