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
      <div className="staff-context">
        {currentRelease.paymentsEnabled ? 'بررسی وضعیت پرداخت' : 'پرداخت در این انتشار غیرفعال است'}
      </div>
      <div className="staff-case-form">
        <div className="staff-case-field">
          <label htmlFor="provider-status">وضعیت اتصال درگاه</label>
          <input
            id="provider-status"
            readOnly
            value="اطلاعات درگاه در قرارداد مدیریتی ارائه نشده است"
          />
        </div>
        <p className="field-help">
          برای مشاهدهٔ سفارش و نتیجهٔ ارائهٔ خدمت، عملیات پرداخت را باز کنید. تغییر درگاه و کلید
          محرمانه در این پنل در دسترس نیست.
        </p>
      </div>
      <div className="staff-primary-action">
        <Button asChild>
          <Link href="/admin/finance">مشاهدهٔ عملیات پرداخت</Link>
        </Button>
      </div>
    </>
  );
}
