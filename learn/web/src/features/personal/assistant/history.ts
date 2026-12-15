'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery, useQuery, useQueries, useQueryClient } from '@tanstack/react-query';
import { usePersonal } from '../provider';
import { clientValidator } from '@/lib/api/client-contract';
import { ApiError } from '@/lib/api/errors';
import { aiConversationId } from '@/lib/api/ai-stream';
import type { components } from '@/generated/api/schema';
import { validGuid } from './model';

type Reference = { id: string; scope: string; updatedAt?: number };
type S = components['schemas'];
type History = S['AiConversationHistoryResult'];
type Cursor = S['AiHistoryPosition'];
type Summary = { title: string; preview: string };
type Call = ReturnType<typeof usePersonal>['call'];

function readIndex(key: string): Reference[] {
  try {
    const entries: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (Array.isArray(entries))
      return entries
        .flatMap((entry) =>
          entry && validGuid(entry.id) && typeof entry.scope === 'string'
            ? [
                {
                  id: entry.id as string,
                  scope: entry.scope as string,
                  updatedAt:
                    Number.isFinite(entry.updatedAt) && entry.updatedAt > 0
                      ? (entry.updatedAt as number)
                      : undefined,
                },
              ]
            : [],
        )
        .slice(0, 50);
  } catch {}
  return [];
}
async function readHistory(call: Call, id: string, signal: AbortSignal): Promise<History> {
  const raw = await call<unknown>('/api/v1/ai/conversations/' + id + '/history', {
    signal,
    scope: 'account',
  });
  const parsed = clientValidator({
    $ref: '#/components/schemas/AiConversationHistoryResult',
  }).safeParse(raw);
  if (!parsed.success) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
  const result = parsed.data as History;
  const returned = aiConversationId(result.conversationId);
  if (
    !returned ||
    returned !== aiConversationId(id) ||
    result.turns.length > 20 ||
    result.turns.some(
      (t) => !['user', 'assistant'].includes(t.role.toLowerCase()) || [...t.text].length > 4000,
    ) ||
    result.turns.reduce((n, t) => n + [...t.text].length, 0) > 12000
  )
    throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
  return { ...result, conversationId: returned };
}
function summaryOf(data: History): Summary {
  return {
    title: data.turns.find((t) => t.role.toLowerCase() === 'user')?.text ?? '',
    preview: data.turns.findLast((t) => t.role.toLowerCase() === 'assistant')?.text ?? '',
  };
}
const summaryKey = (account: string, scope: string, id: string) =>
  ['personal', account, 'account', 'assistant-recent-summary', scope, id] as const;
export const historyDirectoryKey = (account: string, revision: string) =>
  ['personal', account, revision, 'assistant-history-directory'] as const;
export const transcriptKey = (account: string, revision: string, scope: string, id: string) =>
  ['personal', account, revision, 'assistant-transcript', scope, id] as const;

const isUnsupported = (error: unknown) =>
  error instanceof ApiError && [404, 405].includes(error.status);

export function useHistoryDirectory(scope: string, ready: boolean, query: string, limit: number) {
  const { session, call } = usePersonal();
  return useInfiniteQuery({
    queryKey: [...historyDirectoryKey(session.user.id, session.revision), scope, query, limit],
    enabled: ready,
    initialPageParam: null as Cursor | null,
    queryFn: async ({ signal, pageParam }): Promise<S['AiHistoryList'] | null> => {
      const position: Record<string, string> = pageParam
        ? { beforeUtc: pageParam.updatedAtUtc, beforeId: pageParam.conversationId }
        : {};
      const path = '/api/v1/ai/conversations';
      try {
        if (query) {
          const body: S['SearchAiHistoryCommand'] = { query, limit, ...position };
          return await call<S['AiHistoryList']>(path + '/search', {
            method: 'POST',
            signal,
            body: JSON.stringify(body),
          });
        }
        return await call<S['AiHistoryList']>(
          path + '?' + new URLSearchParams({ limit: String(limit), ...position }),
          { signal },
        );
      } catch (error) {
        if (!pageParam && isUnsupported(error)) return null;
        throw error;
      }
    },
    getNextPageParam: (last: S['AiHistoryList'] | null) => last?.next ?? undefined,
  });
}

