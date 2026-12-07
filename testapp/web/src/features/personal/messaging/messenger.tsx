'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { SearchField } from '@/components/ui/input';

import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import { PanelActions, PanelAction } from '@/components/ui/panel-actions';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { Button } from '@/components/ui/button';
import { ContextBackLink } from '@/components/navigation/page-back';
import { useMediaQuery } from '@/components/hooks/use-media-query';
import { revealScrollRailItem, useScrollRail } from '@/components/hooks/use-scroll-rail';
import { EmptyState, EmptyFolderState, ErrorState, LoadingSkeleton } from '@/components/ui/states';
import type { components } from '@/generated/api/schema';
import { number } from '@/lib/formatting';
import { ApiError } from '@/lib/api/errors';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { DataList, DataRow } from '@/components/ui/data-list';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  Settings,
  Archive,
  Bookmark,
  FolderOpen,
  ChevronRight,
  ChevronLeft,
  Mail,
  Bell,
} from '@/components/ui/icons';
import { MoreHorizontal, BellOff, Pin, Search } from './messenger-icons';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ProfileAvatar } from '../profile-photo';
import { ConversationAvatar } from './conversation-photo';
import { usePersonal, usePersonalApi } from '../provider';
import {
  flattenAccountInbox,
  filterAccountInbox,
  messagingReturnPath,
  inboxPresetActive,
  selectInboxPreset,
  type InboxView,
  type InboxPreset,
} from './inbox-model';
import { officialMetadataMatches } from './official-model';
import { ConversationItem } from './conversation-item';
import type { MessageSearchTab } from './search';
import { useMessagingLive } from './live';
import { useConversationSelection } from './selection';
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
import { PresenceIndicator } from './conversation-controls';
import { MessagingInvitationsAction } from './received-invitations';
import { useScrollMemory } from '@/components/navigation/scroll-memory';
import { ProductPage } from '@/components/layout/product-page';
import inboxStyle from './inbox.module.css';
import { useI18n } from '@/content/i18n';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForContextMessenger = {
  common_back: defaultInterfaceCopy.common_back,
  liveFigmaMessaging: defaultInterfaceCopy.liveFigmaMessaging,
  messengerPdf: defaultInterfaceCopy.messengerPdf,
  navigation_messages: defaultInterfaceCopy.navigation_messages,
  text_16be3d3db4fc: defaultInterfaceCopy.text_16be3d3db4fc,
  text_1e8ff49623b1: defaultInterfaceCopy.text_1e8ff49623b1,
  text_3b6b5e0a1c78: defaultInterfaceCopy.text_3b6b5e0a1c78,
  text_3fb47eb71ac7: defaultInterfaceCopy.text_3fb47eb71ac7,
  text_41f38689a3ef: defaultInterfaceCopy.text_41f38689a3ef,
  text_6f9bc91900c3: defaultInterfaceCopy.text_6f9bc91900c3,
  text_7298890ac877: defaultInterfaceCopy.text_7298890ac877,
  text_7d870c3eb207: defaultInterfaceCopy.text_7d870c3eb207,
  text_80516c4adbbe: defaultInterfaceCopy.text_80516c4adbbe,
  text_8253c0eeba70: defaultInterfaceCopy.text_8253c0eeba70,
  text_9f3597ff2f66: defaultInterfaceCopy.text_9f3597ff2f66,
  text_a300d2d3e7cd: defaultInterfaceCopy.text_a300d2d3e7cd,
  text_a4770d022c38: defaultInterfaceCopy.text_a4770d022c38,
  text_b5159abdeeb1: defaultInterfaceCopy.text_b5159abdeeb1,
  text_bf3af9311de4: defaultInterfaceCopy.text_bf3af9311de4,
  text_c52d80c47859: defaultInterfaceCopy.text_c52d80c47859,
  text_c8acf4fa9c84: defaultInterfaceCopy.text_c8acf4fa9c84,
  text_ce167312e237: defaultInterfaceCopy.text_ce167312e237,
  text_eb844d50a629: defaultInterfaceCopy.text_eb844d50a629,
  text_f6aa82db3906: defaultInterfaceCopy.text_f6aa82db3906,
  text_feab3764e510: defaultInterfaceCopy.text_feab3764e510,
  v6Ui: defaultInterfaceCopy.v6Ui,
  v71Ui: defaultInterfaceCopy.v71Ui,
};

