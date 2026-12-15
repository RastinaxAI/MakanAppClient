'use client';
import { useInterfaceCopy } from '@/content/i18n';

import { uiClass } from '@/components/ui/classes';

import { useViewState } from '@/components/hooks/use-view-state';
import { PageBack, ContextBackLink } from '@/components/navigation/page-back';
import { useAutosizeTextarea } from '@/components/hooks/use-autosize-textarea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { ErrorState } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import type { ApiRequestInit } from '@/lib/api/client';
import { contextSignature } from '@/lib/client-surface';
import { date, number } from '@/lib/formatting';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import {
  ArrowUpLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCheck,
  Clock,
  MoreHorizontal,
  PanelRight,
  Search,
} from '@/components/ui/icons';
import { Pin, Mic, ChevronRight, X } from './messenger-icons';
import { Composer, ComposerField, ComposerSendIcon } from '@/components/ui/composer';
import { ComposerEmoji } from '@/components/ui/composer-emoji';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { safeAuthReturnPath } from '@/lib/auth-return';
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ProfileAvatar } from '../profile-photo';
import { usePersonal, usePersonalApi } from '../provider';
import { useMessagingLive } from './live';
import {
  AttachmentPicker,
  AttachmentSummary,
  MessageAttachment,
  MessageMediaReview,
  readMessagingReview,
} from './media';
import {
  attachmentMessageKind,
  attachmentMetadata,
  mediaReviewApproved,
  mayRequestMediaSend,
  type FileAsset,
} from './media-model';
import s from './messenger.module.css';
import {
  canAttachConversation,
  canWriteConversation,
  conversationRoleLabels,
  conversationTitle,
  messageTime,
  mediaRestricted,
  visibleReply,
} from './model';
import { personalMessageQueue, type QueuedMessage } from './outbox';
import { isManagedConversation } from './summary';
import {
  conversationHistoryQuery,
  conversationSummaryQuery,
  messageFocusSequence,
} from './queries';
import { OfficialBadge, useOfficialConversationAccess } from './official';
import { ConversationActions, ScheduledSendButton } from './conversation-actions';
import { MessageBubble, MessageBody, MessageText } from './message-bubble';
import { canForwardMessage } from './message-action-policy';
import { visibleLocalMessages, type AcknowledgedMessage } from './message-reconciliation';
import { currentInitialTargets } from './invitation-model';
import { conversationNeedsWorkspace } from './workspace-model';
import { ConversationWorkspaceNotice } from './workspace-notice';
import { mutateMessage, type MessageMutation } from './message-mutations';
import { ConversationAvatar } from './conversation-photo';
import { useMentions } from './mentions';
import { PresenceIndicator } from './conversation-controls';
import { conversationCapability } from './management-policy';
import {
  ConversationAvatarSkeleton,
  ConversationComposerSkeleton,
  ConversationHistorySkeleton,
  ConversationLoading,
  ConversationLoadingAnnouncement,
  ConversationStatusSkeleton,
} from './conversation-loading';
import * as defaultInterfaceCopy from '@/content/fa';

const AcademicActivity = dynamic(() =>
  import('./academic-activity').then((module) => module.AcademicActivity),
);
const RichMessage = dynamic(() => import('./rich-messages').then((module) => module.RichMessage));
const AddConversationMember = dynamic(() =>
  import('./management').then((module) => module.AddConversationMember),
);

