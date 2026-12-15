import type { components } from '@/generated/api/schema';
import { officialMetadataMatches } from './official-model';
import { safeAuthReturnPath } from '@/lib/auth-return';
type Summary = components['schemas']['ConversationSummaryResult'];
export type InboxView = 'all' | 'personal' | 'official';
export type InboxFilter = 'All' | 'Direct' | 'Group' | 'Channel' | 'Unread' | 'Archived' | 'Saved';
export type InboxPreset = InboxFilter | 'Official';
export type InboxCriteria = { filter: InboxFilter; view: InboxView };
const inboxFilters: readonly InboxFilter[] = [
  'All',
  'Direct',
  'Group',
  'Channel',
  'Unread',
  'Archived',
  'Saved',
];

export function readInboxCriteria(params: Pick<URLSearchParams, 'get'>): InboxCriteria {
  const filter = inboxFilters.find((key) => key === params.get('filter')) ?? 'All';
  const view = params.get('view');
  return { filter, view: view === 'personal' || view === 'official' ? view : 'all' };
}

export function selectInboxPreset(key: InboxPreset): InboxCriteria {
  if (key === 'Official') return { filter: 'All', view: 'official' };
  return { filter: key, view: 'all' };
}
export function inboxPresetActive(key: InboxPreset, current: InboxCriteria) {
  if (current.view === 'official') return key === 'Official';
  if (current.view === 'personal') return key === 'Direct';
  return current.filter === key;
}

export function withInboxCriteria(params: URLSearchParams, next: InboxCriteria) {
  params.set('filter', next.filter);
  if (next.view !== 'all') params.set('view', next.view);
  else params.delete('view');
  for (const legacy of ['q', 'search', 'searchIn', 'from']) params.delete(legacy);
  return params;
}

export function inboxReturnPath(value: string | null) {
  const safe = safeAuthReturnPath(value);
  if (!safe) return null;
  const url = new URL(safe, 'https://makan.invalid');
  if (url.pathname !== '/personal/messages') return null;
  const criteria = readInboxCriteria(url.searchParams);
  const params = new URLSearchParams();
  if (url.searchParams.has('filter')) params.set('filter', criteria.filter);
  if (criteria.view !== 'all') params.set('view', criteria.view);
  if (url.searchParams.get('list') === '1') params.set('list', '1');
  return url.pathname + (params.size ? '?' + params : '');
}

export function newMessagePath(from: string | null) {
  return (
    '/personal/messages/new?kind=direct&' +
    new URLSearchParams({
      from: inboxReturnPath(from) ?? '/personal/messages',
    })
  );
}
/** Only a known messaging destination or its actual contacts entry can receive picker returns. */
export function messagingReturnPath(value: string | null) {
  const safe = safeAuthReturnPath(value);
  if (safe?.startsWith('/personal/messages?')) {
    const url = new URL(safe, 'https://makan.invalid');
    if (url.searchParams.get('search') === '1') {
      const base = safeAuthReturnPath(url.searchParams.get('from'));
      const from =
        (base && /^\/personal\/messages\/[0-9a-f-]{36}(?:\?|$)/i.test(base)
          ? base
          : inboxReturnPath(base)) ?? '/personal/messages?list=1';
      const tab = url.searchParams.get('tab');
      const params = new URLSearchParams({ search: '1', from });
      if (tab === 'groups' || tab === 'messages' || tab === 'people') params.set('tab', tab);
      const query = url.searchParams.get('q')?.slice(0, 100);
      if (query) params.set('q', query);
      return url.pathname + '?' + params;
    }
  }
  const inbox = inboxReturnPath(safe);
  if (inbox) return inbox;
  if (safe && /^\/personal\/contacts(?:[?#]|$)/.test(safe)) return safe;
  if (safe && /^\/personal\/messages(?:\/folders|\/[0-9a-f-]{36})?(?:[?#]|$)/i.test(safe))
    return safe;
  return '/personal/messages?list=1';
}
/** A page-local view never replaces or sorts the server's opaque account cursor. */
export function filterAccountInbox(rows: Summary[], view: InboxView) {
  return rows.filter(
    (row) =>
      view === 'all' ||
      (view === 'official'
        ? officialMetadataMatches(row)
        : row.scope === 'Personal' && !row.isOfficial && !row.official),
  );
}
/** Preserve server-wide ordering; opaque cursor pages must never be sorted by the client. */
export function flattenAccountInbox(
  pages: readonly components['schemas']['AccountInboxPageResult'][],
): Summary[] {
  const seen = new Set<string>();
  return pages
    .flatMap((page) => page.items)
    .filter((item) => {
      if (seen.has(item.conversationId)) return false;
      seen.add(item.conversationId);
      return true;
    });
}
