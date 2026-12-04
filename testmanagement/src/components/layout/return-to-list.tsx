'use client';
import { useSearchParams } from 'next/navigation';
import { useAccess } from '@/features/access-context/provider';
import { safeListReturn } from '@/lib/admin-screens';
export function useListReturn(fallback: string) {
  const search = useSearchParams();
  const { can } = useAccess();
  const from = safeListReturn(search.get('from'), can);
  if (!from) return fallback;
  const [path, query = ''] = from.split('?');
  const params = new URLSearchParams(query);
  const focus = search.get('returnFocus'),
    scroll = Number(search.get('returnScroll'));
  if (focus && /^[\w:-]{1,160}$/.test(focus)) params.set('restoreFocus', focus);
  if (search.has('returnScroll') && Number.isFinite(scroll) && scroll >= 0 && scroll <= 10000000)
    params.set('restoreScroll', String(scroll));
  return path + (params.size ? '?' + params : '');
}
