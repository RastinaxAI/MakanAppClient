'use client';
import { useEffect, useRef } from 'react';
import { useInfiniteQuery, useQueries } from '@tanstack/react-query';
import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
import { usePersonal } from '../provider';
import { sourceAiSelectable, sourceIsProcessing } from './model';
import { isTransientReadError } from '../read-state';

type S = components['schemas'];
export type AssistantSourceChoice = { id: string; title: string };

/** Catalog membership never implies selection; the server supplies authorized records. */
export function useAssistantSources(
  selected: AssistantSourceChoice[],
  onChange: (items: AssistantSourceChoice[]) => void,
  onInvalidated: () => void,
  disabled: boolean,
) {
  const { call, session, changing } = usePersonal();
  const callbacks = useRef({ onChange, onInvalidated });
  callbacks.current = { onChange, onInvalidated };
  const query = useInfiniteQuery({
    queryKey: ['personal', session.user.id, session.revision, 'assistant-source-library'],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const value = await call<S['SourcePage']>(
        '/api/v1/sources?' + new URLSearchParams({ Page: String(pageParam), PageSize: '20' }),
        { signal },
      );
      if (value.page !== pageParam || value.pageSize < 1 || value.totalCount < 0)
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      return value;
    },
    getNextPageParam: (last) =>
      last.page * last.pageSize < last.totalCount ? last.page + 1 : undefined,
    enabled: !changing,
    refetchOnReconnect: 'always',
    refetchInterval: (current) =>
      current.state.data?.pages.some((page) => page.items.some(sourceIsProcessing)) ? 5000 : false,
  });
  const details = useQueries({
    queries: selected.map((source) => ({
      queryKey: ['personal', session.user.id, session.revision, '/api/v1/sources/' + source.id],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        call<S['EducationalSourceResult']>('/api/v1/sources/' + source.id, { signal }),
      enabled: !changing,
    })),
  });
  const observed = useRef({ details, selected });
  observed.current = { details, selected };
  const stamp = details.map((item) => item.dataUpdatedAt + ':' + item.errorUpdatedAt).join('|');
  const selectedKey = selected.map((item) => item.id).join('|');
  useEffect(() => {
    if (disabled) return;
    const { details, selected } = observed.current;
    const invalid = new Set<string>();
    for (const row of query.data?.pages.flatMap((page) => page.items) ?? [])
      if (!sourceAiSelectable(row)) invalid.add(row.sourceId);
    details.forEach((item, index) => {
      if (
        (item.data && !sourceAiSelectable(item.data)) ||
        (item.isError && item.error instanceof ApiError && [403, 404].includes(item.error.status))
      )
        invalid.add(selected[index].id);
    });
    if (selected.some((item) => invalid.has(item.id))) {
      callbacks.current.onChange(selected.filter((item) => !invalid.has(item.id)));
      callbacks.current.onInvalidated();
    }
  }, [query.data, stamp, selectedKey, disabled]);
  const items = [
    ...new Map(
      [
        ...(!query.isError || isTransientReadError(query.error)
          ? (query.data?.pages.flatMap((page) => page.items) ?? [])
          : []),
        ...details.flatMap((item) =>
          item.data && (!item.isError || isTransientReadError(item.error)) ? [item.data] : [],
        ),
      ].map((item) => [item.sourceId, item]),
    ).values(),
  ];
  async function validateSelection(signal: AbortSignal) {
    const invalid = new Set<string>();
    for (const item of selected) {
      try {
        const source = await call<S['EducationalSourceResult']>('/api/v1/sources/' + item.id, {
          signal,
        });
        if (source.sourceId !== item.id) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        if (!sourceAiSelectable(source)) invalid.add(item.id);
      } catch (error) {
        if (error instanceof ApiError && [403, 404].includes(error.status)) invalid.add(item.id);
        else throw error;
      }
    }
    if (invalid.size) {
      callbacks.current.onChange(selected.filter((item) => !invalid.has(item.id)));
      callbacks.current.onInvalidated();
      // A rejected source never silently turns this into an ungrounded question.
      throw new ApiError(403, { code: 'SOURCE_ACCESS_DENIED' });
    }
  }
  return { ...query, items, validateSelection };
}
