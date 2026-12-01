'use client';
import { useInterfaceCopy } from '@/content/i18n';
import * as text from '@/content/fa';
import { useState } from 'react';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { NotificationLink } from '@/components/navigation/notification-link';
import Link from 'next/link';
import { V5Scene } from '@/components/v5/scene';
import { V4List, V4Row } from '@/components/v4/page';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';
import { usePersonal, usePersonalApi } from '@/features/personal/provider';
import type { components } from '@/generated/api/schema';
import { summaryMatches, subscriptionLabels } from '@/features/personal/commerce-model';
import { useWorkspaceSnapshot, SchoolContextPicker } from '@/features/personal/workspaces';
import { visibleWorkspaces, canEnterWorkspace } from '@/features/personal/workspace-model';
import { ProfileAvatar } from '@/features/personal/profile-photo';
import s from './connected-profile.module.css';
import { PageLead } from '@/components/ui/page-lead';
import { useI18n } from '@/content/i18n';
import { LogOut } from '@/components/ui/icons';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForReferenceProfile = {
  account_logout: defaultInterfaceCopy.account_logout,
  text_2ddbb4f12b8f: defaultInterfaceCopy.text_2ddbb4f12b8f,
  text_8b4cb595cd35: defaultInterfaceCopy.text_8b4cb595cd35,
  text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3,
  text_becb77371bdf: defaultInterfaceCopy.text_becb77371bdf,
  text_f40112f83ec9: defaultInterfaceCopy.text_f40112f83ec9,
  v101Ui: defaultInterfaceCopy.v101Ui,
  v5Product: defaultInterfaceCopy.v5Product,
};

const t = text.v6Ui;
export function ReferenceProfile({
  initialChooserOpen = false,
  initialAccessOpen = false,
}: {
  initialChooserOpen?: boolean;
  initialAccessOpen?: boolean;
}) {
  const text = useInterfaceCopy(interfaceCopyForReferenceProfile);

  const { session, logout } = usePersonal();
  const { t: copy } = useI18n();
  const spaces = useWorkspaceSnapshot();
  const [chooser, setChooser] = useState(initialChooserOpen),
    [access, setAccess] = useState(initialAccessOpen);
  const user = session.user;
  const name =
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    text.text_8b4cb595cd35;
  const subscription = usePersonalApi<components['schemas']['CommercialSummaryDto']>(
    '/api/v1/commerce/personal/subscription',
  );
  const current = subscription.data;
  const validSummary = !!current && summaryMatches(current, 'Individual', user.id);
  const school = spaces.data
    ? visibleWorkspaces(spaces.data).find(
        (row) =>
          row.workspaceType === 'Organization' &&
          row.organizationId === session.context.organizationId &&
          row.membershipId === session.context.membershipId &&
          row.role === session.context.activeRole &&
          canEnterWorkspace(row),
      )
    : undefined;
  return (
    <>
      <V5Scene
        id="MK-47"
        contentGap={16}
        title={t.profile}
        subtitle={t.personalIdentity}
        back="/personal"
        kind="list"
        deep={false}
        headerClassName={s.profileHeader}
        headerTools={<NotificationLink />}
      >
        <PageLead title={copy('profile.heroTitle')} description={copy('profile.heroHint')} />
        <div className={s.profile} data-v6-profile>
          <div className={s.identityColumn}>
            <Link
              className={s.summary}
              data-profile-summary
              href="/personal/profile/edit"
              aria-label={copy('profile.edit')}
            >
              <ProfileAvatar photo={user.profilePhoto} name={name} className={s.avatar} />
              <div>
                <h2>{name}</h2>
                <p>{user.bio || t.profileHint}</p>
              </div>
              <span className={s.edit}>{copy('profile.edit')}</span>
            </Link>
            <div className={s.schoolCard}>
              {spaces.isPending ? (
                <LoadingSkeleton />
              ) : spaces.isError ? (
                <ErrorState error={spaces.error} onRetry={() => void spaces.refetch()} />
              ) : (
                <V4List variant="separated">
                  <V4Row
                    title={t.schoolContext}
                    description={
                      school
                        ? school.organizationName + ' · ' + label(school.role ?? '')
                        : t.noSchool
                    }
                    ariaLabel={t.chooseSchool}
                    icon={<FigmaIcon name="school-context" size={24} />}
                    iconVariant="bare"
                    onClick={() => setChooser(true)}
                  />
                </V4List>
              )}
            </div>
          </div>
          <div className={s.mainColumn}>
            <section className={s.card + ' ' + s.detailsCard} aria-label={t.myDetails}>
              <h3>{t.myDetails}</h3>
              <V4List variant="separated">
                <V4Row
                  title={t.phone}
                  description={
                    <bdi dir="ltr">{user.phoneNumber.replace(/^0(?=9[0-9]{9}$)/, '+98')}</bdi>
                  }
                  icon={<FigmaIcon name="profile-phone" size={24} />}
                  iconVariant="bare"
                  href="/personal/profile/details"
                />
                <V4Row
                  title={t.username}
                  description={
                    <bdi dir="ltr">
                      {user.username ? '@' + user.username : text.text_becb77371bdf}
                    </bdi>
                  }
                  icon={<FigmaIcon name="profile-circle-user-round" size={24} />}
                  iconVariant="bare"
                  href="/personal/profile/details"
                />
              </V4List>
            </section>
            <div className={s.actions}>
              <V4List variant="separated">
                <V4Row
                  title={t.myAccess}
                  description={t.accessHint}
                  icon={<FigmaIcon name="profile-shield" size={24} />}
                  iconVariant="bare"
                  onClick={() => setAccess(true)}
                />
                <V4Row
                  title={t.planServices}
                  description={validSummary ? subscriptionLabels[current.state] : t.plansHint}
                  icon={<FigmaIcon name="credit-card" size={24} />}
                  iconVariant="bare"
                  href="/personal/subscription"
                />
                <V4Row
                  title={copy('profile.settings')}
                  description={copy('profile.settingsHint')}
                  icon={<FigmaIcon name="profile-settings" size={24} />}
                  iconVariant="bare"
                  href="/personal/settings"
                />
                <V4Row
                  title={text.text_9f2a436a61f3}
                  description={text.v101Ui.notificationCenterHint}
                  icon={<FigmaIcon name="bell" size={22} />}
                  iconVariant="bare"
                  href="/personal/notifications"
                />
              </V4List>
            </div>
            {subscription.isError && (
              <ErrorState error={subscription.error} onRetry={() => void subscription.refetch()} />
            )}
            <ConfirmAction
              trigger={text.account_logout}
              triggerControl={
                <Button variant="destructive" className={s.logout} data-profile-logout>
                  <LogOut size={18} />
                  {text.account_logout}
                </Button>
              }
              title={text.text_2ddbb4f12b8f}
              description={text.text_f40112f83ec9}
              confirm={text.account_logout}
              destructive
              onConfirm={async () => {
                await logout();
                return true;
              }}
            />
          </div>
        </div>
      </V5Scene>
      <Dialog open={chooser} onOpenChange={setChooser}>
        <DialogContent title={t.schoolPicker}>
          <SchoolContextPicker onSelected={() => setChooser(false)} />
        </DialogContent>
      </Dialog>
      <Dialog open={access} onOpenChange={setAccess}>
        <DialogContent title={t.myAccess}>
          <SchoolContextPicker readOnly />
          <Button asChild variant="outline">
            <Link href="/personal/profile/details">{text.v5Product.account}</Link>
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
