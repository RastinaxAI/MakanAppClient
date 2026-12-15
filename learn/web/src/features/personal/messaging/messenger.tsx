'use client';
import { useInterfaceCopy } from '@/content/i18n';

import { uiClass } from '@/components/ui/classes';

import { Button } from '@/components/ui/button';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { EmptyFolderState, ErrorState } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { number } from '@/lib/formatting';
import { ApiError } from '@/lib/api/errors';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Bookmark } from '@/components/ui/icons';
import { BellOff, Pin } from './messenger-icons';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ProfileAvatar } from '../profile-photo';
import { ConversationAvatar } from './conversation-photo';
import { usePersonal } from '../provider';
import {
  flattenAccountInbox,
  filterAccountInbox,
  inboxReturnPath,
  messagingReturnPath,
  readInboxCriteria,
  withInboxCriteria,
  selectInboxPreset,
  type InboxCriteria,
  type InboxPreset,
} from './inbox-model';
import { officialMetadataMatches } from './official-model';
import { ConversationItem } from './conversation-item';
import { useConversationSelection } from './selection';
import { useMessagingLive } from './live';
import s from './messenger.module.css';
import t from './messaging-theme.module.css';
import { conversationTitle, messageTime } from './model';
import { isManagedConversation } from './summary';
import {
  accountInboxQuery,
  conversationHistoryQuery,
  conversationSummaryQuery,
  messageFocusSequence,
} from './queries';
import { OfficialBadge } from './official';
import { MessagingInvitationsAction } from './received-invitations';
import { PresenceIndicator } from './conversation-controls';
import { useScrollMemory } from '@/components/navigation/scroll-memory';
import { ConversationLoading } from './conversation-loading';
import { ProductPage } from '@/components/layout/product-page';
import inboxStyle from './inbox.module.css';
import {
  InboxChrome,
  InboxCompose,
  InboxNoSelection,
  InboxOptions,
  InboxRowsSkeleton,
} from './inbox-chrome';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForContextMessenger = {
  navigation_messages: defaultInterfaceCopy.navigation_messages,
  text_16be3d3db4fc: defaultInterfaceCopy.text_16be3d3db4fc,
  text_1e8ff49623b1: defaultInterfaceCopy.text_1e8ff49623b1,
  text_7298890ac877: defaultInterfaceCopy.text_7298890ac877,
  text_80516c4adbbe: defaultInterfaceCopy.text_80516c4adbbe,
  text_8253c0eeba70: defaultInterfaceCopy.text_8253c0eeba70,
  text_9f3597ff2f66: defaultInterfaceCopy.text_9f3597ff2f66,
  text_a300d2d3e7cd: defaultInterfaceCopy.text_a300d2d3e7cd,
  text_bf3af9311de4: defaultInterfaceCopy.text_bf3af9311de4,
  text_c52d80c47859: defaultInterfaceCopy.text_c52d80c47859,
  text_f6aa82db3906: defaultInterfaceCopy.text_f6aa82db3906,
  v6Ui: defaultInterfaceCopy.v6Ui,
};