export function useAssistantTranscript(id: string | null, scope: string, ready: boolean) {
  const { session, call } = usePersonal();
  return useInfiniteQuery({
    queryKey: transcriptKey(session.user.id, session.revision, scope, id ?? ''),
    enabled: ready && validGuid(id),
    initialPageParam: null as number | null,
    queryFn: async ({ signal, pageParam }): Promise<S['AiTranscriptPage'] | null> => {
      const search = new URLSearchParams({ limit: '10' });
      if (pageParam !== null) search.set('beforeSequence', String(pageParam));
      try {
        const page = await call<S['AiTranscriptPage']>(
          '/api/v1/ai/conversations/' + id + '/transcript?' + search,
          { signal },
        );
        if (aiConversationId(page.conversationId) !== aiConversationId(id))
          throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        return page;
      } catch (error) {
        if (pageParam === null && isUnsupported(error)) return null;
        throw error;
      }
    },
    getNextPageParam: (last: S['AiTranscriptPage'] | null) => last?.nextBeforeSequence ?? undefined,
  });
}

/** Only IDs, scope and the time of acknowledged activity are persisted on this device. */
export function useAssistantHistory(id: string | null, scope: string, enabled: boolean) {
  const { session, call } = usePersonal();
  const cache = useQueryClient();
  const account = session.user.id;
  const revision = session.revision;
  const key = 'makan:assistant:history-references:' + account;
  const [index, setIndex] = useState<{ key: string; rows: Reference[] }>({ key: '', rows: [] });
  useEffect(() => {
    const refresh = () => setIndex({ key, rows: readIndex(key) });
    refresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);
  const remember = useCallback(
    (value: string, sent?: Summary) => {
      if (!validGuid(value)) return;
      const previous = readIndex(key);
      const found = previous.some((r) => r.id === value && r.scope === scope);
      if (sent)
        cache.setQueryData<Summary>(summaryKey(account, scope, value), (old) => ({
          title: old?.title || sent.title,
          preview: sent.preview,
        }));
      if (found && !sent) return;
      const next = sent
        ? [
            { id: value, scope, updatedAt: Date.now() },
            ...previous.filter((r) => r.id !== value || r.scope !== scope),
          ]
        : [...previous, { id: value, scope }];
      const rows = next.slice(0, 50);
      try {
        localStorage.setItem(key, JSON.stringify(rows));
      } catch {}
      setIndex({ key, rows });
      if (sent) {
        void cache.invalidateQueries({ queryKey: historyDirectoryKey(account, revision) });
        void cache.invalidateQueries({ queryKey: transcriptKey(account, revision, scope, value) });
      }
    },
    [account, cache, key, revision, scope],
  );
  const forget = (value: string) => {
    const rows = readIndex(key).filter((row) => row.id !== value || row.scope !== scope);
    try {
      localStorage.setItem(key, JSON.stringify(rows));
    } catch {}
    setIndex({ key, rows });
    cache.removeQueries({ queryKey: summaryKey(account, scope, value), exact: true });
    cache.removeQueries({ queryKey: transcriptKey(account, revision, scope, value), exact: true });
  };
  const history = useQuery({
    queryKey: ['personal', account, 'account', 'assistant-history', scope, id],
    enabled: enabled && validGuid(id),
    queryFn: ({ signal }) => readHistory(call, id!, signal),
    retry: false,
    staleTime: 'static',
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  useEffect(() => {
    if (!history.data) return;
    cache.setQueryData(
      summaryKey(account, scope, history.data.conversationId),
      summaryOf(history.data),
    );
    remember(history.data.conversationId);
  }, [history.data, account, cache, scope, remember]);
  const references = useMemo(
    () =>
      index.key === key
        ? index.rows
            .filter((r) => r.scope === scope)
            .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
        : [],
    [index, key, scope],
  );
  return { ...history, scope, ready: enabled, references, remember, forget };
}

export function useRecentSummaries(references: Reference[]) {
  const { session, call } = usePersonal();
  return useQueries({
    queries: references.map((r) => ({
      queryKey: summaryKey(session.user.id, r.scope, r.id),
      queryFn: async ({ signal }: { signal: AbortSignal }) =>
        summaryOf(await readHistory(call, r.id, signal)),
      staleTime: 60000,
      retry: false,
      refetchOnWindowFocus: false,
    })),
  });
}