const interfaceCopyForConversationRoomState = { common_back: defaultInterfaceCopy.common_back };
const interfaceCopyForResolvedConversationRoom1 = {
  common_back: defaultInterfaceCopy.common_back,
  messagingMediaReview: defaultInterfaceCopy.messagingMediaReview,
  messengerPdf: defaultInterfaceCopy.messengerPdf,
  text_03049af97fa6: defaultInterfaceCopy.text_03049af97fa6,
  text_0ac3a64e7697: defaultInterfaceCopy.text_0ac3a64e7697,
  text_105c4ade8a0f: defaultInterfaceCopy.text_105c4ade8a0f,
  text_13071319d8cf: defaultInterfaceCopy.text_13071319d8cf,
  text_14411b1e6c7b: defaultInterfaceCopy.text_14411b1e6c7b,
  text_1c83101a8251: defaultInterfaceCopy.text_1c83101a8251,
  text_1ca12aac9cb5: defaultInterfaceCopy.text_1ca12aac9cb5,
  text_1ec80fd5a1e8: defaultInterfaceCopy.text_1ec80fd5a1e8,
  text_25d5b2def6af: defaultInterfaceCopy.text_25d5b2def6af,
  text_2db356b462dd: defaultInterfaceCopy.text_2db356b462dd,
  text_3a3510c0ba99: defaultInterfaceCopy.text_3a3510c0ba99,
  text_41c9d368bbac: defaultInterfaceCopy.text_41c9d368bbac,
  text_4ca85a23d967: defaultInterfaceCopy.text_4ca85a23d967,
  text_53bf8bd91a86: defaultInterfaceCopy.text_53bf8bd91a86,
  text_5749a86140fa: defaultInterfaceCopy.text_5749a86140fa,
  text_578786ff448b: defaultInterfaceCopy.text_578786ff448b,
  text_5be55bdb4435: defaultInterfaceCopy.text_5be55bdb4435,
  text_690c0f7da867: defaultInterfaceCopy.text_690c0f7da867,
  text_6a022c87a2bf: defaultInterfaceCopy.text_6a022c87a2bf,
  text_707149982ab3: defaultInterfaceCopy.text_707149982ab3,
  text_7298890ac877: defaultInterfaceCopy.text_7298890ac877,
  text_774668d4acc7: defaultInterfaceCopy.text_774668d4acc7,
  text_80516c4adbbe: defaultInterfaceCopy.text_80516c4adbbe,
  text_841155a2a14a: defaultInterfaceCopy.text_841155a2a14a,
  text_8b2fcc6817d9: defaultInterfaceCopy.text_8b2fcc6817d9,
  text_8f421b73047d: defaultInterfaceCopy.text_8f421b73047d,
  text_917b9bf81a8b: defaultInterfaceCopy.text_917b9bf81a8b,
  text_95aa33dd2c6c: defaultInterfaceCopy.text_95aa33dd2c6c,
  text_984e98b25e78: defaultInterfaceCopy.text_984e98b25e78,
  text_9a8e4bfdd18e: defaultInterfaceCopy.text_9a8e4bfdd18e,
  text_9a9aac0aea02: defaultInterfaceCopy.text_9a9aac0aea02,
  text_9b48d3d38fcb: defaultInterfaceCopy.text_9b48d3d38fcb,
  text_a3fa2a3ffcb9: defaultInterfaceCopy.text_a3fa2a3ffcb9,
  text_a50a7cb6d955: defaultInterfaceCopy.text_a50a7cb6d955,
  text_a5fc55f1f6ee: defaultInterfaceCopy.text_a5fc55f1f6ee,
  text_a6340bbd29bf: defaultInterfaceCopy.text_a6340bbd29bf,
  text_afacfaf1253c: defaultInterfaceCopy.text_afacfaf1253c,
  text_b769871263a6: defaultInterfaceCopy.text_b769871263a6,
  text_bb4316d764c2: defaultInterfaceCopy.text_bb4316d764c2,
  text_bdf647a61e01: defaultInterfaceCopy.text_bdf647a61e01,
  text_c013d6520838: defaultInterfaceCopy.text_c013d6520838,
  text_c46b279861d2: defaultInterfaceCopy.text_c46b279861d2,
  text_c8d071ed9a9d: defaultInterfaceCopy.text_c8d071ed9a9d,
  text_d034f3bcfe7f: defaultInterfaceCopy.text_d034f3bcfe7f,
  text_d1260a2bc5bc: defaultInterfaceCopy.text_d1260a2bc5bc,
  text_d27b9667efd9: defaultInterfaceCopy.text_d27b9667efd9,
  text_d2bf2d21c42a: defaultInterfaceCopy.text_d2bf2d21c42a,
  text_d2e8c7886801: defaultInterfaceCopy.text_d2e8c7886801,
  text_dc81ca4bc376: defaultInterfaceCopy.text_dc81ca4bc376,
  text_ea3d101400ed: defaultInterfaceCopy.text_ea3d101400ed,
  text_ee786ae11865: defaultInterfaceCopy.text_ee786ae11865,
  text_f8b315b8d51e: defaultInterfaceCopy.text_f8b315b8d51e,
  text_fbe57107fa7a: defaultInterfaceCopy.text_fbe57107fa7a,
  v5Product: defaultInterfaceCopy.v5Product,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForCreationReceipt2 = {
  messagingInvitations: defaultInterfaceCopy.messagingInvitations,
  text_18e4bfbdd46c: defaultInterfaceCopy.text_18e4bfbdd46c,
  text_259d82026478: defaultInterfaceCopy.text_259d82026478,
  text_5ab557da3fac: defaultInterfaceCopy.text_5ab557da3fac,
  text_5d9847e7a6c5: defaultInterfaceCopy.text_5d9847e7a6c5,
  text_dc08253feac0: defaultInterfaceCopy.text_dc08253feac0,
  text_e7ac0786668e: defaultInterfaceCopy.text_e7ac0786668e,
  text_f08f6d214f82: defaultInterfaceCopy.text_f08f6d214f82,
};

type Summary = components['schemas']['ConversationSummaryResult'];
type Message = components['schemas']['ConversationMessageResult'];

function ConversationRoomState({
  children,
  back = '/personal/messages',
}: {
  children: React.ReactNode;
  back?: string;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForConversationRoomState);

  return (
    <div className={uiClass(s.roomState)}>
      <PageBack href={back} />
      <Button asChild size="icon" variant="ghost">
        <ContextBackLink href={back} aria-label={uiText.common_back}>
          <ChevronRight size={20} />
        </ContextBackLink>
      </Button>
      {children}
    </div>
  );
}

export function ConversationRoom({
  id,
  summary,
  summaryUpdatedAt,
  followSummary,
  onUnavailable,
  onAvailable,
}: {
  id: string;
  summary: Summary | undefined;
  summaryUpdatedAt?: number;
  followSummary: boolean;
  onUnavailable: (id: string) => void;
  onAvailable: (id: string) => void;
}) {
  const { session, call, changing } = usePersonal();
  const lookup = useQuery({
    ...conversationSummaryQuery(session.user.id, id, (path, signal) => call(path, { signal })),
    // Seed the account-scoped lookup with the summary already received from the
    // inbox. Changing its filter must not unmount the room and lose a reply.
    // The lookup still revalidates when the row disappears; message access is
    // independently enforced by the existing history and mutation requests.
    initialData: summary,
    initialDataUpdatedAt: summaryUpdatedAt,
    enabled: followSummary || !summary,
  });
  const inboxSummary = followSummary ? undefined : summary;
  const denied = lookup.error instanceof ApiError && [401, 403, 404].includes(lookup.error.status);
  const resolved = inboxSummary ?? (denied ? undefined : (lookup.data ?? summary));
  if (resolved && conversationNeedsWorkspace(resolved, session.context))
    return <ConversationWorkspaceNotice id={id} summary={resolved} />;
  if (changing && resolved?.scope === 'Organization')
    return <ConversationLoading back="/personal/messages?view=organization" />;
  if (!resolved && lookup.error instanceof ApiError && lookup.error.status === 404)
    return (
      <ConversationWorkspaceNotice
        id={id}
        error={lookup.error}
        onRetry={() => void lookup.refetch()}
      />
    );
  if (!resolved)
    return lookup.isError ? (
      <ConversationRoomState>
        <ErrorState error={lookup.error} onRetry={() => void lookup.refetch()} />
      </ConversationRoomState>
    ) : (
      <ConversationLoading />
    );
  return (
    <ResolvedConversationRoom
      id={id}
      summary={resolved}
      onUnavailable={onUnavailable}
      onAvailable={onAvailable}
    />
  );
}
function ResolvedConversationRoom({
  id,
  summary,
  onUnavailable,
  onAvailable,
}: {
  id: string;
  summary: Summary;
  onUnavailable: (id: string) => void;
  onAvailable: (id: string) => void;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForResolvedConversationRoom1);

  const { session, call: read, transfer, changing } = usePersonal(),
    cache = useQueryClient();
  const requestScope = summary.scope === 'Personal' ? 'account' : 'context';
  const cacheScope = requestScope === 'account' ? 'account' : session.revision;
  function call<T>(path: string, init: ApiRequestInit = {}) {
    return read<T>(path, { ...init, scope: requestScope });
  }
  const managed = isManagedConversation(summary.type);
  const params = useSearchParams();
  const focusSequence = messageFocusSequence(params.get('sequence'));
  const focusId = params.get('message');
  const back = safeAuthReturnPath(params.get('from')) ?? '/personal/messages?list=1';
  const inlineWorkspace = usePathname() === '/personal/messages';
  const listParams = new URLSearchParams(params);
  listParams.set('list', '1');
  const HeaderBack = inlineWorkspace ? Link : ContextBackLink;
  const measureRegion = useCallback(
    (property: string) => (node: HTMLDivElement | HTMLElement | null) => {
      if (!node) return;
      const workspace = node.closest<HTMLElement>('[data-messenger]');
      if (!workspace) return;
      const measure = () => {
        const height = node.getBoundingClientRect().height;
        workspace.style.setProperty(property, `${height}px`);
        if (property === '--chat-composer-height') {
          const field = node.querySelector('textarea');
          workspace.style.setProperty('--chat-workspace-height', `${workspace.clientHeight}px`);
          if (field)
            workspace.style.setProperty(
              '--chat-composer-chrome',
              `${Math.max(0, height - field.getBoundingClientRect().height)}px`,
            );
        }
      };
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      if (property === '--chat-composer-height') observer.observe(workspace);
      measure();
      return () => observer.disconnect();
    },
    [],
  );
  const headerRegion = useMemo(() => measureRegion('--chat-header-height'), [measureRegion]);
  const infoLink = useRef<HTMLAnchorElement>(null);
  const composerRegion = useMemo(() => measureRegion('--chat-composer-height'), [measureRegion]);
  const officialAccess = useOfficialConversationAccess(summary);
  const metadata = usePersonalApi<components['schemas']['ManagedConversationResult']>(
    '/api/v1/conversations/' + id,
    { enabled: managed, poll: 5000, scope: requestScope },
  );
  const membership = metadata.data?.participants.find(
    (member) => member.user.userId === session.user.id,
  );
  const forbidden =
    (managed &&
      ((metadata.error instanceof ApiError && [403, 404].includes(metadata.error.status)) ||
        (metadata.data?.scope === 'Organization' && membership?.status !== 'Active'))) ||
    (officialAccess.declared &&
      officialAccess.error instanceof ApiError &&
      [403, 404].includes(officialAccess.error.status));
  const ready = (!managed || metadata.isSuccess) && officialAccess.ready;
  const conversation = metadata.data ?? summary;
  const enabled = ready && !forbidden && (requestScope === 'account' || !changing);
  const { subscribe, snapshotInterval } = useMessagingLive();
  useEffect(() => {
    if (enabled) return subscribe(id);
  }, [enabled, id, subscribe]);
  const history = useInfiniteQuery({
    ...conversationHistoryQuery(session.user.id, cacheScope, id, focusSequence, (path, signal) =>
      call(path, { signal }),
    ),
    enabled,
    refetchInterval: snapshotInterval,
  });
  const reads = usePersonalApi<components['schemas']['ConversationPeerReadStateResult']>(
    '/api/v1/conversations/' + id + '/read-states',
    { enabled: enabled && summary.type === 'Direct', poll: snapshotInterval, scope: requestScope },
  );
  const messages = useMemo(() => {
    const records = new Map<string, Message>();
    for (const page of history.data?.pages ?? [])
      for (const message of page.messages) records.set(message.messageId, message);
    return [...records.values()].sort((a, b) => a.sequence - b.sequence);
  }, [history.data]);
  const [editing, setEditing] = useState<{ message: Message; text: string } | null>(null);
  const [mutationBusy, setMutationBusy] = useState(false);
  const mutationLock = useRef(false);
  const scopeKey = summary.scope === 'Personal' ? 'Personal' : contextSignature(session.context);
  const [draft, setDraft, draftReady] = useViewState(
    session.user.id + ':' + scopeKey + ':conversation-draft:' + id,
    '',
    (value): value is string => typeof value === 'string',
  );
  const [reply, setReply] = useState<Message | null>(null),
    [pending, setPending] = useState<QueuedMessage[]>([]),
    [sending, setSending] = useState<string | null>(null),
    [error, setError] = useState<unknown>(),
    [readError, setReadError] = useState<unknown>(),
    [atBottom, setAtBottom] = useState(false),
    [acknowledged, setAcknowledged] = useState<AcknowledgedMessage[]>([]),
    [now, setNow] = useState(Date.now());
  const bottom = useRef<HTMLDivElement>(null),
    composer = useRef<HTMLTextAreaElement>(null),
    scroller = useRef<HTMLDivElement>(null),
    nearBottom = useRef(true),
    initial = useRef(true),
    lastReadAttempt = useRef(0),
    currentRef = useRef(true),
    operationInFlight = useRef(false);
  const focusedMessage = useRef<HTMLElement | null>(null);
  const olderAnchor = useRef<{ pages: number; node: HTMLElement; top: number } | null>(null);
  const unreadBoundary = useRef(
    summary.unreadCount > 0 ? summary.lastReadMessageSequence + 1 : null,
  );
  const inputText = editing ? editing.text : draft;
  async function applyMutation(message: Message, action: MessageMutation, text?: string) {
    const patch = await mutateMessage(call, message, action, text);
    const key = ['personal', session.user.id, cacheScope, 'messages', id, focusSequence];
    await cache.cancelQueries({ queryKey: key });
    cache.setQueryData<InfiniteData<components['schemas']['ConversationMessagePageResult']>>(
      key,
      (old) =>
        old
          ? {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                messages: page.messages.map((row) =>
                  row.messageId === message.messageId &&
                  (action === 'pin' || action === 'unpin' || row.version === message.version)
                    ? { ...row, ...patch }
                    : row,
                ),
              })),
            }
          : old,
    );
    void cache.invalidateQueries({ queryKey: ['personal', session.user.id, cacheScope] });
  }
  async function submitComposer() {
    if (!editing) {
      await send();
      return;
    }
    if (
      mutationLock.current ||
      !writable ||
      (!editing.text.trim() && !editing.message.attachments.length)
    )
      return;
    mutationLock.current = true;
    setMutationBusy(true);
    setError(undefined);
    try {
      await applyMutation(editing.message, 'edit', editing.text);
      if (currentRef.current) setEditing(null);
    } catch (cause) {
      if (currentRef.current) setError(cause);
      if (cause instanceof ApiError && [403, 409, 412].includes(cause.status)) void refresh();
    } finally {
      mutationLock.current = false;
      if (currentRef.current) setMutationBusy(false);
    }
  }
  const currentReply = reply
    ? messages.find((message) => message.messageId === reply.messageId)
    : null;
  const composerRef = useAutosizeTextarea(composer, inputText);
  const owner = { userId: session.user.id, conversationId: id, scopeKey };
  const localMessages = useMemo(
    () => visibleLocalMessages(messages, acknowledged, pending, session.user.id, id),
    [messages, acknowledged, pending, session.user.id, id],
  );
  const matchingOrganization =
    !conversation ||
    conversation.scope === 'Personal' ||
    (session.context.workspaceType === 'Organization' &&
      session.context.organizationId === conversation.organizationId);
  const writable =
    enabled &&
    matchingOrganization &&
    (officialAccess.declared
      ? officialAccess.canSend && history.isSuccess
      : managed
        ? !!metadata.data && canWriteConversation(metadata.data, session.user.id)
        : history.isSuccess);
  const canManageMessages =
    summary.effectiveCapabilities?.canManageMessages === true ||
    metadata.data?.effectiveCapabilities?.canManageMessages === true;
  const canPin =
    writable &&
    (!managed ||
      canManageMessages ||
      metadata.data?.memberCapabilities
        ?.split(',')
        .map((value) => value.trim())
        .includes('PinMessages'));
  const needsRestriction = managed;
  const restriction = usePersonalApi<components['schemas']['MemberRestrictionResult']>(
    '/api/v1/conversations/' + id + '/me/restriction',
    { enabled: enabled && needsRestriction, poll: 5000 },
  );
  const canMedia =
    enabled &&
    matchingOrganization &&
    officialAccess.canSend &&
    (managed
      ? !!metadata.data && canAttachConversation(metadata.data, session.user.id)
      : writable) &&
    (!needsRestriction ||
      (restriction.isSuccess &&
        restriction.data.conversationId === id &&
        restriction.data.userId === session.user.id &&
        !mediaRestricted(restriction.data)));
  const mentions = useMentions({
    id,
    scope: requestScope,
    scopeKey,
    enabled: writable && conversation?.type === 'Group' && !editing,
    draft,
    setDraft,
    composer,
    knownMembers: metadata.data?.participants ?? [],
  });
  const messageDenied =
    history.error instanceof ApiError && [401, 403, 404].includes(history.error.status);
  function rememberHistoryPosition() {
    const pane = scroller.current;
    if (!pane || !history.data) return;
    const bounds = pane.getBoundingClientRect();
    const visible = [...pane.querySelectorAll<HTMLElement>('[data-message-id]')].find(
      (message) => message.getBoundingClientRect().bottom > bounds.top,
    );
    if (visible)
      olderAnchor.current = {
        pages: history.data.pages.length,
        node: visible,
        top: visible.getBoundingClientRect().top - bounds.top,
      };
  }
  useLayoutEffect(() => {
    const anchor = olderAnchor.current;
    const pane = scroller.current;
    if (!anchor || !pane || history.isFetchingNextPage) return;
    olderAnchor.current = null;
    if ((history.data?.pages.length ?? 0) <= anchor.pages || !pane.contains(anchor.node)) return;
    pane.scrollTop +=
      anchor.node.getBoundingClientRect().top - pane.getBoundingClientRect().top - anchor.top;
    initial.current = false;
    nearBottom.current = false;
  }, [history.data?.pages.length, history.isFetchingNextPage]);
  useEffect(() => {
    currentRef.current = true;
    return () => {
      currentRef.current = false;
    };
  }, []);
  useEffect(() => {
    if (forbidden || messageDenied) onUnavailable(id);
    else if (ready && history.isSuccess) onAvailable(id);
  }, [forbidden, messageDenied, ready, history.isSuccess, id, onUnavailable, onAvailable]);
  const loadPending = useCallback(async () => {
    const rows = await personalMessageQueue.list(session.user.id, id, scopeKey);
    if (currentRef.current) setPending(rows);
  }, [session.user.id, id, scopeKey]);
  useEffect(() => {
    if (enabled) void loadPending().catch(setError);
  }, [loadPending, enabled]);
  useEffect(() => {
    if (!pending.some((message) => message.retryAt && message.retryAt > now)) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [pending, now]);
  useEffect(() => {
    if (!enabled || !history.isSuccess) return;
    let alive = true;
    void (async () => {
      const own = messages.filter((message) => message.senderUserId === session.user.id);
      const queued = await personalMessageQueue.list(session.user.id, id, scopeKey);
      for (const message of queued)
        if (own.some((server) => server.clientMessageId === message.id))
          await personalMessageQueue.remove(message.id);
      if (alive) {
        await loadPending();
        setAcknowledged((previous) =>
          previous.filter(
            (item) =>
              !own.some((server) => server.clientMessageId === item.receipt.clientMessageId),
          ),
        );
      }
    })().catch((error) => {
      if (alive) setError(error);
    });
    return () => {
      alive = false;
    };
  }, [messages, session.user.id, id, scopeKey, enabled, history.isSuccess, loadPending]);
  useEffect(() => {
    if (initial.current || nearBottom.current) {
      bottom.current?.scrollIntoView({ block: 'nearest' });
      setAtBottom(true);
      initial.current = false;
    }
  }, [messages.length, pending.length, acknowledged.length]);
  useEffect(() => {
    if (!focusId || !messages.some((message) => message.messageId === focusId)) return;
    const node = [
      ...(scroller.current?.querySelectorAll<HTMLElement>('[data-message-id]') ?? []),
    ].find((node) => node.dataset.messageId === focusId);
    if (node && focusedMessage.current !== node) {
      focusedMessage.current = node;
      node.scrollIntoView({ block: 'center' });
      initial.current = false;
      nearBottom.current = false;
    }
  }, [focusId, messages]);
  useEffect(() => {
    if (params.get('focus') !== 'info' || !ready) return;
    const frame = requestAnimationFrame(() => infoLink.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [params, ready]);
  async function refresh() {
    await Promise.all([
      ...(officialAccess.declared ? [officialAccess.refetch()] : []),
      history.refetch(),
      ...(managed ? [metadata.refetch()] : []),
      cache.invalidateQueries({
        predicate: (query) =>
          query.queryKey.some(
            (key) => typeof key === 'string' && key.startsWith('/api/v1/conversations?'),
          ),
      }),
    ]);
  }
  async function markRead(sequence: number) {
    lastReadAttempt.current = sequence;
    try {
      await call('/api/v1/conversations/' + id + '/read', {
        method: 'POST',
        body: JSON.stringify({
          upToMessageSequence: sequence,
        } satisfies components['schemas']['AdvanceConversationCursorCommand']),
      });
      if (currentRef.current) setReadError(undefined);
      await cache.invalidateQueries({
        predicate: (query) =>
          query.queryKey.some(
            (key) => typeof key === 'string' && key.startsWith('/api/v1/conversations?'),
          ),
      });
    } catch (error) {
      if (currentRef.current) setReadError(error);
    }
  }
  const maxSequence = messages.at(-1)?.sequence ?? 0;
  useEffect(() => {
    if (
      enabled &&
      history.isSuccess &&
      !history.isError &&
      atBottom &&
      document.visibilityState === 'visible' &&
      maxSequence > lastReadAttempt.current
    )
      void markRead(maxSequence);
  }, [maxSequence, enabled, history.isSuccess, history.isError, atBottom]);
  async function transmit(message: QueuedMessage, claimed = false) {
    if (!currentRef.current || (!claimed && operationInFlight.current) || !writable || !enabled)
      return;
    operationInFlight.current = true;
    setSending(message.id);
    setError(undefined);
    try {
      const receipt = await personalMessageQueue.send(message, owner, async (command) => {
        // An uncertain send may already have started review before its response was lost.
        // Only initial picker sends and explicit approved recovery arrive with a claim.
        if (!claimed && command.attachmentIds?.length) {
          const reviews = await Promise.all(
            command.attachmentIds.map((fileId) =>
              readMessagingReview(
                transfer,
                id,
                fileId,
                session.user.id,
                new AbortController().signal,
              ),
            ),
          );
          if (reviews.some((review) => review.state === 'Rejected'))
            throw new ApiError(422, { code: 'MESSAGE_SAFETY_BLOCKED' });
          if (reviews.some((review) => !mayRequestMediaSend(review)))
            throw new ApiError(422, { code: 'MESSAGE_SAFETY_REVIEW_REQUIRED' });
        }
        return call('/api/v1/conversations/' + id + '/messages', {
          method: 'POST',
          body: JSON.stringify(command),
        });
      });
      if (currentRef.current)
        setAcknowledged((previous) => [
          ...previous.filter((item) => item.receipt.clientMessageId !== receipt.clientMessageId),
          { receipt, text: message.command.text ?? '', attachments: message.attachments },
        ]);
      await refresh();
    } catch (error) {
      if (
        currentRef.current &&
        !(
          message.attachments?.length &&
          error instanceof ApiError &&
          error.problem.code === 'MESSAGE_SAFETY_REVIEW_REQUIRED'
        )
      )
        setError(error);
    } finally {
      if (currentRef.current) {
        await loadPending().catch(setError);
      }
      operationInFlight.current = false;
      if (currentRef.current) setSending(null);
    }
  }
  async function sendReviewed(message: QueuedMessage) {
    if (
      !currentRef.current ||
      !canMedia ||
      !enabled ||
      operationInFlight.current ||
      message.errorCode !== 'MESSAGE_SAFETY_REVIEW_REQUIRED' ||
      !message.attachments?.length
    )
      return;
    operationInFlight.current = true;
    setSending(message.id);
    const controller = new AbortController();
    try {
      const reviews = await Promise.all(
        message.attachments.map((asset) =>
          readMessagingReview(transfer, id, asset.fileAssetId, session.user.id, controller.signal),
        ),
      );
      if (!reviews.every(mediaReviewApproved))
        throw new Error(uiText.messagingMediaReview.unavailable);
      if (!currentRef.current) return;
      const reviewed: QueuedMessage = {
        ...message,
        retryable: undefined,
        errorCode: undefined,
        error: undefined,
      };
      await personalMessageQueue.put(reviewed);
      await transmit(reviewed, true);
    } catch (error) {
      if (currentRef.current) setError(error);
    } finally {
      operationInFlight.current = false;
      if (currentRef.current) setSending(null);
    }
  }
  async function send(assets: FileAsset[] = [], caption?: string): Promise<boolean> {
    const text = (caption ?? draft).trim();
    if (
      !draftReady ||
      !mentions.ready ||
      (!text && !assets.length) ||
      operationInFlight.current ||
      !writable ||
      !enabled ||
      (assets.length > 0 && !canMedia)
    )
      return false;
    operationInFlight.current = true;
    const clientMessageId = crypto.randomUUID();
    setSending(clientMessageId);
    const message: QueuedMessage = {
      id: clientMessageId,
      ...owner,
      command: {
        clientMessageId,
        kind: assets.length ? attachmentMessageKind(assets) : 'Text',
        text: text || null,
        attachmentIds: assets.length ? assets.map((asset) => asset.id) : null,
        replyToMessageId: reply?.messageId ?? null,
        ...(mentions.ids(text).length ? { mentionedUserIds: mentions.ids(text) } : {}),
      },
      createdAt: new Date().toISOString(),
      state: 'sending',
      attachments: assets.length ? assets.map(attachmentMetadata) : undefined,
    };
    try {
      await personalMessageQueue.put(message);
      if (!currentRef.current) {
        operationInFlight.current = false;
        return false;
      }
      setDraft('');
      mentions.clear();
      setReply(null);
      await loadPending();
      await transmit(message, true);
      return true;
    } catch (error) {
      operationInFlight.current = false;
      if (currentRef.current) setError(error);
      if (currentRef.current) setSending(null);
      return false;
    }
  }
  const name = conversationTitle(summary);
  const localAuthor = {
    displayName: session.user.displayName || session.user.firstName || uiText.text_578786ff448b,
    profilePhoto: session.user.profilePhoto,
  };
  const peerRead =
    reads.data?.conversationId === id && reads.data.visibility === 'Visible'
      ? reads.data.peerReadThroughSequence
      : null;
  if ((managed && metadata.isError) || forbidden || messageDenied || officialAccess.error)
    return (
      <ConversationRoomState
        back={
          summary.scope === 'Organization'
            ? '/personal/messages?view=organization'
            : '/personal/messages'
        }
      >
        <ErrorState
          error={officialAccess.error ?? metadata.error ?? history.error ?? new ApiError(403)}
          onRetry={() => void refresh()}
        />
      </ConversationRoomState>
    );
  const restrictInfo = !enabled;
  const showComposerSkeleton = !writable && (history.isPending || restrictInfo);
  return (
    <>
      <section
        className={uiClass(s.room)}
        data-message-room
        data-scope={conversation.scope}
        data-conversation-type={conversation.type}
        aria-label={uiText.text_6a022c87a2bf + name}
      >
        {history.isPending && <ConversationLoadingAnnouncement />}
        {
          <header
            ref={headerRegion}
            className={uiClass(s.roomHeader)}
            role="banner"
            data-chat-header
          >
            <Button asChild size="icon" variant="ghost">
              <HeaderBack
                href={inlineWorkspace ? '/personal/messages?' + listParams : back}
                replace
                aria-label={uiText.common_back}
              >
                <ArrowRight size={22} />
              </HeaderBack>
            </Button>
            <Link
              ref={infoLink}
              className={uiClass(s.identity)}
              data-chat-identity
              title={name}
              href={`/personal/messages/${id}/info`}
              aria-label={uiText.text_3a3510c0ba99}
              aria-disabled={restrictInfo || undefined}
              tabIndex={restrictInfo ? -1 : undefined}
              prefetch={restrictInfo ? false : undefined}
              onClick={restrictInfo ? (event) => event.preventDefault() : undefined}
            >
              {managed ? (
                <ConversationAvatar
                  id={id}
                  name={name}
                  photo={summary.photo}
                  photoLoading={<ConversationAvatarSkeleton />}
                  className={s.avatar}
                />
              ) : (
                <span className={s.avatarSlot}>
                  <ProfileAvatar
                    name={name}
                    photo={summary.otherParticipant?.profilePhoto}
                    photoLoading={<ConversationAvatarSkeleton />}
                    className={s.avatar}
                  />
                </span>
              )}
              <div className={uiClass(s.identityText)}>
                <h1>
                  <bdi dir="auto">{name}</bdi>
                </h1>
                {conversation.type === 'Direct' && summary.otherParticipant && (
                  <PresenceIndicator
                    userId={summary.otherParticipant.userId}
                    variant="label"
                    fallbackLabel={uiText.text_8f421b73047d}
                    pendingLabel={<ConversationStatusSkeleton />}
                  />
                )}
                {(conversation.type !== 'Direct' || !summary.otherParticipant) && (
                  <span className={uiClass(s.identitySubtitle)}>
                    {conversation.type === 'Direct'
                      ? uiText.text_8f421b73047d
                      : conversation.type === 'Saved'
                        ? uiText.text_c8d071ed9a9d
                        : conversation.type === 'Channel'
                          ? uiText.text_2db356b462dd
                          : uiText.text_774668d4acc7}
                  </span>
                )}
                <OfficialBadge summary={summary} compact />
              </div>
            </Link>
            <div className={s.headerActions}>
              {restrictInfo ? (
                <>
                  <span className={s.headerPlaceholder} aria-hidden="true">
                    <Search size={22} />
                  </span>
                  <span className={s.headerPlaceholder} aria-hidden="true">
                    <MoreHorizontal size={22} />
                  </span>
                </>
              ) : (
                <>
                  <Button asChild size="icon" variant="ghost">
                    <Link
                      href={`/personal/messages/${id}/media?library=messages`}
                      aria-label={uiText.messengerPdf.searchConversation}
                    >
                      <Search size={22} />
                    </Link>
                  </Button>
                  <ConversationActions summary={summary} managed={managed} messages={messages} />
                </>
              )}
            </div>
          </header>
        }
        {messages.some((message) => message.isPinned && !message.isDeleted) && (
          <Link className={s.pinnedMessage} href={`/personal/messages/${id}/media?library=pins`}>
            <Pin size={14} />
            <span>
              {messages.find((message) => message.isPinned && !message.isDeleted)?.text ||
                uiText.messengerPdf.pins}
            </span>
          </Link>
        )}
        <CreationReceipt
          participants={metadata.data?.participants ?? []}
          targets={
            metadata.data?.initialTargets?.length
              ? metadata.data.initialTargets
              : (cache.getQueryData([
                  'personal',
                  session.user.id,
                  cacheScope,
                  'creation-receipt',
                  id,
                ]) ?? [])
          }
        />
        <div className={uiClass(s.scope)}>
          <Building2 size={14} />
          {conversation.scope === 'Personal'
            ? uiText.text_25d5b2def6af
            : (summary?.organization?.organizationName ?? uiText.text_7298890ac877)}
        </div>
        {focusSequence && (
          <Link className={s.pinnedMessage} href={'/personal/messages/' + id}>
            {uiText.messengerPdf.latestMessages}
          </Link>
        )}
        <div
          className={uiClass(s.history)}
          ref={scroller}
          onScroll={() => {
            const node = scroller.current;
            if (node) {
              if (history.isFetchingNextPage) rememberHistoryPosition();
              nearBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 100;
              setAtBottom(node.scrollHeight - node.scrollTop - node.clientHeight < 24);
            }
          }}
          aria-label={uiText.text_d27b9667efd9}
          aria-busy={history.isPending}
          data-chat-history
          tabIndex={0}
        >
          {history.isPending ? (
            <ConversationHistorySkeleton />
          ) : history.isError && !history.data ? (
            <ErrorState error={history.error} onRetry={() => void history.refetch()} />
          ) : (
            <>
              {history.isError && (
                <ErrorState error={history.error} onRetry={() => void history.refetch()} />
              )}
              {history.hasNextPage && (
                <Button
                  className={uiClass(s.older)}
                  variant="outline"
                  disabled={history.isFetchingNextPage}
                  onClick={() => {
                    rememberHistoryPosition();
                    void history.fetchNextPage();
                  }}
                >
                  {history.isFetchingNextPage ? uiText.text_80516c4adbbe : uiText.text_14411b1e6c7b}
                </Button>
              )}
              {!history.isError &&
                !messages.length &&
                !localMessages.acknowledged.length &&
                !localMessages.pending.length && (
                  <section
                    className={uiClass(s.startConversation)}
                    aria-label={uiText.text_4ca85a23d967}
                  >
                    {managed ? (
                      <ConversationAvatar
                        id={id}
                        name={name}
                        photo={summary.photo}
                        className={s.avatar}
                      />
                    ) : (
                      <ProfileAvatar
                        name={name}
                        photo={
                          conversation.type === 'Direct'
                            ? summary.otherParticipant?.profilePhoto
                            : undefined
                        }
                        className={uiClass(s.avatar)}
                      />
                    )}
                    <h2>{name}</h2>
                    <p>
                      {conversation.type === 'Saved'
                        ? uiText.text_f8b315b8d51e
                        : uiText.text_95aa33dd2c6c}
                    </p>
                    {metadata.data && conversationCapability(metadata.data, 'canManageMembers') && (
                      <AddConversationMember value={metadata.data} />
                    )}
                    {metadata.data && conversationCapability(metadata.data, 'canManageInvites') && (
                      <Button asChild variant="outline">
                        <Link href={`/personal/messages/${id}/invites`}>
                          {uiText.v5Product.inviteLinksTitle}
                        </Link>
                      </Button>
                    )}
                    <Button asChild variant="ghost">
                      <Link href={`/personal/messages/${id}/info`}>{uiText.text_ea3d101400ed}</Link>
                    </Button>
                  </section>
                )}
              {messages.map((message, index) => {
                const own = message.senderUserId === session.user.id;
                return (
                  <Fragment key={message.messageId}>
                    {(index === 0 ||
                      date(messages[index - 1].sentAtUtc) !== date(message.sentAtUtc)) && (
                      <p className={uiClass(s.dayDivider)}>
                        {date(message.sentAtUtc) === date(new Date().toISOString())
                          ? uiText.text_9a8e4bfdd18e
                          : date(message.sentAtUtc)}
                      </p>
                    )}
                    {unreadBoundary.current !== null &&
                      message.sequence >= unreadBoundary.current &&
                      (index === 0 || messages[index - 1].sequence < unreadBoundary.current) && (
                        <p className={s.unreadDivider}>{uiText.messengerPdf.newMessages}</p>
                      )}
                    <MessageBubble
                      message={message}
                      canForward={canForwardMessage(message, conversation, writable)}
                      own={own}
                      sender={
                        message.originKind === 'System' && !message.academicActivity
                          ? undefined
                          : message.sender
                      }
                      meta={
                        <div className={uiClass(s.messageMeta)}>
                          <time title={date(message.sentAtUtc, true)}>
                            {messageTime(message.sentAtUtc)}
                            {message.isEdited ? uiText.text_d1260a2bc5bc : ''}
                          </time>
                          {own &&
                            (peerRead !== null &&
                            peerRead !== undefined &&
                            peerRead >= message.sequence ? (
                              <CheckCheck
                                className={uiClass(s.readTick)}
                                size={16}
                                aria-label={uiText.text_bb4316d764c2}
                              />
                            ) : (
                              <Check size={15} aria-label={uiText.text_d2bf2d21c42a} />
                            ))}
                        </div>
                      }
                      sequence={message.sequence}
                      text={message.isDeleted ? null : message.text}
                      onEdit={
                        message.originKind !== 'System' && own && writable
                          ? () => {
                              setEditing({ message, text: message.text ?? '' });
                              setReply(null);
                              requestAnimationFrame(() => composer.current?.focus());
                            }
                          : undefined
                      }
                      onDelete={
                        (own || canManageMessages) && writable
                          ? async () => {
                              await applyMutation(message, 'delete');
                              return true;
                            }
                          : undefined
                      }
                      onTogglePin={
                        canPin
                          ? async () => {
                              await applyMutation(message, message.isPinned ? 'unpin' : 'pin');
                            }
                          : undefined
                      }
                      onRestoreFocus={() => composer.current?.focus()}
                      onReply={
                        !message.isDeleted && writable
                          ? () => {
                              setReply(message);
                              composer.current?.focus();
                            }
                          : undefined
                      }
                    >
                      {message.reply && <blockquote>{visibleReply(message.reply)}</blockquote>}
                      {!message.isDeleted &&
                      message.originKind === 'System' &&
                      message.academicActivity ? (
                        <AcademicActivity message={message} summary={summary} onRefresh={refresh} />
                      ) : !message.isDeleted &&
                        (message.kind === 'Poll' || message.kind === 'Checklist') ? (
                        <RichMessage
                          message={message}
                          canManage={
                            message.senderUserId === session.user.id ||
                            conversation.effectiveCapabilities?.canManageMessages === true
                          }
                        />
                      ) : (
                        (message.isDeleted || message.text || !message.attachments.length) && (
                          <MessageText
                            mentions={message.isDeleted ? [] : message.mentions}
                            text={
                              message.isDeleted
                                ? uiText.text_105c4ade8a0f
                                : (message.text ??
                                  (message.attachments.length
                                    ? uiText.text_03049af97fa6
                                    : message.kind === 'Poll'
                                      ? uiText.text_dc81ca4bc376
                                      : message.kind === 'Checklist'
                                        ? uiText.text_b769871263a6
                                        : uiText.text_a5fc55f1f6ee))
                            }
                          />
                        )
                      )}
                      {!message.isDeleted && message.attachments.length > 0 && (
                        <div
                          className={uiClass(s.attachments)}
                          data-gallery={
                            message.attachments.length > 1 &&
                            message.attachments.every((asset) =>
                              asset.contentType.startsWith('image/'),
                            )
                              ? true
                              : undefined
                          }
                        >
                          {message.attachments.map((asset) => (
                            <MessageAttachment
                              key={asset.fileAssetId}
                              asset={asset}
                              conversationId={id}
                            />
                          ))}
                        </div>
                      )}
                    </MessageBubble>
                  </Fragment>
                );
              })}
              {localMessages.acknowledged.map((item) => (
                <article
                  key={item.receipt.clientMessageId}
                  className={uiClass(`${s.bubble} ${s.own} ${managed ? s.feedMessage : ''}`)}
                  data-message-state="confirmed"
                >
                  <MessageBody sender={localAuthor}>
                    <p dir="auto">{item.text}</p>
                    <AttachmentSummary attachments={item.attachments} />
                    <div className={uiClass(s.messageMeta)}>
                      <time title={date(item.receipt.sentAtUtc, true)}>
                        {messageTime(item.receipt.sentAtUtc)}
                      </time>
                      <Check size={15} aria-label={uiText.text_d2bf2d21c42a} />
                    </div>
                  </MessageBody>
                </article>
              ))}
              {localMessages.pending.map((message) => (
                <article
                  key={message.id}
                  className={uiClass(
                    `${s.bubble} ${s.own} ${managed ? s.feedMessage : ''} ${sending === message.id ? '' : s.pending}`,
                  )}
                  data-message-state={sending === message.id ? 'sending' : 'unconfirmed'}
                >
                  <MessageBody sender={localAuthor}>
                    <p dir="auto">{message.command.text}</p>
                    <AttachmentSummary attachments={message.attachments} />
                    {message.errorCode === 'MESSAGE_SAFETY_REVIEW_REQUIRED' &&
                      !!message.attachments?.length &&
                      sending !== message.id && (
                        <MessageMediaReview
                          conversationId={id}
                          attachments={message.attachments}
                          disabled={!!sending || !canMedia || !enabled}
                          onSend={() => sendReviewed(message)}
                        />
                      )}
                    {sending === message.id ? (
                      <div className={uiClass(s.messageMeta)}>
                        <time>{messageTime(message.createdAt)}</time>
                        <Clock size={14} aria-label={uiText.text_53bf8bd91a86} />
                      </div>
                    ) : message.errorCode !== 'MESSAGE_SAFETY_REVIEW_REQUIRED' ||
                      !message.attachments?.length ? (
                      <small className={uiClass(s.localStatus)}>
                        {message.error ?? uiText.text_1ec80fd5a1e8}
                      </small>
                    ) : null}
                    {sending !== message.id && (
                      <div className={uiClass(s.pendingActions)}>
                        {message.errorCode !== 'MESSAGE_SAFETY_REVIEW_REQUIRED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={
                              !!sending ||
                              !writable ||
                              message.state === 'rejected' ||
                              message.retryable === false ||
                              (!!message.retryAt && message.retryAt > now)
                            }
                            onClick={() => void transmit(message)}
                          >
                            {uiText.text_c46b279861d2}
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => void refresh()}>
                          {uiText.text_bdf647a61e01}
                        </Button>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="ghost">
                              {uiText.text_fbe57107fa7a}
                            </Button>
                          </DialogTrigger>
                          <DialogContent
                            title={uiText.text_13071319d8cf}
                            description={uiText.text_707149982ab3}
                          >
                            <Button
                              variant="destructive"
                              onClick={() =>
                                void personalMessageQueue
                                  .remove(message.id)
                                  .then(loadPending)
                                  .catch(setError)
                              }
                            >
                              {uiText.text_984e98b25e78}
                            </Button>
                          </DialogContent>
                        </Dialog>
                      </div>
                    )}
                  </MessageBody>
                </article>
              ))}
              <div ref={bottom} />
            </>
          )}
        </div>
        <div ref={composerRegion} className={uiClass(s.composerArea)} data-chat-composer-area>
          {writable && needsRestriction && restriction.isError && (
            <div className={uiClass(s.mediaPermissionError)} role="status">
              {uiText.text_917b9bf81a8b}
              <button onClick={() => void restriction.refetch()}>{uiText.text_41c9d368bbac}</button>
            </div>
          )}
          {!!error && (
            <div className={uiClass(s.sendError)} role="alert">
              {error instanceof Error ? error.message : uiText.text_ee786ae11865}
            </div>
          )}
          {!!readError && (
            <button
              className={uiClass(s.readRetry)}
              onClick={() => void markRead(lastReadAttempt.current)}
            >
              {uiText.text_0ac3a64e7697}
            </button>
          )}
          {editing && (
            <div className={s.reply}>
              <span>
                <strong>{uiText.messengerPdf.editMessage}</strong>
                <small>{editing.message.text}</small>
              </span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={!draftReady || mutationBusy}
                aria-label={uiText.messengerPdf.cancelEdit}
                onClick={() => {
                  setEditing(null);
                  setError(undefined);
                  composer.current?.focus();
                }}
              >
                <X size={16} />
              </Button>
            </div>
          )}
          {reply && (
            <div className={uiClass(s.reply)}>
              <ArrowUpLeft size={18} />
              <span>
                <strong>
                  {currentReply
                    ? uiText.text_690c0f7da867 + currentReply.sender.displayName
                    : uiText.text_a6340bbd29bf}
                </strong>
                <small>
                  {!currentReply
                    ? uiText.text_1ca12aac9cb5
                    : currentReply.isDeleted
                      ? uiText.text_a50a7cb6d955
                      : currentReply.text || uiText.text_9b48d3d38fcb}
                </small>
              </span>
              <Button
                size="icon"
                variant="ghost"
                aria-label={uiText.text_9a9aac0aea02}
                onClick={() => setReply(null)}
              >
                <X size={17} />
              </Button>
            </div>
          )}
          {writable && (!history.isError || history.data) ? (
            <Composer
              layout="wrapped"
              className={uiClass(s.composer)}
              dir="rtl"
              data-ui="composer"
              onSubmit={(event) => {
                event.preventDefault();
                void submitComposer();
              }}
            >
              <AttachmentPicker
                conversationId={id}
                toolsEnabled={draftReady && writable && !sending && !editing}
                disabled={!draftReady || !canMedia || !!sending || !!editing}
                caption={draft}
                onSend={send}
              >
                {(record) => (
                  <>
                    <div className={uiClass(s.composeInput)}>
                      {mentions.panel}
                      <ComposerField
                        {...mentions.inputProps}
                        ref={composerRef}
                        dir="rtl"
                        aria-label={uiText.text_8b2fcc6817d9}
                        rows={1}
                        enterKeyHint="enter"
                        value={inputText}
                        disabled={!draftReady || mutationBusy}
                        onChange={(event) =>
                          editing
                            ? setEditing({ ...editing, text: event.target.value })
                            : mentions.change(event.target.value, event.target.selectionStart)
                        }
                        onKeyDown={(event) => {
                          mentions.keyDown(event);
                        }}
                      />
                    </div>
                    <ComposerEmoji
                      room
                      textarea={composer}
                      disabled={!draftReady || mutationBusy || !!sending}
                      onChange={(value, caret) => {
                        if (editing) setEditing({ ...editing, text: value });
                        else mentions.change(value, caret);
                      }}
                    />
                    {!editing && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        disabled={!canMedia || !!sending}
                        aria-label={uiText.v6Ui.voiceRecord}
                        onClick={record}
                      >
                        <Mic size={21} />
                      </Button>
                    )}
                    <ScheduledSendButton
                      id={id}
                      text={inputText}
                      scheduleDisabled={!!editing}
                      className={uiClass(s.send)}
                      disabled={
                        !draftReady ||
                        !!sending ||
                        mutationBusy ||
                        (!inputText.trim() && !editing?.message.attachments.length)
                      }
                    >
                      <ComposerSendIcon />
                    </ScheduledSendButton>
                  </>
                )}
              </AttachmentPicker>
            </Composer>
          ) : showComposerSkeleton ? (
            <ConversationComposerSkeleton />
          ) : (
            <p className={uiClass(s.readOnly)}>{uiText.text_afacfaf1253c}</p>
          )}
        </div>
      </section>
      <aside
        className={uiClass(s.inspector)}
        data-chat-context
        aria-label={uiText.v5Product.context}
      >
        <div className={uiClass(s.contextTag)}>
          <PanelRight size={16} />
          {uiText.v5Product.context}
        </div>
        <h2>
          {conversation.scope === 'Personal'
            ? uiText.v5Product.conversations
            : summary.organization?.organizationName || uiText.text_7298890ac877}
        </h2>
        <p>
          {conversation.scope === 'Personal' ? uiText.text_d034f3bcfe7f : uiText.text_7298890ac877}{' '}
          · {session.user.displayName}
        </p>
        <dl>
          <div>
            <dt>{name}</dt>
            <dd>
              {conversation.type === 'Direct'
                ? uiText.text_8f421b73047d
                : conversation.type === 'Saved'
                  ? uiText.text_c8d071ed9a9d
                  : conversation.type === 'Channel'
                    ? uiText.text_2db356b462dd
                    : uiText.text_774668d4acc7}
            </dd>
          </div>
          {managed && metadata.data ? (
            <>
              <div>
                <dt>{uiText.text_841155a2a14a}</dt>
                <dd>
                  {metadata.data.status === 'Active'
                    ? uiText.text_a3fa2a3ffcb9
                    : uiText.text_1c83101a8251}
                </dd>
              </div>
              <div>
                <dt>{uiText.text_c013d6520838}</dt>
                <dd>
                  {number(
                    metadata.data.participants.filter((item) => item.status === 'Active').length,
                  )}
                </dd>
              </div>
            </>
          ) : null}
          {managed && (
            <div>
              <dt>{uiText.text_d2e8c7886801}</dt>
              <dd>
                {membership ? conversationRoleLabels[membership.role] : uiText.text_5749a86140fa}
              </dd>
            </div>
          )}
        </dl>
        <p>{uiText.v5Product.contextBackPolicy}</p>
      </aside>
    </>
  );
}

