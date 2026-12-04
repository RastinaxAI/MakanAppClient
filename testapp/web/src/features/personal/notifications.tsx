'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import { Button } from '@/components/ui/button';
import { ProductContext, ProductPage } from '@/components/layout/product-page';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { date } from '@/lib/formatting';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { SchoolContextPicker } from './workspaces';
import { notificationPath } from '@/lib/notification-target';
import { useContext, useState } from 'react';
import { ClipboardList, MessageSquare, Bell, ChevronLeft, CheckCheck } from '@/components/ui/icons';
import { usePersonal, usePersonalApi } from './provider';
import { Pager } from './school/shared';
import s from './account-services.module.css';
import centerStyle from './notification-center.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForNotificationsPage = {
  text_15270886eadd: defaultInterfaceCopy.text_15270886eadd,
  text_1999b6d24abb: defaultInterfaceCopy.text_1999b6d24abb,
  text_49a3bb5d02f6: defaultInterfaceCopy.text_49a3bb5d02f6,
  text_515ee981f4a0: defaultInterfaceCopy.text_515ee981f4a0,
  text_98328e62b409: defaultInterfaceCopy.text_98328e62b409,
  text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3,
  text_b3e662eb0f81: defaultInterfaceCopy.text_b3e662eb0f81,
  text_cb1e79eee77e: defaultInterfaceCopy.text_cb1e79eee77e,
  text_f707420decb3: defaultInterfaceCopy.text_f707420decb3,
  v101Ui: defaultInterfaceCopy.v101Ui,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForNotificationContext1 = { v5Product: defaultInterfaceCopy.v5Product };

