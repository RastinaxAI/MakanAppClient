'use client';
import Link from '@/components/ui/app-link';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/states';
import { useAccess } from '@/features/access-context/provider';
import { currentRelease } from '@/lib/current-release';
import { ApiError } from '@/lib/api/errors';

export function PaymentProviderPage() {
  const { can } = useAccess();
  if (!can('/api/admin/v1/finance/orders')) return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <PageHeader title="ارائه‌دهندهٔ پرداخت" description="وضعیت و حدود دسترسی در انتشار فعلی" />
      <dl className="staff-provider-facts">
        <div>
          <dt>درگاه</dt>
          <dd>نام درگاه گزارش نشده است</dd>
        </div>
        <div>
          <dt>وضعیت اتصال</dt>
          <dd>وضعیت اتصال گزارش نشده است</dd>
        </div>
        <div>
          <dt>پذیرش پرداخت در این انتشار</dt>
          <dd>{currentRelease.paymentsEnabled ? 'فعال' : 'غیرفعال'}</dd>
        </div>
      </dl>
      <div className="staff-primary-action">
        <Button asChild>
          <Link href="/admin/finance">مشاهدهٔ عملیات پرداخت</Link>
        </Button>
      </div>
    </>
  );
}