const ConversationRoom = dynamic(
  () => import('./conversation-room').then((module) => module.ConversationRoom),
  { loading: () => <LoadingSkeleton /> },
);
const MessengerSearchResults = dynamic(
  () => import('./search').then((module) => module.MessengerSearchResults),
  { loading: () => <LoadingSkeleton /> },
);

const filterLabels = {
  All: uiText.text_15270886eadd,
  Direct: uiText.text_bb8b8f5b8bfc,
  Group: uiText.text_197ebc70e3d9,
  Channel: uiText.text_028b3c5809be,
  Unread: uiText.text_b3e662eb0f81,
  Archived: uiText.text_332d2faea0e2,
  Saved: uiText.text_7d24bb2778c3,
} as const;
export function Messenger({
  conversationId,
  sidebarOnly = false,
}: {
  conversationId?: string;
  sidebarOnly?: boolean;
}) {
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

  const { t: copy } = useI18n();
  const { last, remember } = useConversationSelection();
  const wide = useMediaQuery('(min-width:820px)');
  const roomSidebarVisible = useMediaQuery('(min-width:768px)');
  const showInbox = sidebarOnly || !conversationId || roomSidebarVisible;
  const live = useMessagingLive();
  const { session, call } = usePersonal(),
    router = useRouter(),
    pathname = usePathname(),
    search = useSearchParams();
  const requested = search.get('filter') ?? 'All';
  const filter = requested in filterLabels ? (requested as keyof typeof filterLabels) : 'All';
  const view: InboxView =
    search.get('view') === 'personal'
      ? 'personal'
      : search.get('view') === 'official'
        ? 'official'
        : 'all';
  const q = (search.get('q') ?? '').slice(0, 100);
  const searchMode =
    showInbox &&
    !sidebarOnly &&
    (search.get('search') === '1' || (!!q && !search.has('filter') && !search.has('view')));
  const searchTarget: MessageSearchTab = [
    'people',
    'groups',
    'messages',
    'pins',
    'media',
    'links',
  ].includes(search.get('searchIn') ?? '')
    ? (search.get('searchIn') as MessageSearchTab)
    : 'people';
  const showConversations = showInbox && !searchMode;
  const [optionsOpen, setOptionsOpen] = useState(false);
  const folders = usePersonalApi<components['schemas']['ChatFolderResult'][]>(
    '/api/v1/messaging/folders',
    { scope: 'account', enabled: showConversations && optionsOpen },
  );
  const folderRail = useScrollRail({ horizontalOnly: true });
  const cache = useQueryClient();
  const [requestedPages, setRequestedPages] = useState(1);
  const [localSearchOpen, setLocalSearchOpen] = useState(false);
  useEffect(() => setRequestedPages(1), [filter, q]);
  const [draft, setDraft] = useState(q),
    [hidden, setHidden] = useState<Set<string>>(() => new Set());
  useEffect(() => setDraft(q), [q]);
  const routeParams = new URLSearchParams({ filter });
  if (view !== 'all') routeParams.set('view', view);
  if (q) routeParams.set('q', q);
  const inboxQuery = accountInboxQuery(session.user.id, filter, q, (path, signal) =>
    call(path, { signal }),
  );
  const inbox = useInfiniteQuery({
    ...inboxQuery,
    refetchInterval: 5000,
    enabled: showConversations,
  });
  function retryInbox() {
    if (inbox.error instanceof ApiError && [400, 409].includes(inbox.error.status)) {
      setRequestedPages(1);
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
      showConversations &&
      !inbox.isFetching &&
      !inbox.isError &&
      inbox.hasNextPage &&
      inbox.data &&
      inbox.data.pages.length < requestedPages
    )
      void inbox.fetchNextPage({ cancelRefetch: false });
  }, [inbox, requestedPages, showConversations]);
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
  function update(nextFilter: typeof filter, nextQuery = q, nextView = view) {
    const next = new URLSearchParams(search);
    next.set('filter', nextFilter);
    if (nextView !== 'all') next.set('view', nextView);
    else next.delete('view');
    if (nextQuery) next.set('q', nextQuery);
    else next.delete('q');
    if (searchMode) {
      next.set('search', '1');
      next.set('searchIn', searchTarget);
      if (search.has('from')) next.set('from', messagingReturnPath(search.get('from')));
    }
    router.push(pathname + '?' + next, { scroll: false });
  }
  function updateSearchTarget(next: MessageSearchTab) {
    const params = new URLSearchParams(search);
    params.set('searchIn', next);
    params.set('search', '1');
    router.push(pathname + '?' + params, { scroll: false });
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
  const compactSidebar = sidebarOnly || !!displayId || (wide && !searchMode);
  const selected = keepCachedInbox
    ? allRows.find((row) => row.conversationId === displayId)
    : undefined;
  const accountId = session.user.id;
  const focusSequence = messageFocusSequence(search.get('sequence'));
  const prefetchPersonalHistory = useCallback(
    (row: components['schemas']['ConversationSummaryResult'], sequence: number | null) => {
      // Managed and official rooms still resolve access before reading their history.
      if (row.scope !== 'Personal' || isManagedConversation(row.type) || row.isOfficial || row.official)
        return;
      return cache.prefetchInfiniteQuery(
        conversationHistoryQuery(accountId, 'account', row.conversationId, sequence, (path, signal) =>
          call(path, { signal, scope: 'account' }),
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
      .fetchQuery(conversationSummaryQuery(accountId, displayId, (path, signal) => call(path, { signal })))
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
  useScrollMemory(
    listScroll,
    showInbox ? `inbox:${filter}:${view}:${q}:${searchMode}:${compactSidebar}` : 'room',
  );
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
  }, [compactSidebar, searchMode, showInbox]);
  const filterRow = useRef<HTMLElement>(null);
  const lastPreset = useRef<string | undefined>(undefined);
  useEffect(() => {
    const rail = filterRow.current;
    if (!rail) return;
    const key =
      lastPreset.current ?? (filter === 'All' && view === 'official' ? 'Official' : filter);
    const selected =
      rail.querySelector<HTMLElement>(`[data-filter-key="${key}"][aria-pressed="true"]`) ??
      rail.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (selected) revealScrollRailItem(rail, selected);
  }, [filter, view, searchMode, searchTarget, compactSidebar, showInbox]);
  function prepareConversation(row: components['schemas']['ConversationSummaryResult']) {
    void import('./conversation-room').catch(() => {});
    void prefetchPersonalHistory(row, null);
  }
  const returnPath = pathname + (search.size ? '?' + search : '');
  const from = new URLSearchParams({ from: returnPath });
  const newMessageHref = '/personal/messages/new?kind=direct&' + from;
  const listTools = showConversations && (
    <div className={inboxStyle.tools} data-inbox-tools>
      <Dialog open={optionsOpen} onOpenChange={setOptionsOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            className={inboxStyle.tool}
            aria-label={uiText.v71Ui.inboxMore}
            title={uiText.v71Ui.inboxMore}
          >
            <MoreHorizontal className={inboxStyle.toolIcon} aria-hidden="true" />
          </button>
        </DialogTrigger>
        <DialogContent
          title={uiText.liveFigmaMessaging.inboxOptions}
          scenario="UPD71-MSG-INBOX-MORE"
        >
          {folders.isError && <ErrorState error={folders.error} onRetry={() => void folders.refetch()} />}
          <DataList>
            <DataRow
              title={copy('messages.invites')}
              icon={<Mail size={20} />}
              href={'/personal/messages/invitations?' + from}
            />
            <DataRow
              title={copy('common.search')}
              icon={<Search size={22} />}
              href={'/personal/messages?' + new URLSearchParams({ search: '1', from: returnPath })}
            />
            {(['Unread', 'Official'] as const).map((key) => (
              <DataRow
                key={key}
                title={key === 'Unread' ? filterLabels.Unread : uiText.v6Ui.officialFilter}
                onClick={() => {
                  setOptionsOpen(false);
                  update(
                    key === 'Unread' ? 'Unread' : 'All',
                    q,
                    key === 'Official' ? 'official' : 'all',
                  );
                }}
              />
            ))}
            {(folders.data ?? []).map((folder) => (
              <DataRow
                key={folder.id}
                title={folder.name}
                icon={<FolderOpen size={19} />}
                href={
                  '/personal/messages/folders?' +
                  new URLSearchParams({ folder: folder.id, from: returnPath })
                }
              />
            ))}
            <DataRow
              title={uiText.text_9f3597ff2f66}
              ariaLabel={uiText.text_9f3597ff2f66}
              description={uiText.liveFigmaMessaging.savedHint}
              icon={<Bookmark size={19} />}
              onClick={() => {
                setOptionsOpen(false);
                update('Saved');
              }}
            />
            <DataRow
              title={uiText.v71Ui.archive}
              ariaLabel={uiText.v71Ui.archive}
              description={uiText.liveFigmaMessaging.archiveHint}
              icon={<Archive size={19} />}
              onClick={() => {
                setOptionsOpen(false);
                update('Archived');
              }}
            />
            <DataRow
              title={uiText.v71Ui.folders}
              ariaLabel={uiText.v71Ui.folders}
              description={uiText.liveFigmaMessaging.foldersHint}
              icon={<FolderOpen size={19} />}
              href={'/personal/messages/folders?' + from}
            />
            <DataRow
              title={uiText.text_feab3764e510}
              ariaLabel={uiText.text_feab3764e510}
              description={uiText.liveFigmaMessaging.preferencesHint}
              icon={<Settings size={19} />}
              href="/personal/settings/messaging"
            />
          </DataList>
        </DialogContent>
      </Dialog>
    </div>
  );
  const compose = !searchMode && (
    <PanelActions overlay="right">
      <PanelAction
        id="contacts"
        href={'/personal/contacts?' + from}
        icon={<FigmaIcon name="inbox-contacts" size={24} />}
        label={copy('client.contacts')}
        secondary
      />
      <PanelAction
        id="compose"
        href={newMessageHref}
        icon={<FigmaIcon name="inbox-compose" size={24} />}
        label={copy('client.newConversation')}
      />
    </PanelActions>
  );
  const presets: { key: InboxPreset; label: string }[] = [
    { key: 'All', label: filterLabels.All },
    { key: 'Direct', label: copy('client.personalChat') },
    { key: 'Group', label: copy('client.groupChat') },
    { key: 'Channel', label: copy('client.channelChat') },
  ];
  const inboxControls = showInbox && (
    <>
      <div className={inboxStyle.scroll} ref={listScroll} data-inbox-scroll>
        <div className={inboxStyle.fixedControls} ref={fixedControls}>
          <header
            className={`${inboxStyle.header} ${!searchMode ? inboxStyle.headerWithInvitations : ''}`}
            role="banner"
            data-inbox-header
          >
            {searchMode ? (
              <>
                <ContextBackLink
                  href={messagingReturnPath(search.get('from'))}
                  className={inboxStyle.tool}
                  aria-label={uiText.common_back}
                >
                  <ChevronRight size={22} aria-hidden="true" />
                </ContextBackLink>
                <h1 className={uiClass('sr-only')}>{uiText.v6Ui.publicSearch}</h1>
                <form
                  className={uiClass(listStyle.search + ' ' + inboxStyle.headerSearch)}
                  role="search"
                  onSubmit={(event) => {
                    event.preventDefault();
                    update(filter, draft.trim());
                  }}
                >
                  <SearchField
                    showEmptyClear
                    aria-label={uiText.text_b5159abdeeb1}
                    placeholder={uiText.v6Ui.mainSearch}
                    maxLength={100}
                    value={draft}
                    autoFocus={searchMode && !q}
                    onChange={(event) => setDraft(event.target.value)}
                    onClear={() => {
                      setDraft('');
                      update(filter, '');
                    }}
                    action={
                      <button
                        type="submit"
                        aria-label={uiText.text_3fb47eb71ac7}
                        className={uiClass(listStyle.searchSubmit)}
                      >
                        <Search size={displayId ? 20 : 19} />
                      </button>
                    }
                  />
                </form>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={inboxStyle.tool}
                  aria-label={uiText.v71Ui.archive}
                  onClick={() => update('Archived')}
                >
                  <Archive size={22} aria-hidden="true" />
                </button>
                <div className={inboxStyle.heading}>
                  {compactSidebar ? (
                    <h2>{copy('nav.messages')}</h2>
                  ) : (
                    <h1>{copy('nav.messages')}</h1>
                  )}
                </div>
                <div className={inboxStyle.headerActions}>
                  <button
                    type="button"
                    className={inboxStyle.tool}
                    aria-label={uiText.liveFigmaMessaging.conversationSearch}
                    aria-expanded={localSearchOpen || !!q}
                    onClick={() => setLocalSearchOpen((v) => !v)}
                  >
                    <Search size={22} aria-hidden="true" />
                  </button>
                  {listTools}
                </div>
              </>
            )}
          </header>
          {!searchMode && (
            <div className={inboxStyle.notificationRow}>
              <Link className={inboxStyle.notificationLink} href="/personal/settings/notifications">
                <Bell size={22} aria-hidden="true" />
                <span>{copy('client.messageNotifications')}</span>
                <ChevronLeft size={18} aria-hidden="true" />
              </Link>
              <MessagingInvitationsAction returnPath={returnPath} className={inboxStyle.tool} />
            </div>
          )}
          <div
            className={`${inboxStyle.top} ${searchMode ? inboxStyle.searchTop : inboxStyle.folderTop}`}
            data-inbox-controls
          >
            {!searchMode && (localSearchOpen || !!q) && (
              <form
                className={listStyle.search}
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  update(filter, draft.trim());
                }}
              >
                <SearchField
                  aria-label={uiText.liveFigmaMessaging.conversationSearch}
                  placeholder={copy('messages.search')}
                  value={draft}
                  maxLength={100}
                  showEmptyClear={false}
                  onChange={(event) => setDraft(event.target.value)}
                  onClear={() => {
                    setDraft('');
                    update(filter, '');
                  }}
                  action={null}
                />
              </form>
            )}
            {
              <nav
                ref={filterRow}
                className={uiClass(searchMode ? listStyle.filter : listStyle.folders)}
                aria-label={uiText.text_6f9bc91900c3}
                data-conversation-folders={!searchMode || undefined}
                {...(!searchMode ? folderRail : {})}
              >
                {searchMode ? (
                  <>
                    {(
                      [
                        'people',
                        'groups',
                        'pins',
                        'media',
                        'links',
                        ...(q ? ['messages'] : []),
                      ] as MessageSearchTab[]
                    ).map((value) => (
                      <button
                        key={value}
                        onClick={() => updateSearchTarget(value)}
                        aria-pressed={searchTarget === value}
                      >
                        {value === 'people'
                          ? uiText.messengerPdf.people
                          : value === 'groups'
                            ? uiText.messengerPdf.group
                            : value === 'pins'
                              ? uiText.messengerPdf.pins
                              : value === 'media'
                                ? uiText.messengerPdf.media
                                : value === 'links'
                                  ? uiText.messengerPdf.links
                                  : uiText.v6Ui.searchMessages}
                      </button>
                    ))}
                  </>
                ) : (
                  presets.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      data-filter-key={preset.key}
                      onClick={() => {
                        const next = selectInboxPreset(preset.key, { filter, view });
                        lastPreset.current = preset.key;
                        if (listScroll.current) listScroll.current.scrollTop = 0;
                        update(next.filter, q, 'all');
                      }}
                      aria-pressed={inboxPresetActive(preset.key, { filter, view })}
                    >
                      {preset.label}
                    </button>
                  ))
                )}
              </nav>
            }
          </div>
        </div>
        <div className={uiClass(listStyle.list)}>
          {searchMode && <MessengerSearchResults query={q} tab={searchTarget} />}
          {showConversations && inbox.isError && keepCachedInbox && (
            <ErrorState error={inbox.error} onRetry={retryInbox} />
          )}
          {!showConversations ? null : inbox.isPending ? (
            <LoadingSkeleton />
          ) : inbox.isError && !keepCachedInbox ? (
            <ErrorState error={inbox.error} onRetry={retryInbox} />
          ) : !rows?.length && view !== 'all' && inbox.hasNextPage ? (
            <p className={inboxStyle.filterNotice} role="status">
              {uiText.v6Ui.moreFiltered}
            </p>
          ) : !rows?.length && !inbox.isError ? (
            q ? (
              <EmptyState title={uiText.text_c8acf4fa9c84} description={uiText.text_eb844d50a629} />
            ) : (
              <EmptyFolderState className={inboxStyle.empty} data-inbox-empty />
            )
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
                >
                  {row.type === 'Saved' ? (
                    <span
                      className={uiClass(listStyle.avatar)}
                      aria-label={uiText.text_9f3597ff2f66}
                    >
                      <Bookmark size={28} fill="currentColor" />
                    </span>
                  ) : row.type === 'Group' || row.type === 'Channel' ? (
                    <ConversationAvatar
                      id={row.conversationId}
                      photo={row.photo}
                      name={conversationTitle(row)}
                      className={uiClass(listStyle.avatar)}
                    />
                  ) : (
                    <span className={!sidebarOnly ? listStyle.avatarSlot : undefined}>
                      <ProfileAvatar
                        photo={
                          row.type === 'Direct' ? row.otherParticipant?.profilePhoto : undefined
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
                  )}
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
          {showConversations && inbox.hasNextPage && (
            <div className={uiClass(listStyle.paging)}>
              <Button
                variant="ghost"
                disabled={inbox.isFetchingNextPage}
                onClick={() => {
                  // A background refresh must not disable the button between pointer down/up.
                  // Queue the user's intent and append after that refresh has finished.
                  setRequestedPages((inbox.data?.pages.length ?? 1) + 1);
                  if (inbox.isError) void inbox.fetchNextPage({ cancelRefetch: false });
                }}
              >
                {inbox.isFetchingNextPage ? uiText.text_80516c4adbbe : uiText.text_1e8ff49623b1}
              </Button>
            </div>
          )}
        </div>
        <span className={uiClass('sr-only')} role="status">
          {inbox.isError
            ? uiText.text_a4770d022c38
            : inbox.isFetching
              ? uiText.text_41f38689a3ef
              : live.state === 'live'
                ? uiText.text_7d870c3eb207
                : live.state === 'connecting'
                  ? uiText.text_3b6b5e0a1c78
                  : uiText.text_ce167312e237}
        </span>
      </div>
      {compose}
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
        id={
          searchMode
            ? 'MSG-02'
            : filter === 'Unread'
              ? 'MK-171'
              : filter === 'Archived'
                ? 'MK-172'
                : 'MK-170'
        }
        title={searchMode ? uiText.v6Ui.publicSearch : uiText.navigation_messages}
        subtitle={uiText.v6Ui.personalMessenger}
        back={searchMode ? messagingReturnPath(search.get('from')) : '/personal'}
        kind="list"
        layout="messenger"
        deep={searchMode}
        headerTools={searchMode ? <></> : listTools}
        header={<></>}
        summary={(inbox.isSuccess || keepCachedInbox ? rows : []).slice(0, 4).map((row) => ({
          label: conversationTitle(row),
          value: row.lastMessagePreview ?? uiText.text_8253c0eeba70,
        }))}
      >
        <div
          className={`${inboxStyle.workspace} ${searchMode ? inboxStyle.searchWorkspace : `${inboxStyle.inboxWorkspace} ${inboxStyle.unselectedWorkspace}`}`}
          data-inbox-root
          data-messenger-workspace
          data-messenger-search={searchMode || undefined}
        >
          <section
            className={inboxStyle.sidebar}
            data-messenger
            data-chat-list
            aria-label={uiText.text_bf3af9311de4}
          >
            {inboxControls}
          </section>
          {!searchMode && (
            <section className={inboxStyle.noSelection} data-no-conversation-selected>
              <header className={inboxStyle.noSelectionHeader}>
                {copy('client.conversation')}
              </header>
              <div className={inboxStyle.selectionContent}>
                <img src="/illustrations/conversation-empty.svg" width={240} height={190} alt="" />
                <h2>{copy('client.noSelection')}</h2>
                <p>{copy('client.noSelectionHint')}</p>
              </div>
            </section>
          )}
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
