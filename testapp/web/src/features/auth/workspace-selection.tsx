'use client';
import { useSearchParams } from 'next/navigation';
import { SchoolContextPicker } from '@/features/personal/workspaces';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import {
  ProfileFrame,
  ProfileIdentity,
  useAccountIdentity,
} from '@/features/personal/profile-frame';
import { PageLead, SceneLead } from '@/components/ui/page-lead';
import profileStyles from '@/features/personal/profile.module.css';
import { useI18n } from '@/content/i18n';

/** The authenticated context entry reuses the actual account and authorized role picker. */
export function WorkspaceSelection() {
  const access = useSearchParams().get('view') === 'access';
  const { t } = useI18n();
  const wide = useMediaQuery('(min-width: 768px)');
  const account = useAccountIdentity();
  return (
    <ProfileFrame
      id={access ? 'PRO04' : 'PRO03'}
      title={access ? t('sectionNav.access') : t('nav.profile')}
      back="/personal/profile"
      wide={wide}
    >
      {!wide && (
        <div className={profileStyles.workspaceIdentity}>
          <ProfileIdentity {...account} />
        </div>
      )}
      <div className={profileStyles.workspaceContent}>
        {access ? (
          <PageLead
            variant="form"
            title={t('sectionNav.access')}
            description={t('profile.roles')}
          />
        ) : (
          <SceneLead scene="PRO03" />
        )}
        <SchoolContextPicker layout="page" readOnly={access} />
      </div>
    </ProfileFrame>
  );
}
