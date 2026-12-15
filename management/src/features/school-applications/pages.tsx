'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from '@/components/ui/app-link';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Panel, DataView, IdCopy } from '@/components/ui/data-view';
import { ListView } from '@/components/ui/list-view';
import { SectionTabs } from '@/components/ui/section-tabs';
import { CommandDialog } from '@/components/ui/command-dialog';
import { ErrorState, LoadingSkeleton, StatusBadge } from '@/components/ui/states';
import { useAccess } from '@/features/access-context/provider';
import { useApi } from '@/lib/api/hooks';
import { ApiError } from '@/lib/api/errors';
import { number } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';

const root = '/api/admin/v1/school-applications';
type Application = components['schemas']['SchoolApplicationResult'];
const decisions = [
  ['NeedsChanges', 'درخواست اصلاح'],
  ['Rejected', 'رد درخواست'],
  ['Approved', 'تأیید پرونده'],
] as const;
const closedReviewMessages: Partial<Record<Application['status'], string>> = {
  Draft: 'درخواست هنوز برای بررسی ارسال نشده است.',
  NeedsChanges: 'پرونده منتظر ارسال دوبارهٔ متقاضی است.',
  Rejected: 'پرونده رد شده و مرحلهٔ بررسی پایان یافته است.',
  Approved: 'پرونده تأیید شده و مرحلهٔ بررسی پایان یافته است.',
  Cancelled: 'درخواست لغو شده و مرحلهٔ بررسی پایان یافته است.',
};
export function SchoolApplicationDetail({ id }: { id: string }) {
  const { can } = useAccess();
  const path = root + '/' + id;
  const tab = useSearchParams().get('tab') ?? 'overview';
  const [revision, setRevision] = useState('');
  const [selectedRevision, setSelectedRevision] = useState<number | null>(null);
  const [decision, setDecision] = useState('NeedsChanges'),
    [reason, setReason] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const q = useApi<Application>(path + (selectedRevision ? '?revision=' + selectedRevision : ''));
  if (!can(path)) return <ErrorState error={new ApiError(403)} />;
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const data = q.data;
  const latestDecision = [...data.decisions].sort(
    (a, b) => Date.parse(b.occurredAtUtc) - Date.parse(a.occurredAtUtc),
  )[0];
  const currentRevision = selectedRevision === null;
  const reviewing = currentRevision && ['Submitted', 'UnderReview'].includes(data.status);
  const options = [
    ...(reviewing && data.status === 'Submitted' && can(path + '/review', 'POST')
      ? [['UnderReview', 'شروع بررسی']]
      : []),
    ...(reviewing && data.status === 'UnderReview' && can(path + '/decisions', 'POST')
      ? decisions
      : []),
  ];
  const chosen = options.some((option) => option[0] === decision) ? decision : options[0]?.[0];
  const chosenTitle = options.find((option) => option[0] === chosen)?.[1] ?? '';
  let decisionNotice: string | null = null;
  if (selectedRevision !== null) {
    decisionNotice = `مشاهدهٔ بازبینی ${number(selectedRevision)}. ثبت تصمیم در نسخهٔ جاری انجام می‌شود.`;
  } else if (!reviewing) {
    decisionNotice = closedReviewMessages[data.status] ?? 'ثبت تصمیم در وضعیت فعلی در دسترس نیست.';
  } else if (!options.length) {
    decisionNotice = 'حساب شما مجوز ثبت تصمیم در این مرحله را ندارد.';
  }
  const approved = currentRevision && data.status === 'Approved';
  const target = (
    <p className="notice">
      {data.data.schoolName} · بازبینی {number(data.revision)}
      <br />
      <bdi>{id}</bdi>
    </p>
  );
  async function reload() {
    const result = await q.refetch({ throwOnError: true });
    return { expectedVersion: result.data?.version };
  }
  return (
    <>
      <PageHeader
        title="بررسی درخواست آموزشگاه"
        description={data.data.schoolName + ' · بازبینی ' + number(data.revision)}
        parent={{ href: '/admin/school-applications', label: 'درخواست‌های آموزشگاه' }}
      />
      <div className="staff-case-form">
        <div className="staff-case-field">
          <label htmlFor="school-documents">مدارک</label>
          <button
            id="school-documents"
            className="staff-input"
            onClick={() => setDetailsOpen(true)}
          >
            {data.documents.length
              ? number(data.documents.length) + ' مدرک · مشاهدهٔ اطلاعات'
              : 'مدرکی گزارش نشده است · مشاهدهٔ پرونده'}
          </button>
        </div>
        <div className="staff-case-field">
          <label htmlFor="school-decision">تصمیم پیشنهادی</label>
          <select
            id="school-decision"
            aria-describedby={decisionNotice ? 'school-decision-help' : undefined}
            disabled={!options.length}
            value={chosen ?? ''}
            onChange={(e) => setDecision(e.target.value)}
          >
            {options.length ? (
              options.map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))
            ) : (
              <option value="">بدون اقدام قابل ثبت</option>
            )}
          </select>
          {decisionNotice && (
            <p className="field-help" id="school-decision-help">
              {decisionNotice}
            </p>
          )}
        </div>
        <div className="staff-case-field">
          <label htmlFor="school-reason">دلیل</label>
          <textarea
            id="school-reason"
            rows={1}
            maxLength={1000}
            value={reviewing ? reason : (latestDecision?.applicantFeedback ?? '')}
            onChange={(e) => setReason(e.target.value)}
            disabled={!options.length}
            placeholder="دلیل تصمیم را بنویسید"
          />
        </div>
      </div>
      <details
        className="operational-details"
        open={detailsOpen || tab === 'history'}
        onToggle={(e) => setDetailsOpen(e.currentTarget.open)}
      >
        <summary>مدارک، سوابق و اطلاعات پرونده</summary>
        <IdCopy value={id} />
        <StatusBadge value={data.status} />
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
            { key: 'overview', label: 'پرونده و مدارک' },
            { key: 'history', label: 'سوابق پرونده' },
          ]}
        />
        {tab === 'history' ? (
          <ListView
            endpoint={path + '/history'}
            title="تاریخچه پرونده"
            columns={[
              { key: 'action', title: 'اقدام' },
              { key: 'status', title: 'وضعیت' },
              { key: 'revision', title: 'بازبینی' },
              { key: 'reason', title: 'دلیل' },
              { key: 'occurredAtUtc', title: 'زمان' },
              { key: 'actorUserId', title: 'عامل' },
            ]}
          />
        ) : (
          <>
            <Panel title="انتخاب بازبینی پرونده">
              <form
                className="filter-bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = Number(revision);
                  if (Number.isSafeInteger(n) && n > 0) setSelectedRevision(n);
                }}
              >
                <label>
                  شماره بازبینی
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={revision}
                    onChange={(e) => setRevision(e.target.value)}
                  />
                </label>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={!Number.isSafeInteger(Number(revision)) || Number(revision) < 1}
                >
                  مشاهده بازبینی
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setRevision('');
                    setSelectedRevision(null);
                  }}
                >
                  نسخه جاری
                </Button>
              </form>
            </Panel>
            <Panel title="اطلاعات متقاضی">
              <DataView value={data.data} />
              <DataView
                value={data}
                fields={[
                  'kind',
                  'applicantUserId',
                  'revision',
                  'version',
                  'createdAtUtc',
                  'updatedAtUtc',
                  'submissionLimitation',
                  'missingRequirements',
                ]}
              />
            </Panel>
            <Panel title="مدارک ثبت‌شده">
              {data.documents.length ? (
                data.documents.map((document, index) => (
                  <div className="nested-block" key={document.fileAssetId + ':' + index}>
                    <DataView value={document} />
                  </div>
                ))
              ) : (
                <p className="field-help">مدرکی گزارش نشده است.</p>
              )}
              <p className="field-help">
                قرارداد مدیریتی این پرونده مسیر دانلود مدرک ارائه نمی‌کند.
              </p>
            </Panel>
            <Panel title="مدیر اولیه">
              <DataView
                value={data}
                fields={[
                  'proposedInitialManagerUserId',
                  'finalInitialManagerUserId',
                  'initialManagerConfirmedAtUtc',
                  'initialManagerConfirmedByUserId',
                ]}
              />
            </Panel>
            <Panel title="پیشرفت گزارش‌شده">
              {data.progress ? (
                <DataView value={data.progress} />
              ) : (
                <p className="field-help">پیشرفتی گزارش نشده است.</p>
              )}
              {data.progress?.organizationId &&
                can('/api/admin/v1/organizations/' + data.progress.organizationId) && (
                  <Button asChild variant="outline">
                    <Link href={'/admin/organizations/' + data.progress.organizationId}>
                      پرونده سازمان ثبت‌شده
                    </Link>
                  </Button>
                )}
            </Panel>
            <Panel title="تصمیم‌های ثبت‌شده">
              {data.decisions.length ? (
                data.decisions.map((item) => (
                  <div key={item.id} className="nested-block">
                    <DataView value={item} />
                  </div>
                ))
              ) : (
                <p className="field-help">تصمیمی گزارش نشده است.</p>
              )}
            </Panel>
          </>
        )}
        <p className="notice">
          پس از تأیید پرونده و مدیر اولیه، راه‌اندازی رایگان و صدور دعوت از همین پرونده پیگیری
          می‌شود. وضعیت آماده‌سازی و دعوت را از گزارش سرور بررسی کنید.
        </p>
      </details>
      {!reviewing && (
        <p className="staff-case-summary" role="status">
          وضعیت فعلی پرونده: <StatusBadge value={data.status} />
        </p>
      )}
      {approved && (
        <div className="row-actions">
          {!data.finalInitialManagerUserId && (
            <CommandDialog
              title="تأیید مدیر اولیه"
              path={path + '/initial-manager/confirm'}
              defaults={{ expectedVersion: data.version }}
              description="حساب مدیر اولیه را صریحاً انتخاب کنید. پذیرش دعوت به عهدهٔ همان حساب است."
              preview={target}
              onReload={reload}
            />
          )}
          {data.finalInitialManagerUserId &&
            (!data.progress?.organizationId ||
              !data.progress.managerInvitationId ||
              data.progress.failureCode) && (
              <CommandDialog
                title="راه‌اندازی رایگان آموزشگاه"
                path={path + '/provisioning/retry'}
                defaults={{ expectedVersion: data.version }}
                description="وضعیت راه‌اندازی از سرور خوانده می‌شود. تراکنش بانکی قدیمیِ تعیین‌تکلیف‌نشده ممکن است همین پرونده را متوقف کند."
                preview={target}
                onReload={reload}
              />
            )}
        </div>
      )}
      {chosen && (
        <div className="staff-primary-action">
          <CommandDialog
            key={chosen}
            title={chosenTitle}
            triggerLabel="بازبینی تصمیم"
            reviewConfirmation
            path={path + (chosen === 'UnderReview' ? '/review' : '/decisions')}
            disabled={!reason.trim()}
            description={
              chosen === 'Approved'
                ? 'حساب مدیر اولیه را انتخاب کنید و بازخورد را پیش از ثبت تأیید بررسی کنید.'
                : 'دلیل و بازخورد را بررسی کنید. تصمیم برای همین پرونده ثبت می‌شود.'
            }
            defaults={{
              expectedVersion: data.version,
              decision: chosen === 'UnderReview' ? null : chosen,
              initialManagerUserId: null,
              applicantFeedback: reason.trim(),
            }}
            hidden={chosen === 'Approved' ? ['decision'] : ['decision', 'initialManagerUserId']}
            onReload={reload}
            onSuccess={() => setReason('')}
            preview={target}
          />
        </div>
      )}
    </>
  );
}
