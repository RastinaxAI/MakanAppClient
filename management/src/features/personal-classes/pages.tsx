'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from '@/components/ui/app-link';
import { PageHeader } from '@/components/layout/page-header';
import { Panel, DataView, IdCopy } from '@/components/ui/data-view';
import { ListView } from '@/components/ui/list-view';
import { SectionTabs } from '@/components/ui/section-tabs';
import { LoadingSkeleton, ErrorState, StatusBadge, label } from '@/components/ui/states';
import { Button } from '@/components/ui/button';
import { useApi } from '@/lib/api/hooks';
import { useAccess } from '@/features/access-context/provider';
import { ApiError } from '@/lib/api/errors';
import { request } from '@/lib/api/client';
import { validator } from '@/lib/api/contract';
import type { components } from '@/generated/api/schema';
import { PersonalClassAction } from './review';
import { SubmittedRevisionDetails } from './submitted-revision';
import { EntityPicker } from '@/components/ui/entity-picker';
import {
  loadLatestRecordedSubmission,
  recordedSubmission,
  reviewDecisions,
  type RequestHistory,
} from '@/lib/personal-class-policy';

const requests = '/api/admin/v1/personal-class-requests';
const uuid = validator({ type: 'string', format: 'uuid' });
type RequestDetail = components['schemas']['PersonalClassRequestDto'];
type Grant = components['schemas']['PersonalClassAcademicPermissionDto'];
export function PersonalClassesPage() {
  const { can } = useAccess();
  const router = useRouter();
  const [id, setId] = useState('');
  return (
    <>
      <PageHeader
        title="کلاس‌های شخصی"
        description="بررسی تشکیل کلاس، روند آماده‌سازی، اعضا و سوابق"
      />
      <p className="notice">
        تکلیف و آزمون کلاس شخصی در این انتشار غیرفعال‌اند. بررسی تشکیل کلاس و مدیریت مجوزهای سایر
        بخش‌ها مستقل است.
      </p>
      <p className="field-help">
        اشتراک، سهمیه و اطلاعات سنی در این انتشار شرط استفاده از قابلیت‌های عادی نیستند. بررسی تشکیل
        کلاس، مجوزها و ایمنی مستقل باقی می‌مانند.
      </p>
      <Panel title="رفتن به پرونده کلاس">
        <form
          className="filter-bar"
          onSubmit={(e) => {
            e.preventDefault();
            if (uuid.safeParse(id.trim()).success)
              router.push('/admin/personal-classes/' + id.trim());
          }}
        >
          <label>
            شناسه کلاس
            <input
              dir="ltr"
              value={id}
              onChange={(e) => setId(e.target.value)}
              autoComplete="off"
            />
          </label>
          <Button type="submit" disabled={!uuid.safeParse(id.trim()).success}>
            مشاهده مجوزها و سوابق
          </Button>
        </form>
        <p className="field-help">
          از درخواست تأییدشده نیز می‌توانید مستقیماً پرونده کلاس را باز کنید.
        </p>
      </Panel>
      {can(requests) && (
        <ListView
          endpoint={requests}
          title="درخواست‌های تشکیل کلاس"
          statusEnum="PersonalClassRequestStatus"
          columns={[
            {
              key: 'details.title',
              title: 'عنوان کلاس',
              sub: 'details.purpose',
              link: (r) => '/admin/personal-class-requests/' + r.id,
            },
            { key: 'status', title: 'وضعیت بررسی' },
            { key: 'details.suggestedCapacity', title: 'ظرفیت پیشنهادی' },
            { key: 'createdAtUtc', title: 'ثبت درخواست' },
            { key: 'submittedAtUtc', title: 'ارسال برای بررسی' },
            { key: 'requesterUserId', title: 'شناسه درخواست‌کننده' },
          ]}
        />
      )}
    </>
  );
}
export function PersonalClassRequestDetail({ id }: { id: string }) {
  const path = requests + '/' + id;
  const { can, guard, session } = useAccess();
  const q = useApi<RequestDetail>(path);
  const canReadHistory = can(path + '/history');
  const history = useQuery({
    queryKey: [
      session.user.id,
      session.revision,
      path + '/history',
      q.data?.latestSubmittedRevisionNumber,
    ],
    queryFn: async ({ signal }) =>
      q.data
        ? ((await loadLatestRecordedSubmission(q.data, (route) =>
            request<RequestHistory>('/api/backend' + route, { signal }, guard),
          )) ?? null)
        : null,
    enabled: canReadHistory && q.data?.latestSubmittedRevisionNumber != null,
  });
  const tab = useSearchParams().get('tab') ?? 'overview';
  const [decision, setDecision] = useState('NeedsChanges'),
    [reason, setReason] = useState(''),
    [manager, setManager] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const approvalSummary = useRef<HTMLDivElement>(null);
  const [focusResult, setFocusResult] = useState(false);
  useEffect(() => {
    if (!focusResult) return;
    const frame = requestAnimationFrame(() => {
      approvalSummary.current?.focus({ preventScroll: true });
      setFocusResult(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusResult]);
  if (!can(path)) return <ErrorState error={new ApiError(403)} />;
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const data = q.data;
  const submission = history.data ?? undefined;
  const reviewing =
    can(path + '/review', 'POST') &&
    ['Submitted', 'UnderReview', 'NeedsChanges'].includes(data.status);
  return (
    <>
      <PageHeader
        title="بررسی درخواست کلاس مستقل"
        description={submission?.details.title ?? data.details.title}
        parent={{ href: '/admin/personal-classes', label: 'کلاس‌های شخصی' }}
      />
      <div className="staff-case-form">
        <div className="staff-case-field">
          <label htmlFor="class-review-status">وضعیت</label>
          <input id="class-review-status" readOnly value={label(data.status)} />
        </div>
        <div className="staff-case-field">
          <label htmlFor="class-review-manager">مدیر نهایی</label>
          {reviewing && can('/api/admin/v1/users') ? (
            <EntityPicker
              id="class-review-manager"
              kind="user"
              title="مدیر نهایی"
              value={manager}
              onChange={(choice) => setManager(choice?.value ?? null)}
              nullable
            />
          ) : (
            <input
              id="class-review-manager"
              dir="ltr"
              value={reviewing ? (manager ?? '') : (data.finalManagerUserId ?? '')}
              readOnly={!reviewing}
              placeholder={reviewing ? 'شناسهٔ مدیر نهایی (اختیاری)' : 'مدیر نهایی گزارش نشده است'}
              onChange={(e) => setManager(e.target.value || null)}
            />
          )}
        </div>
        <div className="staff-case-field">
          <label htmlFor="class-review-decision">تصمیم</label>
          <select
            id="class-review-decision"
            disabled={!reviewing}
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
          >
            {reviewDecisions.map((value) => (
              <option key={value} value={value}>
                {label(value)}
              </option>
            ))}
          </select>
        </div>
        <div className="staff-case-field">
          <label htmlFor="class-review-reason">توضیح</label>
          <textarea
            id="class-review-reason"
            rows={1}
            maxLength={500}
            disabled={!reviewing}
            placeholder="دلیل تصمیم را بنویسید"
            value={reviewing ? reason : (data.decisionReason ?? '')}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
      </div>
      {reviewing &&
        data.latestSubmittedRevisionNumber != null &&
        !submission &&
        (history.isError ? (
          <ErrorState error={history.error} onRetry={() => void history.refetch()} />
        ) : (
          <div className="notice" role="status">
            {history.isFetching
              ? 'در حال دریافت نسخهٔ ارسالی برای بررسی…'
              : 'نسخهٔ ارسالی این درخواست در دسترس نیست. پس از دریافت نسخه می‌توانید تصمیم ثبت کنید.'}
            {canReadHistory && !history.isFetching && (
              <Button variant="outline" size="sm" onClick={() => void history.refetch()}>
                دریافت دوباره
              </Button>
            )}
          </div>
        ))}
      {data.status === 'Approved' && (
        <div ref={approvalSummary} tabIndex={-1} className="staff-case-summary" role="status">
          <p>
            درخواست تأیید شده است. وضعیت آماده‌سازی کلاس:{' '}
            <StatusBadge value={data.progress?.classState ?? 'Unknown'} />
          </p>
          {data.createdClassId && (
            <Link className="text-link" href={'/admin/personal-classes/' + data.createdClassId}>
              پرونده کلاس و مجوزهای آموزشی
            </Link>
          )}
        </div>
      )}
      <details
        className="operational-details"
        open={expanded || tab === 'history'}
        onToggle={(e) => setExpanded(e.currentTarget.open)}
      >
        <summary>جزئیات درخواست و سوابق تصمیم‌ها</summary>
        <IdCopy value={id} />
        {can('/api/admin/v1/audit-logs') && (
          <p>
            <Link className="text-link" href={'/admin/audit?targetId=' + id}>
              رخدادهای حسابرسی همین پرونده
            </Link>
          </p>
        )}
        <SectionTabs
          defaultTab="overview"
          tabs={[
            { key: 'overview', label: 'درخواست و پیشرفت' },
            ...(canReadHistory ? [{ key: 'history', label: 'سوابق تصمیم‌ها' }] : []),
          ]}
        />
        {tab === 'history' ? (
          <ListView
            endpoint={path + '/history'}
            title="سوابق تصمیم‌ها"
            columns={[
              { key: 'action', title: 'تصمیم' },
              { key: 'reason', title: 'دلیل' },
              {
                key: 'revision',
                title: 'نسخهٔ ارسالی مرتبط',
                render: (row) => {
                  const revision = recordedSubmission(
                    id,
                    row as components['schemas']['PersonalClassDecisionDto'],
                  );
                  return revision ? (
                    <SubmittedRevisionDetails revision={revision} />
                  ) : (
                    'نسخهٔ ارسالی این رویداد در دسترس نیست.'
                  );
                },
              },
              { key: 'occurredAtUtc', title: 'زمان' },
              { key: 'actorUserId', title: 'عامل' },
            ]}
          />
        ) : (
          <>
            <Panel title={submission ? 'نسخهٔ ارسالی درخواست' : 'جزئیات جاری درخواست'}>
              {submission ? (
                <SubmittedRevisionDetails revision={submission} />
              ) : (
                <DataView value={data.details} />
              )}
            </Panel>
            <Panel title="بررسی و تصمیم">
              <DataView
                value={data}
                fields={[
                  'status',
                  'createdAtUtc',
                  'submittedAtUtc',
                  'decidedAtUtc',
                  'decisionReason',
                  'requesterUserId',
                  'finalManagerUserId',
                ]}
              />
            </Panel>
            <Panel title="پیشرفت آماده‌سازی">
              <DataView value={data.progress} />
            </Panel>
            <p className="notice">
              مدیر و معلم پیشنهادی، به‌تنهایی پذیرش یا اختیار آموزشی ایجاد نمی‌کنند.
            </p>
          </>
        )}
      </details>
      {reviewing ? (
        <div className="staff-primary-action">
          <PersonalClassAction
            request={data}
            submission={submission}
            triggerLabel="بازبینی تصمیم"
            onSuccess={() => {
              setReason('');
              setFocusResult(true);
            }}
            draft={{ decision, reason, manager: decision === 'Approved' ? manager : null }}
          />
        </div>
      ) : (
        <p className="field-help">ثبت تصمیم در وضعیت فعلی یا با اختیار این حساب مجاز نیست.</p>
      )}
    </>
  );
}
export function PersonalClassDetail({ id }: { id: string }) {
  const path = '/api/admin/v1/personal-classes/' + id;
  const { can } = useAccess();
  const permissions = can(path + '/academic-permissions');
  const history = can(path + '/history');
  const memberships = can(path + '/memberships');
  const tab = useSearchParams().get('tab') ?? (permissions ? 'permissions' : 'history');
  if (!permissions && !history) return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <PageHeader
        title="پرونده کلاس شخصی"
        description="مجوزهای متصل به دوره عضویت و سوابق مدیریتی مجاز"
        parent={{ href: '/admin/personal-classes', label: 'کلاس‌های شخصی' }}
      />
      <IdCopy value={id} />
      <p className="notice">
        تکلیف و آزمون کلاس شخصی در این انتشار غیرفعال‌اند. سوابق مجوزهای آموزشی فقط برای مشاهده
        نگه‌داری می‌شوند و مجوز جدیدی ثبت نمی‌شود.
      </p>
      <SectionTabs
        defaultTab={permissions ? 'permissions' : 'history'}
        tabs={[
          ...(permissions ? [{ key: 'permissions', label: 'مجوزهای آموزشی' }] : []),
          ...(memberships ? [{ key: 'members', label: 'اعضای کلاس' }] : []),
          ...(history ? [{ key: 'history', label: 'سوابق کلاس' }] : []),
        ]}
      />
      {tab === 'members' && memberships && (
        <ListView
          endpoint={path + '/memberships'}
          title="اعضای کلاس شخصی"
          columns={[
            { key: 'displayName', title: 'عضو', sub: 'username' },
            { key: 'localRoles', title: 'نقش در کلاس' },
            { key: 'status', title: 'وضعیت عضویت' },
            { key: 'canReceivePlatformAcademicGrant', title: 'امکان دریافت مجوز پایه' },
            { key: 'joinedAtUtc', title: 'شروع عضویت' },
            { key: 'endedAtUtc', title: 'پایان عضویت' },
          ]}
        />
      )}
      {tab === 'permissions' && permissions && (
        <>
          <p className="notice">
            مجوز پایه فقط به مدیر فعال تعلق می‌گیرد؛ معلم اختیار خود را از مدیر دریافت می‌کند. نقش
            مدیر به‌تنهایی مجوز آموزشی نیست. مجوز به همین دوره عضویت تعلق دارد؛ لغو مجوز مبنا یا
            پایان عضویت، تفویض وابسته را بی‌اثر می‌کند.
          </p>
          {can(path + '/academic-permissions/00000000-0000-0000-0000-000000000001', 'PUT') && (
            <Panel title="ثبت مجوز برای عضویت">
              <PersonalClassAction classId={id} />
            </Panel>
          )}
          <ListView
            endpoint={path + '/academic-permissions'}
            title="تاریخچه مجوزها"
            columns={[
              { key: 'membershipId', title: 'دوره عضویت' },
              { key: 'capabilities', title: 'مجوزها' },
              { key: 'isEffective', title: 'مؤثر است' },
              { key: 'createdAtUtc', title: 'زمان اعطا' },
              { key: 'revokedAtUtc', title: 'زمان لغو' },
              { key: 'parentGrantId', title: 'مجوز مبنا' },
            ]}
            actions={(row) =>
              !row.revokedAtUtc &&
              !row.parentGrantId && <PersonalClassAction classId={id} grant={row as Grant} />
            }
          />
        </>
      )}
      {tab === 'history' && history && (
        <ListView
          endpoint={path + '/history'}
          title="سوابق کلاس"
          columns={[
            { key: 'action', title: 'اقدام' },
            { key: 'resourceType', title: 'نوع منبع' },
            { key: 'occurredAtUtc', title: 'زمان' },
            { key: 'actorUserId', title: 'عامل' },
            { key: 'correlationId', title: 'شناسه پیگیری' },
          ]}
        />
      )}
      {can('/api/admin/v1/audit-logs') && (
        <Button asChild variant="outline">
          <Link href={'/admin/audit?targetType=PersonalClass&targetId=' + id}>
            رویدادهای مدیریتی همین کلاس
          </Link>
        </Button>
      )}
    </>
  );
}
