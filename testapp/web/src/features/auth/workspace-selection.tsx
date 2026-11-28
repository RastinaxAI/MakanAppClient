'use client';
import { useSearchParams } from 'next/navigation';
import { ReferenceProfile } from '@/features/reference/connected-profile';
import { SchoolContextPicker } from '@/features/personal/workspaces';
import { V5Scene } from '@/components/v5/scene';
import { SceneLead } from '@/components/ui/page-lead';
import { NotificationLink } from '@/components/navigation/notification-link';
import { useI18n } from '@/content/i18n';

/** The authenticated context entry reuses the actual account and authorized role picker. */
export function WorkspaceSelection() {
  const access = useSearchParams().get('view') === 'access';
  const { t } = useI18n();
  if (access) return <ReferenceProfile initialAccessOpen />;
  return (
    <V5Scene
      id="PRO03"
      title={t('nav.profile')}
      subtitle={t('profile.account')}
      back="/personal/profile"
      contentGap={16}
      headerTools={<NotificationLink />}
    >
      <SceneLead scene="PRO03" />
      <SchoolContextPicker layout="page" />
    </V5Scene>
  );
}
