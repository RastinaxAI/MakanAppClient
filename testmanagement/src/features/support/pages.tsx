'use client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/page-header';
import { Panel, DataView, IdCopy } from '@/components/ui/data-view';
import { ListView } from '@/components/ui/list-view';
import { CommandDialog } from '@/components/ui/command-dialog';
import { Button } from '@/components/ui/button';
import { LoadingSkeleton, ErrorState, StatusBadge, label } from '@/components/ui/states';
import { useAccess } from '@/features/access-context/provider';
import { request } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { date } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';

const root = '/api/admin/v1/support/tickets';
type Ticket = components['schemas']['SupportTicketResult'];

export function SupportTicketsPage() {
  return (
    <>
      <PageHeader title="پشتیبانی" description="پیگیری تیکت‌ها، پاسخ کارشناس و وضعیت رسیدگی" />
      <ListView
        endpoint={root}
        title="تیکت‌های پشتیبانی"
        primaryActionLabel="بررسی تیکت"
        statusEnum="SupportTicketStatus"
        columns={[
          {
            key: 'subject',
            title: 'موضوع',
            sub: 'category',
            link: (row) => '/admin/support/' + row.id,
          },
          { key: 'status', title: 'وضعیت' },
          { key: 'ownerUserId', title: 'صاحب تیکت' },
          { key: 'assignedStaffUserId', title: 'کارشناس' },
          { key: 'updatedAtUtc', title: 'آخرین تغییر' },
        ]}
      />
    </>
  );
}

export function SupportTicketDetail({ id }: { id: string }) {
  const { session, guard, can } = useAccess();
  const path = root + '/' + id;
  const q = useInfiniteQuery({
    queryKey: [session.user.id, session.revision, path, 'messages'],
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => {
      const value = await request<Ticket>(
        '/api/backend' + path + '?afterMessageVersion=' + pageParam,
        { signal },
        guard,
      );
      if (
        value.hasMoreMessages &&
        (!Number.isSafeInteger(value.nextMessageVersion) || value.nextMessageVersion! <= pageParam)
      )
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      return value;
    },
    getNextPageParam: (last) =>
      last.hasMoreMessages ? (last.nextMessageVersion ?? undefined) : undefined,
    enabled: can(path),
  });
  if (!can(path)) return <ErrorState error={new ApiError(403)} />;
  if (q.isPending) return <LoadingSkeleton />;
  if (q.isError && !q.data) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const pages = q.data!.pages;
  const ticket = pages.at(-1)!;
  const messages = [
    ...new Map(
      pages.flatMap((page) => page.messages).map((message) => [message.id, message]),
    ).values(),
  ].sort((a, b) => a.ticketVersion - b.ticketVersion || a.id.localeCompare(b.id));
  async function reload() {
    const result = await q.refetch({ throwOnError: true });
    return { expectedVersion: result.data?.pages.at(-1)?.version };
  }
  return (
    <>
      <PageHeader
        title={ticket.subject}
        description="پاسخ‌ها و وضعیت پرونده از سرور خوانده می‌شوند."
        parent={{ href: '/admin/support', label: 'پشتیبانی' }}
        action={<StatusBadge value={ticket.status} />}
      />
      <IdCopy value={id} />
      <Panel
        title="اطلاعات تیکت"
        action={
          <Button variant="outline" disabled={q.isFetching} onClick={() => void q.refetch()}>
            تازه‌سازی تیکت
          </Button>
        }
      >
        <DataView
          value={ticket}
          fields={[
            'category',
            'status',
            'ownerUserId',
            'assignedStaffUserId',
            'createdAtUtc',
            'updatedAtUtc',
            'version',
          ]}
        />
      </Panel>
      <Panel title="پیام‌های تیکت">
        {messages.length ? (
          messages.map((message) => (
            <article key={message.id} className="nested-block support-message">
              <p>
                <strong>{label(message.authorType)}</strong> ·{' '}
                <time>{date(message.createdAtUtc, true)}</time>
              </p>
              <p className="support-message-body">{message.body}</p>
              {!!message.fileAssetIds.length && (
                <DataView value={{ fileAssetIds: message.fileAssetIds }} />
              )}
            </article>
          ))
        ) : (
          <p className="field-help">پیامی گزارش نشده است.</p>
        )}
        {q.isError && (
          <ErrorState
            error={q.error}
            onRetry={() => void (q.isFetchNextPageError ? q.fetchNextPage() : q.refetch())}
          />
        )}
        {q.hasNextPage && (
          <Button variant="outline" disabled={q.isFetching} onClick={() => void q.fetchNextPage()}>
            {q.isFetchingNextPage ? 'در حال دریافت…' : 'ادامه پیام‌ها'}
          </Button>
        )}
        <p className="field-help">
          پیوست‌ها فقط با شناسه نمایش داده می‌شوند؛ این نسخه قرارداد دانلود مدیریتی پیوست تیکت
          ندارد.
        </p>
      </Panel>
      <Panel title="اقدامات پشتیبانی">
        {ticket.status === 'Resolved' && (
          <p className="notice">این تیکت حل‌شده است؛ پاسخ جدید به معنی بازگشایی آن نیست.</p>
        )}
        <div className="row-actions">
          <CommandDialog
            title="پاسخ به تیکت"
            path={path + '/messages'}
            defaults={{ expectedVersion: ticket.version, fileAssetIds: [] }}
            hidden={['fileAssetIds']}
            onReload={reload}
            description="متن برای صاحب تیکت ثبت می‌شود. پاسخ به پرونده حل‌شده، آن را خودکار باز نمی‌کند."
          />
          {ticket.status !== 'Resolved' && (
            <>
              <CommandDialog
                title="تعیین کارشناس"
                path={path + '/assign'}
                defaults={{
                  expectedVersion: ticket.version,
                  assignedStaffUserId: ticket.assignedStaffUserId,
                }}
                onReload={reload}
              />
              <CommandDialog
                title="حل تیکت"
                path={path + '/resolve'}
                defaults={{
                  expectedVersion: ticket.version,
                  assignedStaffUserId: ticket.assignedStaffUserId,
                }}
                hidden={['assignedStaffUserId']}
                onReload={reload}
              />
            </>
          )}
        </div>
      </Panel>
    </>
  );
}
