'use client';
import { useInterfaceCopy } from '@/content/i18n';
import * as text from '@/content/fa';
import { useState } from 'react';
import { SectionNavigation } from './section-navigation';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { PageLead } from '@/components/ui/page-lead';
import { Building2, ContactRound, Moon, SquarePen, Sun } from '@/components/ui/icons';
import Link from 'next/link';
import { ProductPage } from '@/components/layout/product-page';
import { DataList, DataRow } from '@/components/ui/data-list';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ErrorState, label } from '@/components/ui/states';
import { usePersonal, usePersonalApi } from '@/features/personal/provider';
import type { components } from '@/generated/api/schema';
import { summaryMatches, subscriptionLabels } from '@/features/personal/commerce-model';
import { useWorkspaceSnapshot } from '@/features/personal/workspace-snapshot';
import { SchoolContextPicker } from '@/features/personal/workspaces';
import { useThemePreference } from './theme';
import { visibleWorkspaces, canEnterWorkspace } from '@/features/personal/workspace-model';
import s from './profile.module.css';
import { useI18n } from '@/content/i18n';
import { persianDigits } from '@/lib/formatting';
import { LogOut } from '@/components/ui/icons';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForProfilePage = {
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
export function ProfilePage() {
  const text = useInterfaceCopy(interfaceCopyForProfilePage);

  const { session, logout } = usePersonal();
  const { t: copy, locale } = useI18n();
  const spaces = useWorkspaceSnapshot();
  const [chooser, setChooser] = useState(false),
    [access, setAccess] = useState(false);
  const wide = useMediaQuery('(min-width: 768px)');
  const { theme, changeTheme, error: themeError } = useThemePreference();
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  const user = session.user;
  const name =
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    text.text_8b4cb595cd35;
  const nationalPhone = user.phoneNumber.replace(/^(?:\+98|0)(9\d{2})(\d{3})(\d{4})$/, '0$1 $2 $3');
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
      <ProductPage
        id="MK-47"
        contentGap={16}
        title={wide ? copy('sectionNav.account') : t.profile}
        subtitle={t.personalIdentity}
        back="/personal"
        kind="list"
        deep={false}
        contentWidth={560}
        contentClassName={wide ? s.accountContent : s.mobileContent}
        headerClassName={s.profileHeader}
        headerTools={
          wide ? (
            <Button asChild size="icon" variant="ghost">
              <Link href="/personal/profile/edit" aria-label={copy('sectionNav.editProfile')}>
                <SquarePen size={20} />
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={copy('client.darkMode')}
              aria-pressed={dark}
              onClick={() => changeTheme(dark ? 'light' : 'dark')}
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </Button>
          )
        }
      >
        <div className={s.profile} data-v6-profile data-client-profile>
          {themeError && <p role="status">{themeError}</p>}
          {wide ? (
            <div className={s.accountDetails}>
              <PageLead
                title={copy('sectionNav.accountInfo')}
                description={copy('sectionNav.accountInfoHint')}
                variant="form"
              />
              <dl className={s.facts}>
                <div>
                  <dt>{copy('sectionNav.displayName')}</dt>
                  <dd>
                    <bdi>{name}</bdi>
                  </dd>
                </div>
                {user.username && (
                  <div>
                    <dt>{copy('sectionNav.userId')}</dt>
                    <dd>
                      <bdi dir="ltr">{'@' + user.username}</bdi>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{copy('sectionNav.phoneNumber')}</dt>
                  <dd>
                    <Link
                      href="/personal/profile/details"
                      aria-label={copy('sectionNav.openDetails')}
                    >
                      <bdi dir="ltr">
                        {locale === 'fa' ? persianDigits(nationalPhone) : nationalPhone}
                      </bdi>
                    </Link>
                  </dd>
                </div>
              </dl>
              <h3>{copy('sectionNav.contextTitle')}</h3>
              <DataList>
                <DataRow
                  title={school?.organizationName ?? t.personalIdentity}
                  description={
                    session.context.activeRole ? label(session.context.activeRole) : t.schoolContext
                  }
                  icon={<Building2 />}
                  ariaLabel={t.chooseSchool}
                  onClick={() => setChooser(true)}
                />
              </DataList>
            </div>
          ) : (
            <SectionNavigation
              area="account"
              mobileHome
              onWorkspace={() => setChooser(true)}
              onAccess={() => setAccess(true)}
            />
          )}
          <div className={s.additional}>
            <DataList variant="connected">
              <DataRow
                title={copy('client.contacts')}
                href="/personal/contacts"
                icon={<ContactRound />}
              />
              {!wide && (
                <DataRow
                  title={copy('sectionNav.accountInfo')}
                  href="/personal/profile/details"
                  icon={<Building2 />}
                />
              )}
            </DataList>
            {validSummary && (
              <Link className={s.plan} href="/personal/subscription">
                {copy('client.subscriptionPayments')} · {subscriptionLabels[current.state]}
              </Link>
            )}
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
      </ProductPage>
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
