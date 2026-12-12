'use client';
import { useInterfaceCopy } from '@/content/i18n';

import { useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api/errors';
import type { components } from '@/generated/api/schema';
import * as copy from '@/content/fa';
import { usePersonal } from '../provider';
import { validReportReceipt } from './message-action-policy';
import { reportReasons } from './message-actions';
import s from './block-report.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForBlockReportDialog = {
  text_fa7af603d430: defaultInterfaceCopy.text_fa7af603d430,
};

type S = components['schemas'];
type Decision = {
  block: boolean;
  reports: { messageId: string; command: S['ReportMessageCommand'] }[];
  acknowledged: string[];
  blocked: boolean;
};
const text = copy.liveFigmaMessaging;

/** The server reports individual messages. Blocking remains a separate account operation. */
export function BlockReportDialog({
  summary,
  messages,
  onClose,
  onCloseAutoFocus,
}: {
  summary: S['ConversationSummaryResult'];
  messages?: S['ConversationMessageResult'][];
  onClose: () => void;
  onCloseAutoFocus?: ComponentProps<typeof DialogContent>['onCloseAutoFocus'];
}) {
  const copy = useInterfaceCopy(interfaceCopyForBlockReportDialog);

  const { session, call } = usePersonal();
  const cache = useQueryClient();
  const router = useRouter();
  const [block, setBlock] = useState(true),
    [report, setReport] = useState(false);
  const [reason, setReason] = useState<S['AbuseReportReason']>('Spam');
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  const [decision, setDecision] = useState<Decision | null>(null),
    [ready, setReady] = useState(false);
  const lock = useRef(false);
  const id = summary.conversationId,
    target = summary.otherParticipant?.userId;
  const key = `makan:draft:block-report:${session.user.id}:${id}:${target}`;
  useEffect(() => {
    try {
      const value = JSON.parse(sessionStorage.getItem(key) ?? 'null') as Decision | null;
      if (
        value &&
        typeof value.block === 'boolean' &&
        typeof value.blocked === 'boolean' &&
        Array.isArray(value.reports) &&
        Array.isArray(value.acknowledged) &&
        value.acknowledged.every((v) => typeof v === 'string') &&
        value.reports.every(
          (v) =>
            typeof v.messageId === 'string' &&
            typeof v.command?.clientReportId === 'string' &&
            Object.hasOwn(reportReasons, v.command.reason),
        )
      ) {
        setDecision(value);
        setBlock(value.block);
        setReport(value.reports.length > 0);
        setSelected(value.reports.map((v) => v.messageId));
        if (value.reports[0]) setReason(value.reports[0].command.reason);
      }
    } catch {
      /* A failed storage read must not prevent an explicit new decision. */
    }
    setReady(true);
  }, [key]);
  const history = useInfiniteQuery({
    queryKey: ['personal', session.user.id, 'account', 'report-messages', id],
    initialPageParam: null as number | null,
    enabled: report && messages === undefined,
    queryFn: ({ pageParam, signal }) =>
      call<S['ConversationMessagePageResult']>(
        `/api/v1/conversations/${id}/messages?limit=30` +
          (pageParam === null ? '' : `&beforeSequence=${pageParam}`),
        { signal, scope: 'account' },
      ),
    getNextPageParam: (last) => last.nextBeforeSequence ?? undefined,
    retry: false,
  });
  const available = useMemo(() => {
    const unique = new Map<string, S['ConversationMessageResult']>();
    for (const message of messages ?? history.data?.pages.flatMap((p) => p.messages) ?? [])
      if (!message.isDeleted && message.senderUserId === target && message.conversationId === id)
        unique.set(message.messageId, message);
    return [...unique.values()];
  }, [messages, history.data, target, id]);

  function remember(value: Decision) {
    setDecision({ ...value });
    // Retain original report IDs across an ambiguous response, closing, and retrying.
    sessionStorage.setItem(key, JSON.stringify(value));
  }
  async function submit() {
    if (lock.current || !ready || !target || (!decision && !block && !report)) return;
    if (
      !decision &&
      report &&
      (!selected.length || selected.some((m) => !available.some((v) => v.messageId === m)))
    )
      return;
    lock.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const pending = decision ?? {
        block,
        reports: report
          ? selected.map((messageId) => ({
              messageId,
              command: { clientReportId: crypto.randomUUID(), reason, description: null },
            }))
          : [],
        acknowledged: [],
        blocked: false,
      };
      remember(pending);
      // Report first, so blocking cannot prevent access to the selected message history.
      for (const item of pending.reports) {
        if (pending.acknowledged.includes(item.messageId)) continue;
        const receipt = await call<S['AbuseReportReceiptResult']>(
          `/api/v1/conversations/${id}/messages/${item.messageId}/reports`,
          { method: 'POST', scope: 'account', body: JSON.stringify(item.command) },
        );
        if (!validReportReceipt(receipt, id, item.messageId, item.command))
          throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        pending.acknowledged.push(item.messageId);
        remember(pending);
      }
      if (pending.block && !pending.blocked) {
        const result = await call<S['UserBlockResult']>(`/api/v1/messaging/blocks/${target}`, {
          method: 'POST',
          scope: 'account',
        });
        if (
          result.blockedUser?.userId !== target ||
          result.status !== 'Active' ||
          !result.blockId ||
          !result.version?.trim()
        )
          throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        pending.blocked = true;
        remember(pending);
      }
      sessionStorage.removeItem(key);
      await cache.invalidateQueries({ queryKey: ['personal', session.user.id] });
      onClose();
      if (pending.block) router.replace('/personal/messages?list=1');
    } catch (e) {
      setError(e);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const frozen = !!decision;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !lock.current) onClose();
      }}
    >
      <DialogContent
        title={text.blockReport}
        description={text.decisionHint}
        className={s.dialog}
        scenario="MSG-06"
        onCloseAutoFocus={onCloseAutoFocus}
        footer={
          <>
            <div className={s.submitFrame}>
              <Button
                type="button"
                className={s.submit}
                disabled={
                  busy ||
                  !ready ||
                  !target ||
                  (!frozen && ((!block && !report) || (report && !selected.length)))
                }
                aria-busy={busy}
                onClick={() => void submit()}
              >
                <FigmaIcon name="shield-check" />
                {text.submit}
              </Button>
            </div>
            <Button
              type="button"
              variant="ghost"
              className={s.cancel}
              disabled={busy}
              onClick={onClose}
            >
              {copy.text_fa7af603d430}
            </Button>
          </>
        }
      >
        <label className={s.option}>
          <Input
            type="checkbox"
            checked={block}
            disabled={busy || frozen}
            onChange={(e) => setBlock(e.target.checked)}
          />
          <span className={s.checkbox} aria-hidden="true">
            {block && <FigmaIcon name="checkbox-check" size={19} />}
          </span>
          <span className={s.optionText}>
            <strong>{text.block}</strong>
            <small>{text.blockHint}</small>
          </span>
        </label>
        <label className={s.option}>
          <Input
            type="checkbox"
            checked={report}
            disabled={busy || frozen}
            onChange={(e) => setReport(e.target.checked)}
          />
          <span className={s.checkbox} aria-hidden="true">
            {report && <FigmaIcon name="checkbox-check" size={19} />}
          </span>
          <span className={s.optionText}>
            <strong>{text.report}</strong>
            <small>{text.reportHint}</small>
          </span>
        </label>
        {report && !frozen && (
          <fieldset className={s.selection}>
            <legend>{text.chooseMessages}</legend>
            {messages === undefined && history.isPending ? (
              <LoadingSkeleton />
            ) : messages === undefined && history.isError ? (
              <ErrorState error={history.error} onRetry={() => void history.refetch()} />
            ) : !available.length ? (
              <EmptyState title={text.noMessages} />
            ) : (
              available.map((message) => (
                <label key={message.messageId} className={s.message}>
                  <Input
                    type="checkbox"
                    checked={selected.includes(message.messageId)}
                    disabled={busy}
                    onChange={(e) =>
                      setSelected((current) =>
                        e.target.checked
                          ? [...current, message.messageId]
                          : current.filter((v) => v !== message.messageId),
                      )
                    }
                  />
                  <span dir="auto">
                    {message.text || message.attachments[0]?.fileName || text.attachment}
                  </span>
                </label>
              ))
            )}
            {messages === undefined && history.hasNextPage && (
              <Button
                type="button"
                variant="ghost"
                disabled={history.isFetchingNextPage}
                onClick={() => void history.fetchNextPage()}
              >
                {text.moreMessages}
              </Button>
            )}
          </fieldset>
        )}
        <label className={s.reason}>
          <span>{text.reason}</span>
          <Select
            value={reason}
            disabled={busy || frozen}
            onChange={(e) => setReason(e.target.value as S['AbuseReportReason'])}
          >
            {Object.entries(reportReasons).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </label>
        {error !== undefined && <ErrorState error={error} />}
        {decision && decision.acknowledged.length > 0 && error !== undefined && (
          <p role="status">{text.partial}</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
