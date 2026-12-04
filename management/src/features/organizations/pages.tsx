'use client';
import { useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Info } from '@/components/ui/icons';
import { useListReturn } from '@/components/layout/return-to-list';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { ListView, type ListColumn } from '@/components/ui/list-view';
import { CommandDialog } from '@/components/ui/command-dialog';
import { Panel, DataView, IdCopy } from '@/components/ui/data-view';
import { SectionTabs } from '@/components/ui/section-tabs';
import { ErrorState, LoadingSkeleton, StatusBadge, UpdatedAt } from '@/components/ui/states';
import { useApi } from '@/lib/api/hooks';
import { useAccess } from '@/features/access-context/provider';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { number } from '@/lib/formatting';
import { ProvisionOrganization } from './provisioning';
import { subscriptionReady } from './provisioning-state';
import { CheckCircle2, Circle } from '@/components/ui/icons';
import Link from '@/components/ui/app-link';
import { CommercialSummary } from '@/features/commerce/commercial-contracts';
import { ActionConfirmation } from '@/components/ui/action-confirmation';
import { currentRelease } from '@/lib/current-release';
import { adminListEndpoints } from '@/lib/admin-screens';
export const organizationColumns: ListColumn[] = [
  { key: 'name', title: 'سازمان', link: (r) => '/admin/organizations/' + r.id },
  { key: 'status', title: 'وضعیت' },
  { key: 'activeMemberCount', title: 'اعضای فعال' },
  { key: 'activeClassCount', title: 'کلاس فعال' },
  { key: 'activeManagerCount', title: 'مدیر فعال' },
  { key: 'subscription.planName', title: 'پلن اشتراک' },
  { key: 'subscription.status', title: 'وضعیت اشتراک' },
  { key: 'subscription.endsAtUtc', title: 'پایان اشتراک' },
  { key: 'createdAtUtc', title: 'تاریخ ایجاد' },
];
export function OrganizationsPage() {
  const { can } = useAccess();
  return (
    <>
      <PageHeader title="سازمان‌ها" description="مدیریت سازمان‌ها، اعضا و وضعیت فعالیت آن‌ها" />
      <ListView
        endpoint="/api/admin/v1/organizations"
        columns={organizationColumns}
        statusEnum="OrganizationStatus"
        title="فهرست سازمان‌ها"
        primaryActionLabel="پروندهٔ آموزشگاه"
        headingAction={
          adminListEndpoints['/admin/personal-classes'].some((endpoint) => can(endpoint)) && (
            <Link className="text-link" href="/admin/personal-classes">
              کلاس‌های مستقل
            </Link>
          )
        }
      />
      <details className="operational-details staff-module-tools">
        <summary>راه‌اندازی و مدیریت سازمان</summary>
        <ProvisionOrganization />
      </details>
    </>
  );
}
export function OrganizationDetail({ id }: { id: string }) {
  const endpoint = '/api/admin/v1/organizations/' + id;
  const { can } = useAccess();
  const q = useApi<components['schemas']['PlatformOrganizationDetail']>(endpoint);
  const cache = useQueryClient();
  async function reloadOrganization() {
    await q.refetch({ throwOnError: true });
    await cache.refetchQueries(
      {
        predicate: (query) =>
          typeof query.queryKey[2] === 'string' &&
          query.queryKey[2].split('?')[0] === endpoint + '/memberships',
      },
      { throwOnError: true },
    );
    return {};
  }
  const search = useSearchParams();
  const tab = search.get('tab') ?? 'workspace';
  const overviewQuery = new URLSearchParams(search);
  overviewQuery.set('tab', 'overview');
  const back = useListReturn('/admin/organizations');
  if (!can(endpoint)) return <ErrorState error={new ApiError(403)} />;
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const org = q.data;
  return (
    <>
      <PageHeader
        title={tab === 'workspace' ? 'پروندهٔ ' + org.name : org.name}
        description="پرونده سازمان، اعضا و اطلاعات آموزشی"
        parent={{ href: '/admin/organizations', label: 'سازمان‌ها' }}
        action={
          tab !== 'workspace' ? (
            <>
              <StatusBadge value={org.status} />
              {org.status === 'Active' ? (
                <SuspendOrganization id={id} name={org.name} />
              ) : org.status === 'Suspended' ? (
                <CommandDialog
                  title="فعال‌سازی دوباره"
                  path={endpoint + '/reactivate'}
                  onReload={reloadOrganization}
                  preview={
                    <ActionConfirmation
                      target={org.name}
                      targetId={org.id}
                      consequence="تعلیق سازمان هدف برای فعال‌سازی دوباره تغییر می‌کند. وضعیت نهایی، اشتراک و عضویت مدیر را از پاسخ تازه سرور بررسی کنید."
                    />
                  }
                />
              ) : null}
            </>
          ) : undefined
        }
      />
      {tab === 'workspace' ? (
        <>
          <div className="staff-organization-links">
            {[
              {
                title: 'اطلاعات و راه‌اندازی',
                description: 'مشخصات، اعضا، کلاس‌ها و وضعیت آماده‌سازی',
                avatar: 'د',
                href: '/admin/organizations/' + id + '?' + overviewQuery,
                allowed: true,
              },
              {
                title: 'فضاهای رسمی',
                description: 'فرادادهٔ گروه‌ها و کانال‌های مجاز سازمان',
                avatar: 'ف',
                href: '/admin/messaging?organizationId=' + id,
                allowed: can('/api/admin/v1/messaging/conversations'),
              },
              {
                title: 'حسابرسی',
                description: 'تغییرات ثبت‌شده برای شناسهٔ همین سازمان',
                avatar: 'ح',
                href: '/admin/audit?targetId=' + id,
                allowed: can('/api/admin/v1/audit-logs'),
              },
            ]
              .filter((item) => item.allowed)
              .map((item) => (
                <Link className="staff-dashboard-row" key={item.title} href={item.href}>
                  <span className="staff-row-avatar" aria-hidden="true">
                    {item.avatar}
                  </span>
                  <span className="staff-row-copy">
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>
                </Link>
              ))}
          </div>
          <div className="staff-primary-action">
            <Button asChild>
              <Link href={back}>بازگشت به فهرست</Link>
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="mb-5">
            <IdCopy value={org.id} />
          </div>
          <div className="staff-summary-list">
            {[
              ['اعضای فعال', org.activeMemberCount],
              ['کلاس فعال', org.classes.activeCount],
              ['ظرفیت کل کلاس‌ها', org.classes.totalCapacity],
              ['مدیران سازمان', org.managers.length],
            ].map(([title, value]) => (
              <div className="staff-summary-item" key={title}>
                <div className="staff-summary-label">{title}</div>
                <div className="staff-summary-value">{number(Number(value))}</div>
              </div>
            ))}
          </div>
          <SectionTabs
            defaultTab="overview"
            tabs={[
              { key: 'workspace', label: 'پروندهٔ عملیاتی' },
              { key: 'overview', label: 'اطلاعات سازمان' },
              ...(can(endpoint + '/memberships')
                ? [{ key: 'members', label: 'اعضا و عضویت‌ها' }]
                : []),
              ...(can('/api/admin/v1/education/classes')
                ? [{ key: 'classes', label: 'کلاس‌ها' }]
                : []),
              ...(can(`/api/admin/v1/commerce/organizations/${id}/subscription`)
                ? [{ key: 'commercial', label: 'قرارداد و سهمیه‌ها' }]
                : []),
            ]}
          />
          {tab === 'commercial' && (
            <CommercialSummary kind="organization" id={id} name={org.name} />
          )}
          {tab === 'overview' && (
            <>
              <OrganizationReadiness org={org} />
              <div className="detail-grid">
                <Panel title="مشخصات سازمان">
                  <DataView
                    value={org}
                    fields={['name', 'status', 'createdAtUtc', 'activeRoles', 'version']}
                  />
                </Panel>
                <Panel title="اشتراک">
                  <DataView value={org.subscription} />
                  <div className="mt-5">
                    <CommandDialog
                      title="تغییر مجاز اشتراک"
                      path={`/api/admin/v1/commerce/organizations/${id}/subscription-override`}
                      resultView
                      onReload={reloadOrganization}
                      preview={
                        <ActionConfirmation
                          target={org.name}
                          targetId={org.id}
                          consequence="اشتراک همین سازمان طبق پلن، زمان‌ها و دلیل انتخاب‌شده تغییر می‌کند. این اقدام، پرداخت ثبت‌شده یا عضویت آموزشی ایجاد نمی‌کند."
                          caution
                        />
                      }
                    />
                  </div>
                </Panel>
                <Panel title="مدیران سازمان">
                  <DataView value={{ managers: org.managers }} />
                </Panel>
                <Panel
                  title="خلاصه آخرین فعالیت‌ها"
                  description="این اطلاعات، تاریخچه کامل سازمان نیست."
                >
                  <DataView value={org.activity} />
                </Panel>
              </div>
              <UpdatedAt at={q.dataUpdatedAt} />
            </>
          )}
          {tab === 'members' && (
            <>
              <div className="page-actions mb-4">
                <CommandDialog
                  title="دعوت عضو"
                  path={endpoint + '/invitations'}
                  defaults={{ expiresAtUtc: new Date(Date.now() + 7 * 86400000).toISOString() }}
                  resultView
                  preview={
                    <ActionConfirmation
                      target={org.name}
                      targetId={org.id}
                      consequence="دعوت با نقش مدرسه انتخاب‌شده برای حساب مقصد در این سازمان ثبت می‌شود. پذیرش دعوت با خود حساب مقصد است."
                    />
                  }
                />
              </div>
              <ListView
                endpoint={endpoint + '/memberships'}
                columns={[
                  { key: 'displayName', title: 'عضو', link: (r) => '/admin/users/' + r.userId },
                  { key: 'status', title: 'وضعیت' },
                  { key: 'activeRoles', title: 'نقش‌ها' },
                  { key: 'createdAtUtc', title: 'تاریخ عضویت' },
                ]}
                title="عضویت‌های سازمان"
                actions={(row) => (
                  <>
                    <CommandDialog
                      title="تغییر نقش"
                      path={`${endpoint}/memberships/${row.membershipId}/role`}
                      method="PUT"
                      onReload={reloadOrganization}
                      defaults={{
                        fromRole: Array.isArray(row.activeRoles) ? row.activeRoles[0] : undefined,
                      }}
                      preview={
                        <ActionConfirmation
                          target={`${String(row.displayName)} · ${org.name}`}
                          targetId={String(row.membershipId)}
                          consequence="نقش مدرسه در همین دوره عضویت تغییر می‌کند. نقش فعلی و نقش جدید را پیش از ثبت بررسی کنید."
                        />
                      }
                    />
                    <CommandDialog
                      title="پایان عضویت"
                      path={`${endpoint}/memberships/${row.membershipId}`}
                      method="DELETE"
                      onReload={reloadOrganization}
                      danger
                      preview={
                        <ActionConfirmation
                          target={`${String(row.displayName)} · ${org.name}`}
                          targetId={String(row.membershipId)}
                          consequence="همین دوره عضویت پایان می‌یابد و دسترسی‌های وابسته به آن طبق سیاست سرور قطع می‌شوند."
                          caution
                        />
                      }
                    />
                  </>
                )}
              />
            </>
          )}
          {tab === 'classes' && (
            <ListView
              endpoint="/api/admin/v1/education/classes"
              fixed={{ organizationId: id }}
              columns={[
                { key: 'title', title: 'کلاس', link: (r) => '/admin/education/' + r.classId },
                { key: 'courseTitle', title: 'درس' },
                { key: 'academicPeriodTitle', title: 'دوره' },
                { key: 'status', title: 'وضعیت' },
                { key: 'activeTeacherCount', title: 'معلم فعال' },
                { key: 'activeLearnerCount', title: 'فراگیر فعال' },
              ]}
              statusEnum="ClassStatus"
              title="کلاس‌های همین سازمان"
            />
          )}
        </>
      )}
    </>
  );
}
function OrganizationReadiness({
  org,
}: {
  org: components['schemas']['PlatformOrganizationDetail'];
}) {
  const path = `/api/admin/v1/organizations/${org.id}/memberships`;
  const { can } = useAccess();
  const q = useApi<components['schemas']['PlatformMembershipPage']>(path + '?page=1&pageSize=30');
  const manager = q.data?.items.some(
    (m) => m.status === 'Active' && m.activeRoles.includes('Manager'),
  );
  const partial = !!q.data && q.data.totalCount > q.data.items.length;
  const checks = [
    {
      title: 'فعال بودن سازمان',
      done: org.status === 'Active',
      detail: org.status === 'Active' ? 'سازمان فعال است.' : 'سازمان در وضعیت فعال نیست.',
    },
    {
      title: 'عضویت فعال مدیر',
      done: manager === true,
      detail: !can(path)
        ? 'مجوز بررسی عضویت‌ها وجود ندارد.'
        : q.isPending
          ? 'در حال بررسی عضویت‌ها…'
          : q.isError
            ? 'دریافت عضویت‌ها ناموفق بود؛ دوباره بررسی کنید.'
            : manager
              ? 'عضویت فعال با نقش مدیر تأیید شد.'
              : partial
                ? 'در صفحه اول مدیر فعال دیده نشد؛ فهرست اعضا را بررسی کنید.'
                : 'عضویت فعال مدیر مشاهده نشد؛ وضعیت دعوت را با مدیر پیگیری کنید.',
    },
    ...(currentRelease.subscriptionEnforcementEnabled
      ? [
          {
            title: 'اعتبار اشتراک',
            done: subscriptionReady(org.subscription),
            detail: !org.subscription
              ? 'اشتراکی تخصیص نیافته است.'
              : subscriptionReady(org.subscription)
                ? `${org.subscription.planName}؛ فعال و در بازه اعتبار`
                : 'اشتراک فعال در بازه اعتبار تأیید نشد؛ وضعیت و تاریخ‌ها را بررسی کنید.',
          },
        ]
      : []),
  ];
  return (
    <Panel
      title="چک‌لیست راه‌اندازی سازمان"
      description="این بررسی، وضعیت پایه سازمان را نشان می‌دهد؛ آماده‌بودن محتوای آموزشی جداگانه بررسی می‌شود."
    >
      {!currentRelease.subscriptionEnforcementEnabled && (
        <p className="notice">
          اشتراک و سهمیه در این انتشار شرط آماده‌بودن قابلیت‌های عادی نیستند. اطلاعات اشتراک همچنان
          به عنوان سابقه تجاری نمایش داده می‌شود؛ عضویت مدیر و مجوزهای دسترسی مستقل‌اند.
        </p>
      )}
      <ul className="readiness-list readiness-grid">
        {checks.map((c) => (
          <li key={c.title}>
            {c.done ? (
              <CheckCircle2 className="text-success" size={22} />
            ) : (
              <Circle className="text-muted" size={22} />
            )}
            <div>
              <strong>{c.title}</strong>
              <p>{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="readiness-actions">
        <p className="field-help">
          این بررسی، آماده‌بودن گروه و کانال رسمی را تأیید نمی‌کند. در صورت دسترس‌نبودن آن‌ها، موضوع
          را با پشتیبانی پیگیری کنید؛ سازمان را دوباره نسازید.
        </p>
        {can(path) && (
          <Link className="text-primary" href={`/admin/organizations/${org.id}?tab=members`}>
            بررسی اعضا و دعوت مدیر ←
          </Link>
        )}
        {q.isError && (
          <button className="button button-ghost button-sm" onClick={() => void q.refetch()}>
            بررسی دوباره عضویت‌ها
          </button>
        )}
      </div>
    </Panel>
  );
}
function SuspendOrganization({ id, name }: { id: string; name?: string }) {
  const { can } = useAccess();
  const endpoint = `/api/admin/v1/organizations/${id}/suspension-impact`;
  const q = useApi<components['schemas']['PlatformOrganizationImpactPreview']>(
    endpoint,
    can(`/api/admin/v1/organizations/${id}/suspend`, 'POST'),
  );
  return (
    <CommandDialog
      title="تعلیق سازمان"
      path={`/api/admin/v1/organizations/${id}/suspend`}
      danger
      disabled={!q.data || q.isError}
      description="ابتدا اثر تعلیق را بررسی کنید. دلیل این اقدام ثبت می‌شود."
      preview={
        <ActionConfirmation
          target={name || 'سازمان انتخاب‌شده'}
          targetId={id}
          consequence="سازمان هدف تعلیق می‌شود. اثر گزارش‌شده بر اعضا، کلاس‌ها و اشتراک را پیش از ثبت دلیل بررسی کنید."
          caution
        >
          <div>
            <AlertTriangle size={19} />
            <div>
              <h3>اثر تعلیق سازمان</h3>
              {q.data && <DataView value={q.data} hide={['organizationId']} />}
            </div>
          </div>
        </ActionConfirmation>
      }
    />
  );
}
