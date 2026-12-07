import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import type { InboxFilter } from './inbox-model';
import { findConversationSummary, type ConversationSummary } from './summary';

type InboxPage = components['schemas']['AccountInboxPageResult'];
type HistoryPage = components['schemas']['ConversationMessagePageResult'];
type Read<T> = (path: string, signal: AbortSignal) => Promise<T>;

export function messageFocusSequence(value: string | null) {
  const sequence = Number(value);
  return Number.isSafeInteger(sequence) && sequence > 0 ? sequence : null;
}

export function accountInboxQuery(
  userId: string,
  filter: InboxFilter,
  search: string,
  read: Read<InboxPage>,
) {
  const path = '/api/v1/conversations/account';
  return infiniteQueryOptions({
    queryKey: ['personal', userId, 'account', path, filter, search],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({ Filter: filter, Limit: '30' });
      if (search) params.set('Search', search);
      if (pageParam) params.set('Cursor', pageParam);
      const result = await read(path + '?' + params, signal);
      if (result.hasMore && (!result.nextCursor || result.nextCursor === pageParam))
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      return result;
    },
    getNextPageParam: (last) => (last.hasMore ? (last.nextCursor ?? undefined) : undefined),
    retry: false,
  });
}

export function conversationHistoryQuery(
  userId: string,
  cacheScope: string,
  id: string,
  focusSequence: number | null,
  read: Read<HistoryPage>,
) {
  return infiniteQueryOptions({
    queryKey: ['personal', userId, cacheScope, 'messages', id, focusSequence],
    initialPageParam: focusSequence ? focusSequence + 1 : (null as number | null),
    queryFn: ({ pageParam, signal }) =>
      read(
        '/api/v1/conversations/' +
          id +
          '/messages?' +
          new URLSearchParams({
            limit: '30',
            ...(pageParam === null ? {} : { beforeSequence: String(pageParam) }),
          }),
        signal,
      ),
    getNextPageParam: (last) => last.nextBeforeSequence ?? undefined,
    retry: false,
  });
}

export function conversationSummaryQuery(
  userId: string,
  id: string,
  read: Read<ConversationSummary>,
) {
  return queryOptions({
    queryKey: ['personal', userId, 'account', 'conversation-summary', id],
    queryFn: ({ signal }) => findConversationSummary(id, (path) => read(path, signal), signal),
    retry: false,
  });
}
