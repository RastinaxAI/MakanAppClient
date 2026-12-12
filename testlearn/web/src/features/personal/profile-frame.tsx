'use client';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { ProductPage } from '@/components/layout/product-page';
import { NotificationLink } from '@/components/navigation/notification-link';
import { Button } from '@/components/ui/button';
import { Moon, SquarePen, Sun } from '@/components/ui/icons';
import { label } from '@/components/ui/states';
import { useI18n } from '@/content/i18n';
import { ProfileAvatar } from './profile-photo';
import { usePersonal } from './provider';
import { useThemePreference } from './theme';
import { useWorkspaceSnapshot } from './workspace-snapshot';
import { canEnterWorkspace, visibleWorkspaces } from './workspace-model';
import nav from './section-navigation.module.css';
import styles from './profile.module.css';

export function useAccountIdentity() {
  const { t } = useI18n();
  const { session } = usePersonal();
  const { context: current, user } = session;
  const snapshot = useWorkspaceSnapshot();
  const choices = snapshot.data ? visibleWorkspaces(snapshot.data) : [];
  const school = choices.find(
    (w) =>
      w.organizationId === current.organizationId &&
      w.membershipId === current.membershipId &&
      w.role === current.activeRole &&
      w.workspaceType === 'Organization' &&
      canEnterWorkspace(w),
  );
  const role = current.workspaceType === 'Organization' ? current.activeRole : null;
  const name =
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    t('profile.account');
  const personalSpace = choices.find((w) => w.workspaceType === 'Personal' && canEnterWorkspace(w));
  return { user, role, school, name, personalSpace, snapshot };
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
      <span className={nav.identityAvatar}>
        <ProfileAvatar photo={user.profilePhoto} name={name} size={56} />
        <span className={nav.identityEdit} aria-hidden="true">
          <SquarePen size={14} />
        </span>
      </span>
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

export function ProfileThemeToggle() {
  const { t } = useI18n();
  const { theme, changeTheme } = useThemePreference();
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  return (
    <Button
      data-profile-theme
      className={styles.profileTheme}
      type="button"
      size="icon"
      variant="ghost"
      aria-label={t(dark ? 'profile.switchLight' : 'profile.switchDark')}
      onClick={() => changeTheme(dark ? 'light' : 'dark')}
    >
      {dark ? <Sun size={24} /> : <Moon size={24} />}
    </Button>
  );
}

export function ProfilePanelHeader({ title, actions }: { title: string; actions: boolean }) {
  return (
    <div className={nav.accountHeading} data-profile-header-tools={actions || undefined}>
      {actions && <NotificationLink />}
      <h2>{title}</h2>
      {actions && <ProfileThemeToggle />}
    </div>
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
  const { error } = useThemePreference();
  return (
    <ProductPage
      id={id}
      title={title}
      back={back}
      kind="list"
      deep={false}
      contentWidth={560}
      contentGap={16}
      contentClassName={wide ? styles.accountContent : styles.mobileContent}
      suppressDefaultMenu
      headerClassName={styles.profileHeader}
      leading={wide ? undefined : <NotificationLink />}
      headerTools={wide ? <></> : <ProfileThemeToggle />}
    >
      {error && <p role="status">{error}</p>}
      {children}
    </ProductPage>
  );
}
