'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePersonal, usePersonalApi } from './provider';
import { useResourceCommand } from './use-resource-command';
import { useViewState } from '@/components/hooks/use-view-state';
import { ProductPage } from '@/components/layout/product-page';
import { DataField, DataList, DataRow } from '@/components/ui/data-list';
import { PageLead } from '@/components/ui/page-lead';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { NotificationLink } from '@/components/navigation/notification-link';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { clientOperationFor, clientValidator } from '@/lib/api/client-contract';
import { v101Ui as t } from '@/content/fa';
import { uiClass } from '@/components/ui/classes';
import { date } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForReviewSupportIntent = { v101Ui: defaultInterfaceCopy.v101Ui };
const interfaceCopyForSupportTickets1 = {
  text_12e9b2eceeab: defaultInterfaceCopy.text_12e9b2eceeab,
  text_88e65319d694: defaultInterfaceCopy.text_88e65319d694,
  text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3,
  v101Ui: defaultInterfaceCopy.v101Ui,
  v4Text: defaultInterfaceCopy.v4Text,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForTicketDetails2 = { v101Ui: defaultInterfaceCopy.v101Ui };

type S = components['schemas'];
const root = '/api/v1/support/tickets';
const empty = { subject: '', category: '', body: '' };
/** Persist the exact command before sending; a lost ACK keeps the same UUID,
 * version and text until acceptance or an explicit reviewed replacement. */
function useSupportAction(slot: string, path: string, expectedStatus: number) {
  const { session } = usePersonal();
  const command = useResourceCommand(slot, 'account');
  const [storageError, setStorageError] = useState<unknown>();
  const key = `makan:draft:support-intent:${session.user.id}:account:${slot}`;
  const [pending, setPending, loaded] = useViewState<Record<string, unknown> | null>(
    key,
    null,
    (value): value is Record<string, unknown> | null =>
      value === null ||
      (!!clientOperationFor('POST', path)?.body &&
        clientValidator(clientOperationFor('POST', path)!.body!).safeParse(value).success),
  );
  const clear = () => {
    if (!command.busy) {
      setPending(null);
      try {
        sessionStorage.removeItem(key);
      } catch {}
      command.clearFeedback();
      setStorageError(undefined);
    }
  };
  return {
    ...command,
    feedback: (
      <>
        {command.feedback}
        {!!storageError && <ErrorState error={storageError} />}
      </>
    ),
    pending,
    loaded,
    clear,
    async send(
      payload: Record<string, unknown>,
      accept: (value: S['SupportTicketResult'], frozen: Record<string, unknown>) => boolean,
    ) {
      if (!loaded || command.busy) return;
      const frozen = pending ?? { ...payload, clientOperationId: crypto.randomUUID() };
      try {
        sessionStorage.setItem(key, JSON.stringify(frozen));
      } catch {
        setStorageError(new Error(t.cannotSaveIntent));
        return;
      }
      setStorageError(undefined);
      setPending(frozen);
      const result = await command.run<S['SupportTicketResult']>(path, frozen, {
        expectedStatus,
        acceptResult: (value) => value.ownerUserId === session.user.id && accept(value, frozen),
        reconcileOnError: true,
      });
      if (result) {
        setPending(null);
        try {
          sessionStorage.removeItem(key);
        } catch {}
      }
      return result;
    },
  };
}
function ReviewSupportIntent({ command }: { command: ReturnType<typeof useSupportAction> }) {
  const { v101Ui: t } = useInterfaceCopy(interfaceCopyForReviewSupportIntent);

  return command.pending && !command.busy ? (
    <ConfirmAction
      trigger={t.reviewDraft}
      title={t.reviewDraft}
      description={t.uncertainTicket}
      onConfirm={async () => {
        command.clear();
        return true;
      }}
    />
  ) : null;
}
export function SupportTickets() {
  const {
    v4Text,
    v6Ui,
    v101Ui: t,
    text_88e65319d694,
    text_12e9b2eceeab,
    text_9f2a436a61f3,
  } = useInterfaceCopy(interfaceCopyForSupportTickets1);

  const query = useSearchParams();
  const [page, setPage] = useState(1),
    [view, setView] = useState<string | null>(() => {
      const id = query.get('ticket');
      return id && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)
        ? id
        : query.get('view') === 'new'
          ? 'new'
          : null;
    });
  const tickets = usePersonalApi<S['SupportTicketPage']>(`${root}?page=${page}&pageSize=20`);
  return (
    <ProductPage
      id="MK-442"
      title={v4Text.support}
      subtitle={v6Ui.personalIdentity}
      back="/personal/settings"
      kind="list"
      headerTools={<NotificationLink />}
    >
      <PageLead title={t.supportLead} description={t.supportHint} descriptionVariant="body" />
      <Button
        onClick={() => {
          setView('new');
        }}
      >
        <FigmaIcon name="plus" />
        {t.newTicket}
      </Button>
      <Card variant="section" aria-label={t.myTickets}>
        <h2>{t.myTickets}</h2>
        {tickets.isPending ? (
          <LoadingSkeleton />
        ) : tickets.isError ? (
          <ErrorState error={tickets.error} onRetry={() => void tickets.refetch()} />
        ) : tickets.data.items.length ? (
          <DataList>
            {tickets.data.items.map((ticket) => (
              <DataRow
                key={ticket.id}
                title={ticket.subject}
                description={t.ticketStatuses[ticket.status]}
                icon={<FigmaIcon name="ticket" size={24} />}
                iconVariant="bare"
                end={<small>{date(ticket.updatedAtUtc)}</small>}
                endInteractive={false}
                onClick={() => setView(ticket.id)}
              />
            ))}
          </DataList>
        ) : (
          <EmptyState title={t.noTickets} />
        )}
        <div className={uiClass('confirm-actions')}>
          {page > 1 && (
            <Button variant="ghost" onClick={() => setPage(page - 1)}>
              {text_88e65319d694}
            </Button>
          )}
          {tickets.data && page * tickets.data.pageSize < tickets.data.total && (
            <Button variant="ghost" onClick={() => setPage(page + 1)}>
              {text_12e9b2eceeab}
            </Button>
          )}
        </div>
      </Card>
      <Button variant="ghost" onClick={() => setView('guide')}>
        {v4Text.helpArticle}
      </Button>
      {view === 'new' && (
        <SupportRequestDialog
          onClose={() => setView(null)}
          onCreated={(id) => {
            void tickets.refetch();
            setView(id);
          }}
        />
      )}
      <Dialog
        open={view !== null && view !== 'new'}
        onOpenChange={(open) => {
          if (!open) setView(null);
        }}
      >
        <DialogContent title={view === 'guide' ? v4Text.helpArticle : t.myTickets}>
          {view === 'guide' ? (
            <>
              <p>{v4Text.helpBody}</p>
              <DataList>
                <DataRow title={v4Text.communication} href="/personal/settings/communication" />
                <DataRow title={v4Text.install} href="/personal/settings/install" />
                <DataRow title={v4Text.phoneChange} href="/personal/settings/phone" />
                <DataRow title={text_9f2a436a61f3} href="/personal/settings/notifications" />
                <DataRow title={v4Text.deleteAccount} href="/personal/settings/delete-account" />
              </DataList>
              <p>{v4Text.helpPrivacyBody}</p>
            </>
          ) : view ? (
            <TicketDetails key={view} id={view} />
          ) : null}
        </DialogContent>
      </Dialog>
    </ProductPage>
  );
}
export function SupportRequestDialog({
  onClose,
  onCreated,
  fromProfile = false,
}: {
  onClose: () => void;
  onCreated: (id: string) => void;
  fromProfile?: boolean;
}) {
  const { session } = usePersonal();
  const { t: copy } = useI18n();
  const { v101Ui: t } = useInterfaceCopy(interfaceCopyForSupportTickets1);
  const command = useSupportAction('support-create', root, 201);
  const [editingDetails, setEditingDetails] = useState(!fromProfile);
  const selectingTopic = fromProfile && !editingDetails && !command.pending;
  const topicList = useRef<HTMLFieldSetElement>(null);
  const subjectField = useRef<HTMLInputElement>(null);
  const [draft, setDraft, loaded] = useViewState(
    `makan:draft:support:${session.user.id}:account`,
    empty,
    (value): value is typeof empty =>
      !!value &&
      typeof value === 'object' &&
      Object.keys(empty).every(
        (key) => typeof (value as typeof empty)[key as keyof typeof empty] === 'string',
      ),
  );
  useEffect(() => {
    if (!fromProfile || !loaded) return;
    if (selectingTopic) {
      const selected = topicList.current?.querySelector<HTMLButtonElement>(
        'button[aria-pressed="true"]',
      );
      (selected ?? topicList.current?.querySelector('button'))?.focus();
    } else {
      subjectField.current?.focus();
    }
  }, [fromProfile, loaded, selectingTopic]);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !command.busy) onClose();
      }}
    >
      <DialogContent
        variant="action-card"
        scenario="PRO-SUPPORT-REQUEST"
        title={fromProfile ? copy('client.requestSupport') : t.newTicket}
        description={copy('client.supportTopics')}
        descriptionHidden
      >
        <form
          className={uiClass('v5-native-form')}
          onSubmit={async (event) => {
            event.preventDefault();
            if (selectingTopic) {
              if (loaded && draft.category.trim()) setEditingDetails(true);
              return;
            }
            if (!loaded || command.busy || Object.values(draft).some((value) => !value.trim()))
              return;
            const value = await command.send(
              {
                subject: draft.subject.trim(),
                category: draft.category.trim(),
                body: draft.body.trim(),
                fileAssetIds: null,
              },
              (ticket, frozen) => ticket.subject === frozen.subject,
            );
            if (value) {
              setDraft(empty);
              onCreated(value.value.id);
            }
          }}
        >
          {(selectingTopic || !fromProfile) && (
            <fieldset
              ref={topicList}
              className={uiClass('stack')}
              disabled={command.busy || !loaded || !!command.pending}
            >
              <legend>{copy('client.supportTopics')}</legend>
              <DataList>
                {(['classAccess', 'grades', 'account'] as const).map((topic) => {
                  const name = copy(`client.supportSubjects.${topic}`);
                  return (
                    <DataRow
                      key={topic}
                      title={name}
                      ariaLabel={name}
                      description={copy(`client.supportHints.${topic}`)}
                      icon={
                        <span data-topic-initial aria-hidden="true">
                          {Array.from(name)[0]}
                        </span>
                      }
                      pressed={draft.category === name}
                      showChevron={false}
                      onClick={() =>
                        setDraft((old) => ({
                          ...old,
                          category: name,
                          subject:
                            !old.subject || old.subject === old.category ? name : old.subject,
                        }))
                      }
                    />
                  );
                })}
              </DataList>
            </fieldset>
          )}
          {selectingTopic ? (
            <label data-selected-topic>
              {copy('client.selectedSupportTopic')}
              <output aria-live="polite">{draft.category || '—'}</output>
            </label>
          ) : (
            <>
              <DataField label={t.ticketSubject}>
                <Input
                  ref={subjectField}
                  required
                  maxLength={200}
                  disabled={command.busy || !loaded || !!command.pending}
                  value={draft.subject}
                  onChange={(event) => setDraft((old) => ({ ...old, subject: event.target.value }))}
                />
              </DataField>
              <DataField label={t.ticketCategory}>
                <Input
                  required
                  maxLength={100}
                  disabled={command.busy || !loaded || !!command.pending}
                  value={draft.category}
                  onChange={(event) =>
                    setDraft((old) => ({ ...old, category: event.target.value }))
                  }
                />
              </DataField>
              <DataField label={t.ticketBody}>
                <Textarea
                  required
                  maxLength={10000}
                  disabled={command.busy || !loaded || !!command.pending}
                  value={draft.body}
                  onChange={(event) => setDraft((old) => ({ ...old, body: event.target.value }))}
                />
              </DataField>
            </>
          )}
          <div data-topic-actions>
            <Button
              type="submit"
              disabled={
                command.busy ||
                !loaded ||
                !command.loaded ||
                (selectingTopic
                  ? !draft.category.trim()
                  : Object.values(draft).some((value) => !value.trim()))
              }
            >
              {selectingTopic ? copy('common.continue') : command.pending ? t.retry : t.sendTicket}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={command.busy}
              onClick={() => {
                if (fromProfile && editingDetails && !command.pending) setEditingDetails(false);
                else onClose();
              }}
            >
              {fromProfile && editingDetails && !command.pending
                ? copy('common.back')
                : copy('common.cancel')}
            </Button>
          </div>
          <ReviewSupportIntent command={command} />
          {command.feedback}
        </form>
        {fromProfile && (
          <Button asChild variant="ghost">
            <Link href="/personal/settings/support" onClick={onClose}>
              {t.myTickets}
            </Link>
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
function TicketDetails({ id }: { id: string }) {
  const { v101Ui: t } = useInterfaceCopy(interfaceCopyForTicketDetails2);

  const ticket = usePersonalApi<S['SupportTicketResult']>(root + '/' + id);
  const { session } = usePersonal();
  const command = useSupportAction('support-reply:' + id, root + '/' + id + '/messages', 200);
  const [reply, setReply, loaded] = useViewState(
    `makan:draft:support-reply:${session.user.id}:account:${id}`,
    '',
    (value): value is string => typeof value === 'string' && value.length <= 10000,
  );
  return ticket.isPending ? (
    <LoadingSkeleton />
  ) : ticket.isError ? (
    <ErrorState error={ticket.error} onRetry={() => void ticket.refetch()} />
  ) : (
    <div className={uiClass('stack')}>
      <h2>{ticket.data.subject}</h2>
      <p role="status">{t.ticketStatuses[ticket.data.status]}</p>
      {ticket.data.messages.map((message) => (
        <Card key={message.id}>
          <p dir="auto">{message.body}</p>
          <small>{date(message.createdAtUtc, true)}</small>
        </Card>
      ))}
      {ticket.data.hasMoreMessages && <p role="status">{t.ticketOlderMessages}</p>}
      <form
        className={uiClass('v5-native-form')}
        onSubmit={async (event) => {
          event.preventDefault();
          if (!loaded || !reply.trim() || command.busy) return;
          const result = await command.send(
            { expectedVersion: ticket.data.version, body: reply.trim(), fileAssetIds: null },
            (value, frozen) => value.id === id && value.version > Number(frozen.expectedVersion),
          );
          if (result) {
            setReply('');
            await ticket.refetch();
          }
        }}
      >
        <DataField label={t.ticketReply}>
          <Textarea
            required
            maxLength={10000}
            disabled={command.busy || !loaded || !!command.pending}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
          />
        </DataField>
        <Button
          type="submit"
          disabled={command.busy || !loaded || !command.loaded || !reply.trim()}
        >
          {command.pending ? t.retry : t.sendReply}
        </Button>
        <ReviewSupportIntent command={command} />
        {command.feedback}
      </form>
    </div>
  );
}
