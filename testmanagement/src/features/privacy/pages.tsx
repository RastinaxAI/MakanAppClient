'use client';
import { PageHeader } from '@/components/layout/page-header';
import { Panel, DataView, IdCopy } from '@/components/ui/data-view';
import { ListView } from '@/components/ui/list-view';
import { LoadingSkeleton, ErrorState } from '@/components/ui/states';
import { useApi } from '@/lib/api/hooks';
import { useAccess } from '@/features/access-context/provider';
import { ApiError } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
const root = '/api/admin/v1/privacy/deletion-requests';
const notice =
  'اجرای حذف حساب در این انتشار غیرفعال است. این بخش فقط وضعیت درخواست و مراحل گزارش‌شده را نمایش می‌دهد.';
export function PrivacyRequestsPage() {
  return (
    <>
      <PageHeader
        title="درخواست‌های حذف حساب"
        description="پیگیری وضعیت درخواست‌ها بدون اجرای حذف"
      />
      <p className="notice">{notice}</p>
      <ListView
        endpoint={root}
        title="درخواست‌های ثبت‌شده"
        columns={[
          {
            key: 'request.id',
            title: 'درخواست',
            link: (row) => '/admin/privacy/' + (row.request as { id: string }).id,
          },
          { key: 'userId', title: 'حساب' },
          { key: 'request.status', title: 'وضعیت' },
          { key: 'request.requestedAtUtc', title: 'زمان درخواست' },
          { key: 'request.safeFailureCode', title: 'کد خطا' },
        ]}
      />
    </>
  );
}
export function PrivacyRequestDetail({ id }: { id: string }) {
  const path = root + '/' + id;
  const { can } = useAccess();
  const q = useApi<components['schemas']['AccountDeletionDetail']>(path);
  if (!can(path)) return <ErrorState error={new ApiError(403)} />;
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  return (
    <>
      <PageHeader
        title="پیگیری درخواست حذف حساب"
        description="وضعیت و مراحل گزارش‌شده درخواست"
        parent={{ href: '/admin/privacy', label: 'درخواست‌های حذف' }}
      />
      <IdCopy value={id} />
      <p className="notice">{notice}</p>
      <Panel title="وضعیت درخواست">
        <DataView value={{ userId: q.data.item.userId, ...q.data.item.request }} />
      </Panel>
      <Panel title="مراحل گزارش‌شده">
        {q.data.steps.length ? (
          q.data.steps.map((step, index) => (
            <div className="nested-block" key={step.step + index}>
              <DataView value={step} />
            </div>
          ))
        ) : (
          <p className="field-help">مرحله‌ای گزارش نشده است.</p>
        )}
      </Panel>
    </>
  );
}
