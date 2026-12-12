'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueries, useQueryClient } from '@tanstack/react-query';
import { usePersonal } from '../provider';
import { clientValidator } from '@/lib/api/client-contract';
import { ApiError } from '@/lib/api/errors';
import { aiConversationId } from '@/lib/api/ai-stream';
import type { components } from '@/generated/api/schema';
import { validGuid } from './model';

type Reference = { id: string; scope: string; updatedAt?: number };
type History = components['schemas']['AiConversationHistoryResult'];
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

/** Only IDs, scope and the time of acknowledged activity are persisted on this device. */
export function useAssistantHistory(id: string | null, scope: string, enabled: boolean) {
  const { session, call } = usePersonal();
  const cache = useQueryClient();
  const account = session.user.id;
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
    },
    [account, cache, key, scope],
  );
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
  return { ...history, references, remember };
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
