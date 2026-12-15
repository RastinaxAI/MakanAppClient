'use client';
import { useEffect, useState } from 'react';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { adaptiveUi } from '@/content/fa';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ui/confirm-action';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MoreHorizontal, Search } from '@/components/ui/icons';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { ErrorState } from '@/components/ui/states';
import { useViewState } from '@/components/hooks/use-view-state';
import { usePersonal } from '../provider';
import { useResourceCommand } from '../use-resource-command';
import { Field } from '../school/shared';
import { useHistoryDirectory, useRecentSummaries, type useAssistantHistory } from './history';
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
  const [submittedSearch, setSubmittedSearch] = useState(search.trim());
  useEffect(() => {
    const timer = window.setTimeout(() => setSubmittedSearch(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);
  const searching = submittedSearch !== search.trim();
  const directory = useHistoryDirectory(
    history.scope,
    history.ready && !searching,
    submittedSearch,
    compactMenu ? 2 : 12,
  );
  const legacy = directory.data?.pages[0] === null;
  const term = submittedSearch.normalize('NFKC').toLocaleLowerCase(locale);
  const refs = legacy
    ? history.references.slice(0, compactMenu ? 2 : term ? searchLimit : limit)
    : [];
  const summaries = useRecentSummaries(refs);
  const complete = summaries.every((item) => !item.isPending);
  useEffect(() => {
    if (legacy && term && complete && searchLimit < history.references.length)
      setSearchLimit((count) => count + 4);
  }, [legacy, term, complete, searchLimit, history.references.length]);
  const rows = legacy
    ? refs.flatMap((ref, index) => {
        const summary = summaries[index];
        if (
          term &&
          ![summary.data?.title, summary.data?.preview].some((value) =>
            value?.normalize('NFKC').toLocaleLowerCase(locale).includes(term),
          )
        )
          return [];
        return [
          {
            id: ref.id,
            updatedAt: ref.updatedAt,
            title: summary.data?.title,
            preview: summary.isError ? t('client.historyReadFailed') : summary.data?.preview,
            pending: summary.isPending,
          },
        ];
      })
    : [
        ...new Map(
          directory.data?.pages.flatMap(
            (page) =>
              page?.items.map(
                (item) =>
                  [
                    item.conversationId,
                    {
                      id: item.conversationId,
                      updatedAt: Date.parse(item.updatedAtUtc),
                      title: item.title,
                      preview: undefined,
                      pending: false,
                    },
                  ] as const,
              ) ?? [],
          ),
        ).values(),
      ];
  const day = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' });
  const time = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const now = new Date();
  const previousDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const scopeLabel = legacy ? labels.historyDevice : t('release.serverHistory');
  const loading = directory.isPending || searching;
  let lastDay = '';
  return (
    <div className={s.recent} data-assistant-history-list>
      {full ? (
        <p className={s.historyScope}>{scopeLabel}</p>
      ) : (
        <span className={s.srOnly}>{scopeLabel}</span>
      )}
      {!compactMenu && (
        <label className={s.search}>
          <Search size={20} aria-hidden="true" />
          <input
            aria-label={t('client.threadSearch')}
            placeholder={t('client.threadSearch')}
            value={search}
            maxLength={160}
            data-assistant-control="history-search"
            onChange={(e) => {
              setSearch(e.target.value);
              if (!e.target.value.trim()) setSearchLimit(4);
            }}
          />
        </label>
      )}
      {directory.isError && (
        <ErrorState error={directory.error} onRetry={() => void directory.refetch()} />
      )}
      {loading && <LoadingSkeleton count={2} />}
      {!loading &&
        rows.map(({ id, updatedAt, title, preview, pending }) => {
          const date = updatedAt ? day.format(updatedAt) : t('client.earlier');
          const group =
            date === day.format(now)
              ? t('client.todayShort')
              : date === day.format(previousDay)
                ? t('client.yesterday')
                : date;
          const heading = full && group !== lastDay;
          lastDay = group;
          const label = title?.trim() || t('client.conversation');
          return pending ? (
            <div key={id}>
              {heading && <h3 className={s.strip}>{group}</h3>}
              <LoadingSkeleton count={1} announce={false} />
            </div>
          ) : (
            <div key={id}>
              {heading && <h3 className={s.strip}>{group}</h3>}
              <div className={s.historyEntry}>
                <button
                  type="button"
                  className={s.historyRow}
                  data-recent-id={id}
                  data-assistant-control={'thread-' + id}
                  disabled={disabled}
                  aria-current={id === selected ? 'page' : undefined}
                  onClick={() => onSelect(id)}
                >
                  <span className={s.initial} aria-hidden="true">
                    {Array.from(label)[0]}
                  </span>
                  <span className={s.threadCopy}>
                    <strong>
                      <bdi>{label}</bdi>
                    </strong>
                    {preview && (
                      <small>
                        <bdi>{preview}</bdi>
                      </small>
                    )}
                  </span>
                  {!!updatedAt && (
                    <time dateTime={new Date(updatedAt).toISOString()}>
                      {time.format(updatedAt)}
                    </time>
                  )}
                </button>
                {!legacy && full && (
                  <HistorySettings
                    id={id}
                    title={title ?? ''}
                    disabled={disabled}
                    onDeleted={() => {
                      history.forget(id);
                      void directory.refetch();
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      {!complete && (
        <span className={s.srOnly} role="status">
          {t('common.loading')}
        </span>
      )}
      {!loading &&
      !rows.length &&
      legacy &&
      term &&
      (!complete || searchLimit < history.references.length) ? (
        <LoadingSkeleton count={2} announce={complete} />
      ) : (
        !loading &&
        !rows.length &&
        !directory.isError && (
          <p role="status">
            {term
              ? summaries.some((item) => item.isError)
                ? t('client.historyReadFailed')
                : t('scopedSearch.noResults')
              : t('client.noRecent')}
          </p>
        )
      )}
      {!compactMenu && legacy && !term && refs.length < history.references.length && (
        <Button variant="ghost" onClick={() => setLimit((n) => n + 12)}>
          {t('client.moreThreads')}
        </Button>
      )}
      {!compactMenu && !loading && directory.hasNextPage && (
        <Button
          variant="ghost"
          disabled={directory.isFetchingNextPage}
          onClick={() => void directory.fetchNextPage()}
        >
          {t('client.moreThreads')}
        </Button>
      )}
    </div>
  );
}

function HistorySettings({
  id,
  title,
  disabled,
  onDeleted,
}: {
  id: string;
  title: string;
  disabled: boolean;
  onDeleted: () => void;
}) {
  const { t } = useI18n();
  const { call } = usePersonal();
  const path = '/api/v1/ai/conversations/' + id;
  const rename = useResourceCommand('assistant-title:' + id);
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState(title);
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (disabled || rename.busy) return;
        if (value) {
          rename.clearFeedback();
          setLabel(title);
        }
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t('release.manageThread')}
          disabled={disabled}
        >
          <MoreHorizontal size={20} aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent title={t('release.manageThread')}>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (disabled || rename.busy || !label.trim() || label.trim() === title) return;
            if (
              await rename.run(
                path + '/title',
                { title: label.trim() },
                { method: 'PUT', expectedStatus: 204 },
              )
            )
              setOpen(false);
          }}
        >
          <Field label={t('release.threadTitle')}>
            <Input
              required
              maxLength={160}
              value={label}
              disabled={disabled || rename.busy}
              onChange={(event) => setLabel(event.target.value)}
            />
          </Field>
          <Button
            type="submit"
            disabled={disabled || rename.busy || !label.trim() || label.trim() === title}
          >
            {t('release.renameThread')}
          </Button>
          {rename.feedback}
        </form>
        <ConfirmAction
          title={t('release.deleteThread')}
          description={t('release.deleteThreadDescription')}
          trigger={t('release.deleteThread')}
          disabled={disabled || rename.busy}
          destructive
          onConfirm={async () => {
            await call(path, { method: 'DELETE', expectedStatus: 204 });
            setOpen(false);
            onDeleted();
            return true;
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
