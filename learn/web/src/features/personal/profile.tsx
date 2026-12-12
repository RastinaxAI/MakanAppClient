'use client';
import { useId, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { uiClass } from '@/components/ui/classes';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { DataList, DataRow } from '@/components/ui/data-list';
import {
  ChevronLeft,
  ContactRound,
  CreditCard,
  Headphones,
  LogOut,
  School,
  SlidersHorizontal,
  SquarePen,
  UserPlus,
  UserRound,
} from '@/components/ui/icons';
import { ErrorState, label } from '@/components/ui/states';
import placeholder from '@/components/ui/loading-shape.module.css';
import { persianDigits } from '@/lib/formatting';
import { ProfileFrame, useAccountIdentity } from './profile-frame';
import { ProfileAvatar } from './profile-photo';
import { usePersonal } from './provider';
import s from './profile.module.css';
import { account_logout } from '@/content/fa';

const logoutCopy = { account_logout };
const profile = '/personal/profile';

export function ProfilePage() {
  const identity = useAccountIdentity();
  const { session } = usePersonal();
  return (
    <ProfileHome
      identity={identity}
      schoolActive={session.context.workspaceType === 'Organization'}
      logout={<ProfileLogout />}
    />
  );
}

export function ProfileHome({
  identity,
  schoolActive,
  logout,
  error,
  onRetry,
}: {
  identity?: ReturnType<typeof useAccountIdentity>;
  schoolActive?: boolean;
  logout?: ReactNode;
  error?: unknown;
  onRetry?: () => void;
}) {
  const { t, locale } = useI18n();
  const wide = useMediaQuery('(min-width: 768px)');
  const { user, name, role, school, personalSpace, snapshot } = identity ?? {};
  const contextTitle = schoolActive
    ? (school?.organizationName ?? t('nav.school'))
    : (personalSpace?.displayName ?? t('profile.account'));
  const contextPending = !identity || (schoolActive && snapshot?.isPending);
  const contextError = schoolActive && !snapshot?.data ? snapshot?.error : undefined;
  const mobileGroup = useId();
  const services = useId();
  const identifier = user?.username ? '@' + user.username : undefined;
  const phone = user?.phoneNumber.replace(/^(?:\+98|0)(9\d{2})(\d{3})(\d{4})$/, '0$1 $2 $3');
  const contact = (
    <DataRow
      title={t('client.contacts')}
      ariaLabel={t('client.contacts')}
      description={t('profile.contactsHint')}
      href="/personal/contacts"
      icon={<ContactRound size={20} />}
    />
  );

  return (
    <ProfileFrame
      id="MK-47"
      title={t(wide ? 'profile.myAccountTitle' : 'nav.profile')}
      back="/personal"
      wide={wide}
    >
      <div className={s.profile} data-v6-profile data-client-profile>
        {!error && (contextPending || !identity) && (
          <span className={uiClass('sr-only')} role="status">
            {t('common.loading')}
          </span>
        )}
        {error != null && <ErrorState error={error} onRetry={onRetry} />}
        <div className={wide ? s.accountLead : s.identityCard} data-profile-lead>
          {wide ? (
            <h2>{t('sectionNav.accountInfo')}</h2>
          ) : user && name ? (
            <>
              <ProfileAvatar
                photo={user.profilePhoto}
                name={name}
                size={60}
                photoLoading={
                  <span
                    className={`${s.identitySkeletonAvatar} ${placeholder.shape}`}
                    aria-hidden="true"
                  />
                }
              />
              <div className={s.identityCopy}>
                <h2>
                  <bdi>{name}</bdi>
                </h2>
                {identifier && <bdi dir="ltr">{identifier}</bdi>}
              </div>
            </>
          ) : (
            error == null && (
              <>
                <span
                  className={`${s.identitySkeletonAvatar} ${placeholder.shape}`}
                  aria-hidden="true"
                />
                <span className={s.identityCopy} aria-hidden="true">
                  <span className={`${s.profileSkeletonName} ${placeholder.shape}`} />
                  <span className={`${s.profileSkeletonSub} ${placeholder.shape}`} />
                </span>
              </>
            )
          )}
          <Button asChild variant="outline" className={s.editLink}>
            <Link href={profile + '/edit'}>
              <SquarePen size={18} />
              {t(wide ? 'profile.edit' : 'common.edit')}
            </Link>
          </Button>
        </div>

        <div className={s.contextSection}>
          {wide && <h3 className={s.sectionTitle}>{t('profile.contextHeading')}</h3>}
          <Link
            href="/personal/workspaces"
            className={s.contextCard}
            aria-label={wide && !contextPending ? contextTitle : t('profile.schoolRoleAccess')}
            aria-describedby={mobileGroup + '-context'}
          >
            <span className={s.contextIcon}>
              <School size={24} />
            </span>
            <span className={s.contextCopy} id={mobileGroup + '-context'}>
              {contextPending && error == null ? (
                <span data-profile-context-skeleton aria-hidden="true">
                  <span className={`${s.profileSkeletonName} ${placeholder.shape}`} />
                  <span className={`${s.profileSkeletonSub} ${placeholder.shape}`} />
                </span>
              ) : (
                <>
                  <strong>
                    <bdi>{contextTitle}</bdi>
                  </strong>
                  <small>
                    {[role && label(role), t('profile.accessHint')].filter(Boolean).join(' · ')}
                  </small>
                </>
              )}
            </span>
            <span className={s.contextArrow}>
              <ChevronLeft size={18} />
            </span>
          </Link>
          {contextError != null && (
            <ErrorState error={contextError} onRetry={() => void snapshot?.refetch()} />
          )}
        </div>

        {wide ? (
          <>
            <section className={s.summary} aria-labelledby={mobileGroup}>
              <div className={s.summaryHeading}>
                <h3 className={s.sectionTitle} id={mobileGroup}>
                  {t('profile.accountDetails')}
                </h3>
                <Link href={profile + '/details'} className={s.detailsLink}>
                  {t('profile.seeAllDetails')}
                </Link>
              </div>
              <dl className={s.facts}>
                <div>
                  <dt>{t('sectionNav.displayName')}</dt>
                  <dd>
                    {name ? (
                      <bdi>{name}</bdi>
                    ) : (
                      error == null && (
                        <span
                          className={`${s.factSkeleton} ${placeholder.shape}`}
                          aria-hidden="true"
                        />
                      )
                    )}
                  </dd>
                </div>
                {(identifier || !identity) && (
                  <div>
                    <dt>{t('sectionNav.userId')}</dt>
                    <dd>
                      {identifier ? (
                        <bdi dir="ltr">{identifier}</bdi>
                      ) : (
                        error == null && (
                          <span
                            className={`${s.factSkeleton} ${placeholder.shape}`}
                            aria-hidden="true"
                          />
                        )
                      )}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{t('sectionNav.phoneNumber')}</dt>
                  <dd>
                    {phone ? (
                      <bdi dir="ltr">{locale === 'fa' ? persianDigits(phone) : phone}</bdi>
                    ) : (
                      error == null && (
                        <span
                          className={`${s.factSkeleton} ${placeholder.shape}`}
                          aria-hidden="true"
                        />
                      )
                    )}
                  </dd>
                </div>
              </dl>
            </section>
            <DataList className={s.desktopContact}>{contact}</DataList>
          </>
        ) : (
          <>
            <nav className={s.group} aria-labelledby={mobileGroup}>
              <h3 className={s.sectionTitle} id={mobileGroup}>
                {t('profile.accountCommunications')}
              </h3>
              <DataList className={s.profileList}>
                <DataRow
                  title={t('profile.accountDetails')}
                  ariaLabel={t('profile.accountDetails')}
                  description={t('profile.detailsHint')}
                  href={profile + '/details'}
                  icon={<UserRound size={20} />}
                />
                <DataRow
                  title={t('sectionNav.invites')}
                  ariaLabel={t('sectionNav.invites')}
                  description={t('profile.invitationsHint')}
                  href="/personal/invitations"
                  icon={<UserPlus size={20} />}
                />
                {contact}
              </DataList>
            </nav>
            <nav className={s.group} aria-labelledby={services}>
              <h3 className={s.sectionTitle} id={services}>
                {t('profile.accountServices')}
              </h3>
              <DataList className={s.profileList}>
                <DataRow
                  title={t('sectionNav.settings')}
                  ariaLabel={t('sectionNav.settings')}
                  description={t('profile.accountSettingsDescription')}
                  href="/personal/settings"
                  icon={<SlidersHorizontal size={20} />}
                />
                <DataRow
                  title={t('profile.billingTitle')}
                  ariaLabel={t('profile.billingTitle')}
                  description={t('profile.billingHint')}
                  href="/personal/subscription"
                  icon={<CreditCard size={20} />}
                />
                <DataRow
                  title={t('sectionNav.support')}
                  ariaLabel={t('sectionNav.support')}
                  description={t('profile.supportHomeHint')}
                  href="/personal/settings/support"
                  icon={<Headphones size={20} />}
                />
              </DataList>
            </nav>
          </>
        )}
        {logout ?? <LogoutRow disabled />}
      </div>
    </ProfileFrame>
  );
}

function LogoutRow({ ref, ...props }: React.ComponentPropsWithRef<'button'>) {
  const copy = useInterfaceCopy(logoutCopy);
  const { t } = useI18n();
  const hint = useId();
  return (
    <Button
      {...props}
      ref={ref}
      variant="ghost"
      className={s.logout}
      data-profile-logout
      aria-label={copy.account_logout}
      aria-describedby={hint}
    >
      <LogOut size={18} aria-hidden="true" />
      <span className={s.logoutCopy}>
        <strong>{copy.account_logout}</strong>
        <small id={hint}>{t('profile.logoutRowHint')}</small>
      </span>
    </Button>
  );
}

function ProfileLogout() {
  const copy = useInterfaceCopy(logoutCopy);
  const { t } = useI18n();
  const { logout } = usePersonal();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <ConfirmAction
      trigger={copy.account_logout}
      triggerControl={<LogoutRow ref={trigger} />}
      title={t('profile.logoutQuestion')}
      description={t('profile.logoutHint')}
      confirm={copy.account_logout}
      cancelLabel={t('profile.staySignedIn')}
      variant="confirmation-card"
      scenario="PRO-LOGOUT"
      contentClassName={s.logoutDialog}
      primaryFirst={false}
      destructive
      onCloseAutoFocus={(event) => {
        if (!trigger.current?.isConnected) return;
        event.preventDefault();
        trigger.current.focus({ preventScroll: true });
      }}
      onConfirm={async () => {
        await logout();
        return true;
      }}
    />
  );
}
