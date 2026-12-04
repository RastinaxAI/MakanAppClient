'use client';
import { useSearchParams } from 'next/navigation';
import { SchoolContextPicker } from '@/features/personal/workspaces';
import { ProductPage } from '@/components/layout/product-page';
import { PageLead, SceneLead } from '@/components/ui/page-lead';
import { NotificationLink } from '@/components/navigation/notification-link';
import { useI18n } from '@/content/i18n';

/** The authenticated context entry reuses the actual account and authorized role picker. */
export function WorkspaceSelection() {
  const access = useSearchParams().get('view') === 'access';
  const { t } = useI18n();
  return (
    <ProductPage
      id={access ? 'PRO04' : 'PRO03'}
      title={access ? t('sectionNav.access') : t('nav.profile')}
      subtitle={t('profile.account')}
      back="/personal/profile"
      contentGap={16}
      headerTools={<NotificationLink />}
    >
      {access ? (
        <PageLead variant="form" title={t('sectionNav.access')} description={t('profile.roles')} />
      ) : (
        <SceneLead scene="PRO03" />
      )}
      <SchoolContextPicker layout="page" readOnly={access} />
    </ProductPage>
  );
}