const ConversationRoom = dynamic(
  () => import('./conversation-room').then((module) => module.ConversationRoom),
  { loading: () => <ConversationLoading /> },
);
const InboxSearch = dynamic(() => import('./inbox-search').then((module) => module.InboxSearch));
export function Messenger({
  conversationId,
  sidebarOnly = false,
}: {
  conversationId?: string;
  sidebarOnly?: boolean;
}) {
  const search = useSearchParams();
  if (!conversationId && !sidebarOnly && search.get('search') === '1') return <InboxSearch />;
  return <ContextMessenger conversationId={conversationId} sidebarOnly={sidebarOnly} />;
}
function ContextMessenger({
  conversationId,
  sidebarOnly,
}: {
  conversationId?: string;
  sidebarOnly: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForContextMessenger);

  const { last, remember } = useConversationSelection();
  const wide = useMediaQuery('(min-width:820px)');
  const roomSidebarVisible = useMediaQuery('(min-width:768px)');
  const showInbox = sidebarOnly || !conversationId || roomSidebarVisible;
  const { session, call } = usePersonal(),
    router = useRouter(),
    search = useSearchParams();
  const criteria = readInboxCriteria(search);
  const { filter, view } = criteria;
  const cache = useQueryClient();
  const { snapshotInterval } = useMessagingLive();
  const inboxSlot = `inbox:${filter}:${view}`;
  const [pageRequest, setPageRequest] = useState<{ slot: string; count: number }>();
  const requestedPages = pageRequest?.slot === inboxSlot ? pageRequest.count : 1;
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const routeParams = new URLSearchParams({ filter });
  if (view !== 'all') routeParams.set('view', view);
  const inboxQuery = accountInboxQuery(session.user.id, filter, (path, signal) =>
    call(path, { signal }),
  );
  const inbox = useInfiniteQuery({
    ...inboxQuery,
    refetchInterval: snapshotInterval,
    enabled: showInbox,
  });
  function retryInbox() {
    if (inbox.error instanceof ApiError && [400, 409].includes(inbox.error.status)) {
      setPageRequest(undefined);
      void cache.resetQueries({
        queryKey: inboxQuery.queryKey,
        exact: true,
      });
    } else void inbox.refetch();
  }
  // A live invalidation may cancel fetchNextPage. Preserve the user's load intent
  // until that page is actually cached; never cancel an active refresh to append it.
  useEffect(() => {
    if (
      showInbox &&
      !inbox.isFetching &&
      !inbox.isError &&
      inbox.hasNextPage &&
      inbox.data &&
      inbox.data.pages.length < requestedPages
    )
      void inbox.fetchNextPage({ cancelRefetch: false });
  }, [inbox, requestedPages, showInbox]);
  const allRows = useMemo(() => flattenAccountInbox(inbox.data?.pages ?? []), [inbox.data]);
  const unavailable = useCallback((id: string) => {
    setHidden((previous) => (previous.has(id) ? previous : new Set([...previous, id])));
  }, []);
  const available = useCallback(
    (id: string) =>
      setHidden((previous) => {
        if (!previous.has(id)) return previous;
        const next = new Set(previous);
        next.delete(id);
        return next;
      }),
    [],
  );
  function update(next: InboxCriteria) {
    const current = window.location.search;
    const params = withInboxCriteria(new URLSearchParams(current), next);
    const nextSearch = '?' + params;
    // The inbox consumes these parameters on the client and already refreshes its account query.
    if (nextSearch !== current)
      window.history.pushState(null, '', nextSearch + window.location.hash);
  }
  const rows = useMemo(
    () =>
      filterAccountInbox(
        allRows.filter(
          (row) => !hidden.has(row.conversationId) && (filter === 'Archived' || !row.isArchived),
        ),
        view,
      ),
    [allRows, filter, hidden, view],
  );
  const offline = inbox.fetchStatus === 'paused' && !inbox.data;
  const keepCachedInbox =
    !!inbox.data &&
    !(inbox.error instanceof ApiError && [401, 403, 404].includes(inbox.error.status));
  const [inlineSelection, setInlineSelection] = useState<{ account: string; id: string }>();
  const remembered = wide && rows.some((row) => row.conversationId === last) ? last : undefined;
  const listOnly = search.get('list') === '1';
  useEffect(() => {
    if (listOnly) setInlineSelection(undefined);
    else if (!sidebarOnly && !conversationId && remembered)
      setInlineSelection({ account: session.user.id, id: remembered });
  }, [listOnly, sidebarOnly, conversationId, remembered, session.user.id]);
  const displayId = sidebarOnly
    ? undefined
    : (conversationId ??
      (wide && !listOnly
        ? inlineSelection?.account === session.user.id
          ? inlineSelection.id
          : remembered
        : undefined));
  const compactSidebar = sidebarOnly || !!displayId || wide;
  const selected = keepCachedInbox
    ? allRows.find((row) => row.conversationId === displayId)
    : undefined;
  const accountId = session.user.id;
  const focusSequence = messageFocusSequence(search.get('sequence'));
  const prefetchPersonalHistory = useCallback(
    (row: components['schemas']['ConversationSummaryResult'], sequence: number | null) => {
      // Managed and official rooms still resolve access before reading their history.
      if (
        row.scope !== 'Personal' ||
        isManagedConversation(row.type) ||
        row.isOfficial ||
        row.official
      )
        return;
      return cache.prefetchInfiniteQuery(
        conversationHistoryQuery(
          accountId,
          'account',
          row.conversationId,
          sequence,
          (path, signal) => call(path, { signal, scope: 'account' }),
        ),
      );
    },
    [accountId, cache, call],
  );
  useEffect(() => {
    if (!displayId || selected) return;
    // A deep link can load personal history while the room's code downloads.
    let active = true;
    void cache
      .fetchQuery(
        conversationSummaryQuery(accountId, displayId, (path, signal) => call(path, { signal })),
      )
      .then((row) => {
        if (active) return prefetchPersonalHistory(row, focusSequence);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [accountId, cache, call, displayId, focusSequence, prefetchPersonalHistory, selected]);
  useEffect(() => {
    if (conversationId && allRows.some((row) => row.conversationId === conversationId))
      remember(conversationId);
  }, [conversationId, allRows, remember]);
  const listStyle = inboxStyle;
  const listScroll = useRef<HTMLDivElement>(null);
  const fixedControls = useRef<HTMLDivElement>(null);
  useScrollMemory(listScroll, showInbox ? inboxSlot : 'room');
  useEffect(() => {
    const scroll = listScroll.current,
      controls = fixedControls.current;
    if (!scroll || !controls) return;
    const measure = () => {
      const height = controls.getBoundingClientRect().height;
      // Large text and short panes must be able to scroll the whole header.
      const pinned = height + 44 <= scroll.clientHeight;
      scroll.toggleAttribute('data-inbox-controls-static', !pinned);
      scroll.style.setProperty('--inbox-controls-height', (pinned ? height : 0) + 'px');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(controls);
    observer.observe(scroll);
    return () => {
      observer.disconnect();
      scroll.style.removeProperty('--inbox-controls-height');
      scroll.removeAttribute('data-inbox-controls-static');
    };
  }, [compactSidebar, showInbox]);
  function prepareConversation(row: components['schemas']['ConversationSummaryResult']) {
    void import('./conversation-room').catch(() => {});
    void prefetchPersonalHistory(row, null);
  }
  const returnPath = inboxReturnPath('/personal/messages?' + search) ?? '/personal/messages';
  function choosePreset(preset: InboxPreset) {
    const next = selectInboxPreset(preset);
    update(next);
  }
  async function openSaved(signal: AbortSignal) {
    const result = await call<components['schemas']['SavedConversationResult']>(
      '/api/v1/conversations/saved',
      { signal, scope: 'account' },
    );
    if (!signal.aborted)
      router.push(
        '/personal/messages/' +
          result.conversationId +
          '?' +
          new URLSearchParams({ from: returnPath }),
      );
  }
  const optionsReturnPath = conversationId
    ? messagingReturnPath('/personal/messages/' + conversationId + '?' + search)
    : returnPath;
  const listTools = (
    <InboxOptions
      returnPath={optionsReturnPath}
      onSelect={choosePreset}
      openSaved={openSaved}
      invitations={
        <MessagingInvitationsAction returnPath={optionsReturnPath} className={inboxStyle.tool} />
      }
    />
  );

  const inboxControls = showInbox && (
    <>
      <div className={inboxStyle.scroll} ref={listScroll} data-inbox-scroll>
        <InboxChrome
          criteria={criteria}
          onSelect={choosePreset}
          tools={listTools}
          pane={compactSidebar && !!displayId}
          controls={fixedControls}
        />
        <div className={uiClass(listStyle.list)}>
          {showInbox && inbox.isError && keepCachedInbox && (
            <ErrorState error={inbox.error} onRetry={retryInbox} />
          )}
          {offline ? (
            <ErrorState error={new ApiError(0, { code: 'NETWORK_ERROR' })} onRetry={retryInbox} />
          ) : inbox.isPending ? (
            <InboxRowsSkeleton />
          ) : inbox.isError && !keepCachedInbox ? (
            <ErrorState error={inbox.error} onRetry={retryInbox} />
          ) : !rows?.length && view !== 'all' && inbox.hasNextPage ? (
            <p className={inboxStyle.filterNotice} role="status">
              {uiText.v6Ui.moreFiltered}
            </p>
          ) : !rows.length && !inbox.isError ? (
            <EmptyFolderState className={inboxStyle.empty} data-inbox-empty />
          ) : (
            <div className={uiClass(listStyle.inboxCard)}>
              {rows.map((row) => (
                <ConversationItem
                  key={row.conversationId}
                  row={row}
                  href={'/personal/messages/' + row.conversationId + '?' + routeParams}
                  onNavigate={() => prepareConversation(row)}
                  selected={row.conversationId === displayId}
                  time={
                    row.lastMessageAtUtc ? <time>{messageTime(row.lastMessageAtUtc)}</time> : null
                  }
                  status={
                    row.unreadCount > 0 ? (
                      <b
                        className={uiClass(listStyle.unread)}
                        aria-label={number(row.unreadCount) + uiText.text_a300d2d3e7cd}
                      >
                        {number(row.unreadCount)}
                      </b>
                    ) : row.isPinned ? (
                      <Pin size={14} aria-label={uiText.text_c52d80c47859} />
                    ) : null
                  }
                  avatar={(loadPhoto) =>
                    row.type === 'Saved' ? (
                      <span
                        className={uiClass(listStyle.avatar)}
                        aria-label={uiText.text_9f3597ff2f66}
                      >
                        <Bookmark size={28} fill="currentColor" />
                      </span>
                    ) : row.type === 'Group' || row.type === 'Channel' ? (
                      <ConversationAvatar
                        id={row.conversationId}
                        photo={loadPhoto ? row.photo : undefined}
                        name={conversationTitle(row)}
                        className={uiClass(listStyle.avatar)}
                      />
                    ) : (
                      <span className={!sidebarOnly ? listStyle.avatarSlot : undefined}>
                        <ProfileAvatar
                          photo={
                            loadPhoto && row.type === 'Direct'
                              ? row.otherParticipant?.profilePhoto
                              : undefined
                          }
                          name={conversationTitle(row)}
                          className={uiClass(
                            `${listStyle.avatar} ${row.scope === 'Organization' ? listStyle.organizationAvatar : ''}`,
                          )}
                        />
                        {!sidebarOnly && row.otherParticipant && (
                          <PresenceIndicator userId={row.otherParticipant.userId} />
                        )}
                      </span>
                    )
                  }
                >
                  <span className={uiClass(listStyle.chatSummary)}>
                    <span className={uiClass(listStyle.row)}>
                      <strong dir="auto">
                        {conversationTitle(row)} <OfficialBadge summary={row} compact />
                        {row.isMuted && <BellOff size={12} aria-label={uiText.text_16be3d3db4fc} />}
                      </strong>
                    </span>
                    {row.scope === 'Organization' && !officialMetadataMatches(row) && (
                      <small className={uiClass(listStyle.orgLabel)}>
                        <Building2 size={12} />
                        {row.organization?.organizationName ?? uiText.text_7298890ac877}
                      </small>
                    )}
                    <span className={uiClass(listStyle.row)}>
                      <span className={uiClass(listStyle.preview)} data-message-preview>
                        {officialMetadataMatches(row) && row.official!.displayLabel + ' · '}
                        {row.lastMessagePreview ?? uiText.text_8253c0eeba70}
                      </span>
                    </span>
                  </span>
                </ConversationItem>
              ))}
            </div>
          )}
          {showInbox && inbox.hasNextPage && (
            <div className={uiClass(listStyle.paging)}>
              <Button
                variant="ghost"
                disabled={inbox.isFetchingNextPage}
                onClick={() => {
                  // A background refresh must not disable the button between pointer down/up.
                  // Queue the user's intent and append after that refresh has finished.
                  setPageRequest({ slot: inboxSlot, count: (inbox.data?.pages.length ?? 1) + 1 });
                  if (inbox.isError) void inbox.fetchNextPage({ cancelRefetch: false });
                }}
              >
                {inbox.isFetchingNextPage ? uiText.text_80516c4adbbe : uiText.text_1e8ff49623b1}
              </Button>
            </div>
          )}
        </div>
      </div>
      <InboxCompose from={returnPath} />
    </>
  );
  if (sidebarOnly)
    return (
      <section className={inboxStyle.sidebar} data-chat-list aria-label={uiText.text_bf3af9311de4}>
        {inboxControls}
      </section>
    );
  if (!displayId)
    return (
      <ProductPage
        id={filter === 'Unread' ? 'MK-171' : filter === 'Archived' ? 'MK-172' : 'MK-170'}
        title={uiText.navigation_messages}
        subtitle={uiText.v6Ui.personalMessenger}
        back="/personal"
        kind="list"
        layout="messenger"
        header={<></>}
        summary={(inbox.isSuccess || keepCachedInbox ? rows : []).slice(0, 4).map((row) => ({
          label: conversationTitle(row),
          value: row.lastMessagePreview ?? uiText.text_8253c0eeba70,
        }))}
      >
        <div
          className={`${inboxStyle.workspace} ${inboxStyle.inboxWorkspace} ${inboxStyle.unselectedWorkspace}`}
          data-inbox-root
          data-messenger-workspace
        >
          <section
            className={inboxStyle.sidebar}
            data-messenger
            data-chat-list
            aria-label={uiText.text_bf3af9311de4}
          >
            {inboxControls}
          </section>
          <InboxNoSelection />
        </div>
      </ProductPage>
    );
  return (
    <ProductPage
      id="MK-179"
      title={uiText.text_f6aa82db3906}
      back={
        selected?.scope === 'Organization'
          ? '/personal/messages?view=organization'
          : '/personal/messages'
      }
      kind="list"
      layout="messenger"
      header={<></>}
      deep
    >
      <div
        className={uiClass(`${t.theme} ${s.messenger} ${s.activeChat}`)}
        data-messenger
        data-messenger-workspace
      >
        {showInbox && (
          <section
            className={`${s.sidebar} ${inboxStyle.panePadding}`}
            data-chat-list
            aria-label={uiText.text_bf3af9311de4}
          >
            {inboxControls}
          </section>
        )}
        <ConversationRoom
          key={displayId}
          id={displayId}
          summary={selected}
          summaryUpdatedAt={selected ? inbox.dataUpdatedAt : undefined}
          followSummary={!showInbox}
          onUnavailable={unavailable}
          onAvailable={available}
        />
      </div>
    </ProductPage>
  );
}
