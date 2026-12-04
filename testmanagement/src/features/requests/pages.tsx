'use client';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { ListView } from '@/components/ui/list-view';
import { ErrorState } from '@/components/ui/states';
import { useAccess } from '@/features/access-context/provider';
import { ApiError } from '@/lib/api/errors';

export function RequestsPage({ initialKind = 'school' }: { initialKind?: 'school' | 'personal' }) {
  const { can } = useAccess();
  const search = useSearchParams(),
    path = usePathname(),
    router = useRouter();
  const schools = can('/api/admin/v1/school-applications'),
    personal = can('/api/admin/v1/personal-class-requests');
  const requested = search.get('kind') ?? initialKind;
  const kind = (requested === 'personal' && personal) || !schools ? 'personal' : 'school';
  if (!schools && !personal) return <ErrorState error={new ApiError(403)} />;
  return (
    <>
      <PageHeader title="صف درخواست‌های پلتفرم" description="نمای کارشناس · بررسی درخواست‌ها" />
      <ListView
        compactFilters
        context={
          <div className="staff-queue-kind staff-context">
            <label htmlFor="queue-kind">نوع درخواست</label>
            <select
              id="queue-kind"
              value={kind}
              onChange={(e) => {
                const next = new URLSearchParams(search);
                next.set('kind', e.target.value);
                ['status', 'page', 'pageNumber', 'restoreFocus', 'restoreScroll', 'q'].forEach(
                  (key) => next.delete(key),
                );
                router.push(path + '?' + next, { scroll: false });
              }}
            >
              {schools && <option value="school">تأسیس آموزشگاه</option>}
              {personal && <option value="personal">کلاس مستقل</option>}
            </select>
          </div>
        }
        key={kind}
        endpoint={
          '/api/admin/v1/' + (kind === 'school' ? 'school-applications' : 'personal-class-requests')
        }
        title={kind === 'school' ? 'درخواست‌های آموزشگاه' : 'درخواست‌های کلاس مستقل'}
        localSearch
        statusEnum={kind === 'school' ? 'SchoolApplicationStatus' : 'PersonalClassRequestStatus'}
        primaryActionLabel="بررسی پرونده"
        columns={
          kind === 'school'
            ? [
                {
                  key: 'data.schoolName',
                  title: 'آموزشگاه',
                  link: (r) => '/admin/school-applications/' + r.id,
                  sub: 'kind',
                },
                { key: 'status', title: 'وضعیت بررسی' },
                { key: 'revision', title: 'بازبینی' },
                { key: 'createdAtUtc', title: 'ثبت' },
                { key: 'updatedAtUtc', title: 'آخرین تغییر' },
              ]
            : [
                {
                  key: 'details.title',
                  title: 'کلاس مستقل',
                  link: (r) => '/admin/personal-class-requests/' + r.id,
                  sub: 'details.purpose',
                },
                { key: 'status', title: 'وضعیت بررسی' },
                { key: 'details.suggestedCapacity', title: 'ظرفیت پیشنهادی' },
                { key: 'requesterUserId', title: 'درخواست‌کننده' },
                { key: 'submittedAtUtc', title: 'ارسال برای بررسی' },
              ]
        }
      />
    </>
  );
}
