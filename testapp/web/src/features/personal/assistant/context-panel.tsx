'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { useRef, useState, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { Input } from '@/components/ui/input';

import { number } from '@/lib/formatting';
import type { useAssistantHistory } from './history';
import { sourceAiSelectable } from '../sources/model';
import type { AssistantSourceChoice, useAssistantSources } from '../sources/assistant-connection';
import s from './context-panel.module.css';
import { uiClass } from '@/components/v5/classes';
import { useI18n } from '@/content/i18n';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssistantContextPanel = {
  adaptiveUi: defaultInterfaceCopy.adaptiveUi,
  aiIntegration: defaultInterfaceCopy.aiIntegration,
  v102Ui: defaultInterfaceCopy.v102Ui,
  v103Ui: defaultInterfaceCopy.v103Ui,
  v7Ui: defaultInterfaceCopy.v7Ui,
};
const interfaceCopyForAssistantContextDrawer1 = { v103Ui: defaultInterfaceCopy.v103Ui };

type Props = {
  library: ReturnType<typeof useAssistantSources>;
  selected: AssistantSourceChoice[];
  onChange: (items: AssistantSourceChoice[]) => void;
  disabled: boolean;
  onNew: () => void;
  onAdd: () => void;
  onBrowse: () => void;
  close?: ReactNode;
  collapseControl?: ReactNode;
  history: ReturnType<typeof useAssistantHistory>;
  conversationId: string | null;
  onHistorySelect: (id: string) => void;
};
export function AssistantContextPanel({
  library,
  selected,
  onChange,
  disabled,
  onNew,
  onAdd,
  onBrowse,
  close,
  collapseControl,
  history,
  conversationId,
  onHistorySelect,
}: Props) {
  const {
    v103Ui: t,
    v102Ui,
    adaptiveUi,
    v7Ui,
    aiIntegration,
  } = useInterfaceCopy(interfaceCopyForAssistantContextPanel);

  const { t: copy } = useI18n();
  const invalid = library.isError;
  const [search, setSearch] = useState('');
  return (
    <div className={s.panel} data-assistant-context-panel data-drawer={!!close || undefined}>
      {close && <div className={s.drawerClose}>{close}</div>}
      <section className={s.history} aria-label={v102Ui.history}>
        <div className={s.heading}>
          <h2>{copy('assistant.history')}</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onNew}
            disabled={disabled}
            aria-label={t.newConversation}
          >
            <FigmaIcon name="v103-plus" size={22} />
          </Button>
          {collapseControl}
        </div>
        <div className={s.search}>
          <input
            aria-label={v102Ui.historySearch}
            placeholder={copy('messages.search')}
            disabled={!history.references.length}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className={s.historyScroll} data-assistant-history-list>
          {!history.references.length ? (
            <p role="status">{adaptiveUi.historyEmpty}</p>
          ) : (
            <>
              <p>{adaptiveUi.historyDevice}</p>
              {history.references
                .map((item, index) => ({
                  item,
                  label: adaptiveUi.conversation + ' ' + number(index + 1),
                }))
                .filter((row) => row.label.includes(search.trim()))
                .map(({ item, label }) => (
                  <button
                    type="button"
                    className={s.historyRow}
                    key={item.id}
                    disabled={disabled}
                    aria-current={conversationId === item.id ? 'page' : undefined}
                    aria-label={adaptiveUi.historyOpen + ' ' + label}
                    onClick={() => onHistorySelect(item.id)}
                  >
                    <FigmaIcon name="history-clock" size={24} />
                    <span>{label}</span>
                    <FigmaIcon name="row-chevron" size={18} />
                  </button>
                ))}
            </>
          )}
        </div>
      </section>
      <section className={s.sources} aria-label={v7Ui.sources}>
        <div className={s.heading}>
          <h2>
            <button
              onClick={onBrowse}
              type="button"
              title={t.browseSources}
              aria-label={t.browseSources}
            >
              {v7Ui.sources}
            </button>
          </h2>
          <Button variant="ghost" size="icon" onClick={onAdd} aria-label={t.addSource}>
            <FigmaIcon name="v103-plus" size={22} />
          </Button>
        </div>
        <p className={s.hint}>{t.sourceHint}</p>
        <div className={s.sourceScroll} data-assistant-source-list>
          {library.isPending && <p role="status">{t.sourceLoading}</p>}
          {invalid && (
            <div role="alert" className={s.problem}>
              <p>{library.error instanceof Error ? library.error.message : t.sourceUnavailable}</p>
              <Button variant="outline" size="sm" onClick={() => void library.refetch()}>
                {aiIntegration.retry}
              </Button>
            </div>
          )}
          {!library.isPending && !invalid && !library.items.length && (
            <p role="status">{t.sourcesEmpty}</p>
          )}
          {library.items.map((source) => {
            const checked = selected.some((item) => item.id === source.sourceId);
            const ready = sourceAiSelectable(source);
            const suffix = source.file?.originalFileName?.split('.').pop()?.toUpperCase();
            const kind =
              source.sourceType === 'Image'
                ? t.image
                : suffix && suffix.length <= 8
                  ? suffix
                  : t.file;
            const status = ready
              ? t.sourceReady
              : source.processingStatus === 'Failed'
                ? t.sourceFailed
                : t.sourcePending;
            return (
              <label
                className={s.source}
                key={source.sourceId}
                data-selected={checked || undefined}
              >
                <FigmaIcon name="v103-file" size={20} />
                <span className={s.copy}>
                  <strong title={source.title}>
                    <bdi dir="auto">{source.title}</bdi>
                  </strong>
                  <small>
                    {ready ? (
                      <>
                        {kind} · {status}
                      </>
                    ) : (
                      status
                    )}
                  </small>
                </span>
                <span className={s.checkboxSlot}>
                  <Input
                    type="checkbox"
                    aria-label={t.sourceLabel(source.title, source.file?.originalFileName)}
                    disabled={disabled || invalid || !ready || (!checked && selected.length >= 32)}
                    checked={checked && ready}
                    onChange={(event) =>
                      onChange(
                        event.target.checked
                          ? [...selected, { id: source.sourceId, title: source.title }]
                          : selected.filter((item) => item.id !== source.sourceId),
                      )
                    }
                  />
                </span>
              </label>
            );
          })}
          {library.hasNextPage && (
            <Button
              variant="ghost"
              size="sm"
              disabled={library.isFetchingNextPage}
              onClick={() => void library.fetchNextPage()}
            >
              {t.moreSources}
            </Button>
          )}
        </div>
        <p className={s.footer}>{t.noSourcesNeeded}</p>
      </section>
    </div>
  );
}

/** The compact context uses the viewport drawer from the active SYS06 frames. */
export function AssistantContextDrawer({
  open,
  onOpenChange,
  children,
  returnFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  returnFocus: () => void;
}) {
  const { v103Ui: t } = useInterfaceCopy(interfaceCopyForAssistantContextDrawer1);

  const origin = useRef<HTMLElement | null>(null);
  const { direction } = useI18n();
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={s.overlay} />
        <DialogPrimitive.Content
          dir={direction}
          className={uiClass('scope', s.drawer)}
          onOpenAutoFocus={() => {
            origin.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (origin.current?.isConnected && origin.current.getBoundingClientRect().width)
              origin.current.focus();
            else returnFocus();
          }}
        >
          <DialogPrimitive.Title className={uiClass('sr-only')}>{t.context}</DialogPrimitive.Title>
          <DialogPrimitive.Description className={uiClass('sr-only')}>
            {t.sourceHint}
          </DialogPrimitive.Description>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
