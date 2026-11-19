'use client';
import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePersonal } from '../provider';
import { clientValidator } from '@/lib/api/client-contract';
import { ApiError } from '@/lib/api/errors';
import { aiConversationId } from '@/lib/api/ai-stream';
import type { components } from '@/generated/api/schema';
import { validGuid } from './model';

type Reference = { id: string; scope: string };
type History = components['schemas']['AiConversationHistoryResult'];
/** Only server-acknowledged GUID references are local. Message history is always read from the server. */
export function useAssistantHistory(id: string | null, scope: string, enabled: boolean) {
  const { session, call } = usePersonal();
  const key = 'makan:assistant:history-references:' + session.user.id;
  const [references, setReferences] = useState<Reference[]>([]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (Array.isArray(saved))
        setReferences(
          saved
            .filter(
              (r): r is Reference =>
                !!r && typeof r === 'object' && validGuid(r.id) && typeof r.scope === 'string',
            )
            .slice(0, 50),
        );
    } catch {}
  }, [key]);
  const remember = useCallback(
    (value: string) => {
      if (!validGuid(value)) return;
      setReferences((previous) => {
        const next = [{ id: value, scope }, ...previous.filter((r) => r.id !== value)].slice(0, 50);
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [key, scope],
  );
  const history = useQuery({
    queryKey: ['personal', session.user.id, 'account', 'assistant-history', scope, id],
    enabled: enabled && validGuid(id),
    queryFn: async ({ signal }): Promise<History> => {
      const value = await call<unknown>('/api/v1/ai/conversations/' + id + '/history', {
        signal,
        scope: 'account',
      });
      const parsed = clientValidator({
        $ref: '#/components/schemas/AiConversationHistoryResult',
      }).safeParse(value);
      if (!parsed.success) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      const result = parsed.data as History;
      const conversationId = aiConversationId(result.conversationId);
      if (
        !conversationId ||
        conversationId !== aiConversationId(id) ||
        result.turns.length > 20 ||
        result.turns.some(
          (t) => !['user', 'assistant'].includes(t.role.toLowerCase()) || [...t.text].length > 4000,
        ) ||
        result.turns.reduce((sum, t) => sum + [...t.text].length, 0) > 12000
      )
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      return { ...result, conversationId };
    },
    retry: false,
    // This is the opening window. Generic realtime invalidation must not merge
    // new server turns with locally acknowledged turns. Reopen/refetch reads anew.
    staleTime: 'static',
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  useEffect(() => {
    if (history.data) remember(history.data.conversationId);
  }, [history.data, remember]);
  return { ...history, references: references.filter((r) => r.scope === scope), remember };
}