function CreationReceipt({
  targets,
  participants,
}: {
  targets: components['schemas']['ConversationInitialTargetResult'][];
  participants: components['schemas']['ConversationParticipantResult'][];
}) {
  const uiText = useInterfaceCopy(interfaceCopyForCreationReceipt2);

  if (!targets.length) return null;
  const current = currentInitialTargets(targets, participants);
  const pending = current.filter((target) => target.outcome === 'InvitationPending'),
    added = current.filter((target) => target.outcome === 'Added').length,
    unavailable = targets.filter((target) => target.outcome === 'NotAvailable').length;
  return (
    <section className={uiClass(s.readOnly)} aria-label={uiText.text_18e4bfbdd46c} role="status">
      {pending.length > 0 && (
        <p>
          {pending.length.toLocaleString('fa-IR')}
          {uiText.text_5d9847e7a6c5} {uiText.messagingInvitations.pendingCreatorExplanation}
        </p>
      )}
      {pending.map(
        (target, index) =>
          target.invitationExpiresAtUtc && (
            <small key={index}>
              {uiText.text_5ab557da3fac}
              {(index + 1).toLocaleString('fa-IR')}
              {uiText.text_e7ac0786668e} {date(target.invitationExpiresAtUtc, true)}{' '}
            </small>
          ),
      )}
      {added > 0 && (
        <p>
          {added.toLocaleString('fa-IR')}
          {uiText.text_f08f6d214f82}
        </p>
      )}
      {unavailable > 0 && (
        <p>
          {uiText.text_dc08253feac0}
          {unavailable.toLocaleString('fa-IR')}
          {uiText.text_259d82026478}
        </p>
      )}
    </section>
  );
}
