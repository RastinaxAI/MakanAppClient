'use client';
import { useEffect, useState } from 'react';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { adaptiveUi } from '@/content/fa';
import { Button } from '@/components/ui/button';
import { Search } from '@/components/ui/icons';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { useViewState } from '@/components/hooks/use-view-state';
import { usePersonal } from '../provider';
import { useRecentSummaries, type useAssistantHistory } from './history';
import s from './context-panel.module.css';

type Props = {
  history: ReturnType<typeof useAssistantHistory>;
  selected: string | null;
  onSelect: (id: string) => void;
  disabled: boolean;
  full?: boolean;
  compactMenu?: boolean;
};
export function RecentConversations({
  history,
  selected,
  onSelect,
  disabled,
  full = false,
  compactMenu = false,
}: Props) {
  const { t, locale } = useI18n();
  const { session } = usePersonal();
  const { adaptiveUi: labels } = useInterfaceCopy({ adaptiveUi });
  const [search, setSearch] = useViewState(
    'makan:draft:view:' +
      session.user.id +
      ':' +
      session.revision +
      ':assistant-history:' +
      (full ? 'full' : 'recent'),
    '',
    (value): value is string => typeof value === 'string' && value.length <= 200,
  );
  const [limit, setLimit] = useState(full ? 12 : 4),
    [searchLimit, setSearchLimit] = useState(4);
  const term = search.trim().normalize('NFKC').toLocaleLowerCase(locale);
  const refs = history.references.slice(0, compactMenu ? 2 : term ? searchLimit : limit);
  const summaries = useRecentSummaries(refs);
  const complete = summaries.every((item) => !item.isPending);
  useEffect(() => {
    if (term && complete && searchLimit < history.references.length)
      setSearchLimit((count) => count + 4);
  }, [term, complete, searchLimit, history.references.length]);
  const rows = refs
    .map((ref, index) => ({ ref, summary: summaries[index] }))
    .filter(
      ({ summary }) =>
        !term ||
        [summary.data?.title, summary.data?.preview].some((value) =>
          value?.normalize('NFKC').toLocaleLowerCase(locale).includes(term),
        ),
    );
  const day = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' });
  const time = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const now = new Date();
  const previousDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  let lastDay = '';
  return (
    <div className={s.recent} data-assistant-history-list>
      {full ? (
        <p className={s.historyScope}>{labels.historyDevice}</p>
      ) : (
        <span className={s.srOnly}>{labels.historyDevice}</span>
      )}
      {!compactMenu && (
        <label className={s.search}>
          <Search size={20} aria-hidden="true" />
          <input
            aria-label={t('client.threadSearch')}
            placeholder={t('client.threadSearch')}
            value={search}
            maxLength={200}
            data-assistant-control="history-search"
            onChange={(e) => {
              setSearch(e.target.value);
              if (!e.target.value.trim()) setSearchLimit(4);
            }}
          />
        </label>
      )}
      {rows.map(({ ref, summary }) => {
        const date = ref.updatedAt ? day.format(ref.updatedAt) : t('client.earlier');
        const group =
          date === day.format(now)
            ? t('client.todayShort')
            : date === day.format(previousDay)
              ? t('client.yesterday')
              : date;
        const heading = full && group !== lastDay;
        lastDay = group;
        const title = summary.data?.title || t('client.conversation');
        return summary.isPending ? (
          <div key={ref.id}>
            {heading && <h3 className={s.strip}>{group}</h3>}
            <LoadingSkeleton count={1} announce={false} />
          </div>
        ) : (
          <div key={ref.id}>
            {heading && <h3 className={s.strip}>{group}</h3>}
            <button
              type="button"
              className={s.historyRow}
              data-recent-id={ref.id}
              data-assistant-control={'thread-' + ref.id}
              disabled={disabled}
              aria-current={ref.id === selected ? 'page' : undefined}
              onClick={() => onSelect(ref.id)}
            >
              <span className={s.initial} aria-hidden="true">
                {Array.from(title.trim())[0]}
              </span>
              <span className={s.threadCopy}>
                <strong>
                  <bdi>{title}</bdi>
                </strong>
                <small>
                  <bdi>
                    {summary.isError ? t('client.historyReadFailed') : summary.data?.preview}
                  </bdi>
                </small>
              </span>
              {ref.updatedAt && (
                <time dateTime={new Date(ref.updatedAt).toISOString()}>
                  {time.format(ref.updatedAt)}
                </time>
              )}
            </button>
          </div>
        );
      })}
      {!complete && (
        <span className={s.srOnly} role="status">
          {t('common.loading')}
        </span>
      )}
      {!rows.length && term && (!complete || searchLimit < history.references.length) ? (
        <LoadingSkeleton count={2} announce={complete} />
      ) : (
        !rows.length && (
          <p role="status">
            {term
              ? summaries.some((item) => item.isError)
                ? t('client.historyReadFailed')
                : t('scopedSearch.noResults')
              : t('client.noRecent')}
          </p>
        )
      )}
      {!compactMenu && !term && refs.length < history.references.length && (
        <Button variant="ghost" onClick={() => setLimit((n) => n + 12)}>
          {t('client.moreThreads')}
        </Button>
      )}
    </div>
  );
}
