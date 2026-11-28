import type { components } from '@/generated/api/schema';
import { officialMetadataMatches } from './official-model';
import { safeAuthReturnPath } from '@/lib/auth-return';
type Summary = components['schemas']['ConversationSummaryResult'];
export type InboxView = 'all' | 'personal' | 'official';
export type InboxFilter = 'All' | 'Direct' | 'Group' | 'Channel' | 'Unread' | 'Archived' | 'Saved';
export type InboxPreset = InboxFilter | 'Official' | 'Personal';
type InboxCriteria = { filter: InboxFilter; view: InboxView };

/** One rail exposes the existing server filter and account-local origin view separately. */
export function selectInboxPreset(key: InboxPreset, current: InboxCriteria): InboxCriteria {
  if (key === 'All') return { filter: 'All', view: 'all' };
  if (key === 'Official')
    return { ...current, view: current.view === 'official' ? 'all' : 'official' };
  if (key === 'Personal')
    return { ...current, view: current.view === 'personal' ? 'all' : 'personal' };
  return { ...current, filter: key };
}
export function inboxPresetActive(key: InboxPreset, current: InboxCriteria) {
  if (key === 'Official') return current.view === 'official';
  if (key === 'Personal') return current.view === 'personal';
  if (key === 'All') return current.filter === 'All' && current.view === 'all';
  return current.filter === key;
}
/** Only a known messaging destination or its actual contacts entry can receive picker returns. */
export function messagingReturnPath(value: string | null) {
  const safe = safeAuthReturnPath(value);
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
