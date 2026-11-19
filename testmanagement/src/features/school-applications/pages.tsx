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
import { money } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';

const root = '/api/admin/v1/school-applications';
type Application = components['schemas']['SchoolApplicationResult'];

export function SchoolApplicationsPage() {
  return (
    <>
      <PageHeader
        title="درخواست‌های تأسیس آموزشگاه"
        description="بررسی پرونده، مدارک، بازخورد و سوابق تصمیم‌ها"
      />
      <p className="notice">
        بررسی درخواست فعال است. خرید، پرداخت و راه‌اندازی مبتنی بر پرداخت در این انتشار غیرفعال‌اند؛
        تأیید پرونده به معنی پرداخت یا آماده‌شدن آموزشگاه نیست.
      </p>
      <ListView
        endpoint={root}
        title="پرونده‌های تأسیس"
        statusEnum="SchoolApplicationStatus"
        columns={[
          {
            key: 'data.schoolName',
            title: 'آموزشگاه',
            link: (r) => '/admin/school-applications/' + r.id,
          },
          { key: 'kind', title: 'نوع متقاضی' },
          { key: 'status', title: 'وضعیت بررسی' },
          { key: 'revision', title: 'بازبینی' },
          { key: 'createdAtUtc', title: 'ثبت' },
          { key: 'updatedAtUtc', title: 'آخرین تغییر' },
        ]}
      />
    </>
  );
}

export function SchoolApplicationDetail({ id }: { id: string }) {
  const { can } = useAccess();
  const path = root + '/' + id;
  const tab = useSearchParams().get('tab') ?? 'overview';
  const [revision, setRevision] = useState('');
  const [selectedRevision, setSelectedRevision] = useState<number | null>(null);
  const q = useApi<Application>(path + (selectedRevision ? '?revision=' + selectedRevision : ''));
  if (!can(path)) return <ErrorState error={new ApiError(403)} />;
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const data = q.data;
  const reviewing = selectedRevision === null && ['Submitted', 'UnderReview'].includes(data.status);
  async function reload() {
    const result = await q.refetch({ throwOnError: true });
    return { expectedVersion: result.data?.version };
  }
  return (
    <>
      <PageHeader
        title={data.data.schoolName || 'پرونده تأسیس آموزشگاه'}
        description="نسخه، وضعیت و تصمیم‌ها مستقیماً از سرور دریافت می‌شوند."
        parent={{ href: '/admin/school-applications', label: 'درخواست‌های تأسیس' }}
        action={<StatusBadge value={data.status} />}
      />
      <IdCopy value={id} />
      <p className="notice">
        پرداخت و راه‌اندازی مبتنی بر پرداخت غیرفعال‌اند. تصمیم بررسی، سازمان یا پرداخت ساختگی ایجاد
        نمی‌کند.
      </p>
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
            {selectedRevision && (
              <p className="notice">
                در حال مشاهده بازبینی {selectedRevision} هستید؛ ثبت تصمیم فقط روی نسخه جاری ممکن
                است.
              </p>
            )}
          </Panel>
          <div className="detail-grid">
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
                شناسه فایل، مجوز دریافت آن نیست. قرارداد مدیریتی این پرونده مسیر دانلود مدرک ارائه
                نمی‌کند.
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
                <DataView
                  value={{
                    ...data.progress,
                    amount: money(data.progress.amount, data.progress.currency),
                  }}
                />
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
          </div>
          {reviewing && (
            <Panel title="بررسی و تصمیم">
              <div className="row-actions">
                {data.status === 'Submitted' && (
                  <CommandDialog
                    title="شروع بررسی"
                    path={path + '/review'}
                    defaults={{
                      expectedVersion: data.version,
                      decision: null,
                      initialManagerUserId: null,
                    }}
                    hidden={['decision', 'initialManagerUserId']}
                    onReload={reload}
                  />
                )}
                {(['NeedsChanges', 'Rejected', 'Approved'] as const).map((decision, index) => (
                  <CommandDialog
                    key={decision}
                    title={['درخواست اصلاح', 'رد درخواست', 'تأیید پرونده'][index]}
                    path={path + '/decisions'}
                    description="تصمیم و بازخورد برای متقاضی ثبت می‌شوند؛ ادامه مراحل مالی در این انتشار فعال نیست."
                    defaults={{
                      expectedVersion: data.version,
                      decision,
                      initialManagerUserId: data.proposedInitialManagerUserId ?? null,
                    }}
                    hidden={['decision', 'initialManagerUserId']}
                    onReload={reload}
                    danger={decision === 'Rejected'}
                    preview={
                      <p className="notice">
                        {data.data.schoolName} · بازبینی {data.revision}
                      </p>
                    }
                  />
                ))}
              </div>
            </Panel>
          )}
          <Panel title="تصمیم‌های ثبت‌شده">
            {data.decisions.length ? (
              data.decisions.map((decision) => (
                <div key={decision.id} className="nested-block">
                  <DataView value={decision} />
                </div>
              ))
            ) : (
              <p className="field-help">تصمیمی گزارش نشده است.</p>
            )}
          </Panel>
        </>
      )}
    </>
  );
}
