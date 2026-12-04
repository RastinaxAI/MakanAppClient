'use client';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { ProductPage } from '@/components/layout/product-page';
import { Button } from '@/components/ui/button';
import { Moon, SquarePen, Sun } from '@/components/ui/icons';
import { label } from '@/components/ui/states';
import { useI18n } from '@/content/i18n';
import { ProfileAvatar } from './profile-photo';
import { usePersonal } from './provider';
import { useThemePreference } from './theme';
import { useWorkspaceSnapshot } from './workspace-snapshot';
import nav from './section-navigation.module.css';
import styles from './profile.module.css';

export function useAccountIdentity() {
  const { t } = useI18n();
  const { session } = usePersonal();
  const { context: current, user } = session;
  const snapshot = useWorkspaceSnapshot();
  const school = snapshot.data?.workspaces.find(
    (w) =>
      w.organizationId === current.organizationId &&
      w.membershipId === current.membershipId &&
      w.role === current.activeRole &&
      w.workspaceType === 'Organization',
  );
  const role = current.workspaceType === 'Organization' ? current.activeRole : null;
  const name =
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    t('profile.account');
  return { user, role, school, name };
}

export function ProfileIdentity({
  user,
  role,
  school,
  name,
}: ReturnType<typeof useAccountIdentity>) {
  const { t } = useI18n();
  return (
    <Link
      href="/personal/profile/edit"
      className={nav.identity}
      data-profile-summary
      aria-label={t('profile.edit')}
    >
      <ProfileAvatar photo={user.profilePhoto} name={name} size={56} />
      <strong>
        <bdi>{name}</bdi>
      </strong>
      <small>
        {[school?.organizationName, role && label(role)].filter(Boolean).join(' · ') ||
          t('profile.account')}
      </small>
    </Link>
  );
}

export function ProfileFrame({
  id,
  title,
  back,
  wide,
  children,
}: {
  id: string;
  title: string;
  back: string;
  wide: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const { theme, changeTheme, error } = useThemePreference();
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  return (
    <ProductPage
      id={id}
      title={title}
      subtitle={t('profile.account')}
      back={back}
      kind="list"
      deep={false}
      contentWidth={560}
      contentGap={16}
      contentClassName={wide ? styles.accountContent : styles.mobileContent}
      headerClassName={styles.profileHeader}
      headerTools={
        wide ? (
          <Button asChild size="icon" variant="ghost">
            <Link href="/personal/profile/edit" aria-label={t('sectionNav.editProfile')}>
              <SquarePen size={20} />
            </Link>
          </Button>
        ) : (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t('client.darkMode')}
            aria-pressed={dark}
            onClick={() => changeTheme(dark ? 'light' : 'dark')}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </Button>
        )
      }
    >
      {error && <p role="status">{error}</p>}
      {children}
    </ProductPage>
  );
}
