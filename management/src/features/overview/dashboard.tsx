'use client';
import Link from '@/components/ui/app-link';
import { PageHeader } from '@/components/layout/page-header';
import { AdminActiveGrid } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { useAccess } from '@/features/access-context/provider';
import { useApi } from '@/lib/api/hooks';
import { number } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';

type PageCount = { total?: number; totalCount?: number };
export function Dashboard() {
  const { can } = useAccess();
  const schools = useApi<PageCount>(
    '/api/admin/v1/school-applications?status=Submitted&page=1&pageSize=1',
  );
  const classes = useApi<PageCount>(
    '/api/admin/v1/personal-class-requests?status=Submitted&page=1&pageSize=1',
  );
  const health = useApi<components['schemas']['PlatformSystemHealth']>(
    '/api/admin/v1/operations/health',
  );
  const support = useApi<PageCount>('/api/admin/v1/support/tickets?status=Open&page=1&pageSize=1');
  const rows = [
    {
      title: 'درخواست‌های آموزشگاه',
      description: 'پرونده‌های ارسال‌شده برای بررسی',
      avatar: 'آ',
      path: '/api/admin/v1/school-applications',
      href: '/admin/requests?kind=school&status=Submitted',
      query: schools,
      count: schools.data?.total ?? schools.data?.totalCount,
    },
    {
      title: 'درخواست کلاس مستقل',
      description: 'درخواست‌های ارسال‌شده برای بررسی',
      avatar: 'ک',
      path: '/api/admin/v1/personal-class-requests',
      href: '/admin/requests?kind=personal&status=Submitted',
      query: classes,
      count: classes.data?.total ?? classes.data?.totalCount,
    },
    {
      title: 'سلامت سامانه',
      description: 'وابستگی‌های نیازمند بررسی',
      avatar: 'س',
      path: '/api/admin/v1/operations/health',
      href: '/admin/operations',
      query: health,
      count: health.data?.dependencies.filter(
        (item) => !['Healthy', 'Available', 'Configured'].includes(item.status),
      ).length,
    },
    {
      title: 'تیکت‌های پشتیبانی',
      description: 'تیکت‌های باز پلتفرم',
      avatar: 'پ',
      path: '/api/admin/v1/support/tickets',
      href: '/admin/support?status=Open',
      query: support,
      count: support.data?.totalCount ?? support.data?.total,
    },
  ].filter((row) => can(row.path));
  const queue =
    can('/api/admin/v1/school-applications') || can('/api/admin/v1/personal-class-requests');
  return (
    <>
      <PageHeader title="مدیریت پلتفرم ماکان" description="دسترسی کارکنان پلتفرم" />
      <div className="staff-context">
        <AdminActiveGrid size={24} />
        مدیریت مستقل پلتفرم
      </div>
      <div className="staff-dashboard-list">
        {rows.length ? (
          rows.map((row) => (
            <div className="staff-dashboard-entry" key={row.path}>
              <Link className="staff-dashboard-row" href={row.href}>
                <span className="staff-row-avatar" aria-hidden="true">
                  {row.avatar}
                </span>
                <span className="staff-row-copy">
                  <strong>{row.title}</strong>
                  <small>{row.description}</small>
                </span>
                <span className="staff-row-end">
                  {row.query.isError
                    ? 'دریافت نشد'
                    : row.query.isPending
                      ? '…'
                      : row.count === undefined
                        ? 'مشاهده'
                        : number(row.count) + ' مورد'}
                </span>
              </Link>
              {row.query.isError && (
                <button
                  className="staff-count-retry"
                  type="button"
                  disabled={row.query.isFetching}
                  aria-label={'دریافت دوبارهٔ ' + row.title}
                  onClick={() => void row.query.refetch()}
                >
                  تلاش دوباره
                </button>
              )}
            </div>
          ))
        ) : (
          <EmptyState
            title="گزارشی برای این حساب در داشبورد موجود نیست"
            description="بخش‌های مجاز را از منو باز کنید؛ اختیارات حساب در «حساب و امنیت» در دسترس است."
          />
        )}
      </div>
      {queue && (
        <div className="staff-primary-action">
          <Button asChild>
            <Link href="/admin/requests">صف درخواست‌ها</Link>
          </Button>
        </div>
      )}
    </>
  );
}
