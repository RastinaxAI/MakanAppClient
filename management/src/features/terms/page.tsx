'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { CommandDialog } from '@/components/ui/command-dialog';
import { EmptyState, ErrorState, LoadingSkeleton, StatusBadge } from '@/components/ui/states';
import { Panel, IdCopy } from '@/components/ui/data-view';
import { useAccess } from '@/features/access-context/provider';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { useApi } from '@/lib/api/hooks';
import { date, number } from '@/lib/formatting';

const endpoint = '/api/admin/v1/terms';
const maxPage = 2_147_483_647;
type TermsDocument = components['schemas']['TermsDocument'];

export function TermsPage() {
  const { can } = useAccess();
  const router = useRouter();
  const search = useSearchParams();
  const requestedPage = Number(search.get('page') ?? 1);
  const page =
    Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= maxPage
      ? requestedPage
      : 1;
  const query = useApi<TermsDocument[]>(endpoint + '?page=' + page);

  if (!can(endpoint)) return <ErrorState error={new ApiError(403)} />;

  function goTo(next: number) {
    router.push(next === 1 ? '/admin/terms' : '/admin/terms?page=' + next, { scroll: false });
  }

  return (
    <>
      <PageHeader
        title="شرایط استفاده و حریم خصوصی"
        description="ایجاد پیش‌نویس و انتشار نسخه‌های شرایط استفاده و حریم خصوصی پلتفرم"
        action={
          <CommandDialog
            title="ایجاد پیش‌نویس شرایط"
            path={endpoint}
            lockOnUnknownOutcome
            onSuccess={() => goTo(1)}
          />
        }
      />
      <p className="notice">نسخهٔ منتشرشده ثابت است. برای تغییر متن، نسخهٔ تازه بسازید.</p>
      <div className="page-actions">
        <Button variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>
          به‌روزرسانی نسخه‌ها
        </Button>
      </div>
      {query.isPending ? (
        <LoadingSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : query.data.length ? (
        query.data.map((item) => <TermsRelease key={item.id} item={item} />)
      ) : (
        <EmptyState title="نسخه‌ای در این صفحه نیست" />
      )}
      <div className="pagination">
        <div className="pagination-controls">
          <Button
            type="button"
            variant="outline"
            disabled={page === 1}
            onClick={() => goTo(page - 1)}
          >
            صفحه قبل
          </Button>
          <span>صفحه {number(page)}</span>
          <Button
            type="button"
            variant="outline"
            disabled={page === maxPage || !query.data?.length || query.isFetching || query.isError}
            onClick={() => goTo(page + 1)}
          >
            صفحه بعد
          </Button>
        </div>
      </div>
    </>
  );
}

function TermsRelease({ item }: { item: TermsDocument }) {
  const published = item.publishedAtUtc !== null;
  return (
    <Panel
      title={'شرایط استفاده ' + item.termsVersion}
      action={<StatusBadge value={published ? 'Published' : 'Draft'} />}
    >
      <dl className="view-grid">
        <div>
          <dt>نسخه حریم خصوصی</dt>
          <dd>
            <bdi>{item.privacyVersion}</bdi>
          </dd>
        </div>
        <div>
          <dt>زمان اجرا</dt>
          <dd>{date(item.effectiveAtUtc, true)}</dd>
        </div>
        <div>
          <dt>زمان انتشار</dt>
          <dd>{item.publishedAtUtc ? date(item.publishedAtUtc, true) : '—'}</dd>
        </div>
      </dl>
      <IdCopy value={item.id} />
      <details className="operational-details">
        <summary>مشاهدهٔ متن شرایط استفاده و حریم خصوصی</summary>
        <h3>متن شرایط استفاده</h3>
        <p className="whitespace-pre-wrap break-words">{item.termsText}</p>
        <h3>متن حریم خصوصی</h3>
        <p className="whitespace-pre-wrap break-words">{item.privacyText}</p>
      </details>
      {!published && (
        <CommandDialog
          title="انتشار همین نسخه"
          path={endpoint + '/' + item.id + '/publish'}
          lockOnUnknownOutcome
          description="متن و زمان اجرا را پیش از انتشار بررسی کنید. نسخهٔ منتشرشده قابل ویرایش نیست."
          preview={
            <p className="notice">
              شرایط استفاده <bdi>{item.termsVersion}</bdi> · حریم خصوصی{' '}
              <bdi>{item.privacyVersion}</bdi> · {date(item.effectiveAtUtc, true)}
              <br />
              <bdi>{item.id}</bdi>
            </p>
          }
        />
      )}
    </Panel>
  );
}