type S = components['schemas'];
export function NotificationsPage() {
  const uiText = useInterfaceCopy(interfaceCopyForNotificationsPage);

  const { call, session } = usePersonal(),
    [page, setPage] = useState(1),
    [unread, setUnread] = useState(false),
    [busy, setBusy] = useState<string>(),
    [error, setError] = useState<unknown>();
  const router = useRouter();
  const [requiredOrganization, setRequiredOrganization] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  async function openNotification(id: string) {
    if (busy) return;
    setBusy(id);
    setError(undefined);
    setUnavailable(false);
    try {
      const target = await call<S['NotificationTargetResult']>(
        `/api/v1/notifications/${id}/target`,
        { expectedStatus: 200, scope: 'account' },
      );
      if (
        target.requiredOrganizationId &&
        target.requiredOrganizationId !== session.context.organizationId
      ) {
        setRequiredOrganization(target.requiredOrganizationId);
        return;
      }
      const path = notificationPath(target);
      if (path) router.push(path);
      else setUnavailable(true);
    } catch (error) {
      setError(error);
    } finally {
      setBusy(undefined);
    }
  }
  const q = usePersonalApi<S['NotificationPage']>(
    '/api/v1/notifications?' +
      new URLSearchParams({ Page: String(page), PageSize: '20', UnreadOnly: String(unread) }),
    { poll: 15000 },
  );
  return (
    <ProductPage
      id="MK-344"
      title={uiText.text_9f2a436a61f3}
      back="/personal/profile"
      menu={
        <Button asChild variant="outline">
          <Link href="/personal/settings/notifications">{uiText.text_49a3bb5d02f6}</Link>
        </Button>
      }
      context={<NotificationContext items={q.data?.items ?? []} />}
    >
      <div className={uiClass('chips')}>
        <button
          type="button"
          className={uiClass('chip ' + (!unread ? 'on' : ''))}
          aria-pressed={!unread}
          onClick={() => {
            setUnread(false);
            setPage(1);
          }}
        >
          {uiText.text_15270886eadd}
        </button>
        <label className={uiClass(centerStyle.filter)} data-active={unread}>
          <NativeInput
            type="checkbox"
            aria-label={uiText.text_98328e62b409}
            checked={unread}
            onChange={(e) => {
              setPage(1);
              setUnread(e.target.checked);
            }}
          />
          <span>{uiText.text_b3e662eb0f81}</span>
        </label>
      </div>
      {q.isPending ? (
        <LoadingSkeleton />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <>
          <div className={uiClass('list')}>
            {q.data.items.length ? (
              q.data.items.map((item) => {
                const sameContext =
                  !item.organizationId || item.organizationId === session.context.organizationId;
                return (
                  <article
                    key={item.id}
                    className={uiClass('row')}
                    data-notification-unread={!item.readAtUtc}
                  >
                    <span className={uiClass('tile-icon')}>
                      {item.resourceType === 'Conversation' ? (
                        <MessageSquare size={22} />
                      ) : ['Assignment', 'Exam'].includes(item.resourceType ?? '') ? (
                        <ClipboardList size={22} />
                      ) : (
                        <Bell size={22} />
                      )}
                    </span>
                    <div className={uiClass('grow')}>
                      <h2 className={uiClass(centerStyle.title)}>{item.title}</h2>
                      <p>
                        {item.body}
                        <time className={uiClass(centerStyle.time)} dateTime={item.createdAtUtc}>
                          {' '}
                          · {date(item.createdAtUtc, true)}
                        </time>
                      </p>
                      {!sameContext && (
                        <p className={uiClass(s.muted)}>{uiText.text_f707420decb3}</p>
                      )}
                    </div>
                    <div className={uiClass(centerStyle.actions)}>
                      {item.resourceId && (
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={!!busy}
                          onClick={() => void openNotification(item.id)}
                          aria-label={uiText.text_515ee981f4a0}
                          title={uiText.text_515ee981f4a0}
                        >
                          <ChevronLeft size={18} />
                        </Button>
                      )}
                      {!item.readAtUtc && (
                        <Button
                          disabled={!!busy}
                          size="icon"
                          variant="ghost"
                          aria-label={uiText.text_cb1e79eee77e}
                          title={uiText.text_cb1e79eee77e}
                          onClick={async () => {
                            if (busy) return;
                            setBusy(item.id);
                            setError(undefined);
                            try {
                              await call(`/api/v1/notifications/${item.id}/read`, {
                                method: 'POST',
                              });
                              await q.refetch();
                            } catch (problem) {
                              setError(problem);
                            } finally {
                              setBusy(undefined);
                            }
                          }}
                        >
                          <CheckCheck size={19} />
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              <EmptyState title={uiText.text_1999b6d24abb} />
            )}
          </div>
          {(page > 1 || q.data.totalCount > q.data.pageSize) && (
            <Pager
              page={page}
              size={q.data.pageSize}
              total={q.data.totalCount}
              onChange={setPage}
            />
          )}
        </>
      )}
      {!!error && <ErrorState error={error} />}
      {unavailable && <p role="status">{uiText.v101Ui.notificationUnavailable}</p>}
      <Dialog
        open={!!requiredOrganization}
        onOpenChange={(open) => {
          if (!open) setRequiredOrganization(null);
        }}
      >
        <DialogContent title={uiText.v6Ui.chooseSchool}>
          {requiredOrganization && (
            <SchoolContextPicker
              organizationId={requiredOrganization}
              destination="/personal/notifications"
              onSelected={() => setRequiredOrganization(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </ProductPage>
  );
}

function NotificationContext({ items }: { items: S['NotificationPage']['items'] }) {
  const uiText = useInterfaceCopy(interfaceCopyForNotificationContext1);

  const place = useContext(ProductContext);
  return (
    <>
      <div className={uiClass('context-tag')}>{uiText.v5Product.context}</div>
      <h3>{place.title}</h3>
      <p>{place.role}</p>
      {items.slice(0, 3).map((item) => (
        <div className={uiClass('context-item')} key={item.id}>
          <b>{item.title}</b>
          <div className={uiClass('context-value')}>{item.body}</div>
        </div>
      ))}
      <div className={uiClass('context-item')}>
        <p>{uiText.v5Product.contextBackPolicy}</p>
      </div>
    </>
  );
}
