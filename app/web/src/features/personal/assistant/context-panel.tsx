'use client';
import { useRef, useState, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { Input } from '@/components/ui/input';
import { v102Ui, v103Ui as t, v7Ui, aiIntegration, adaptiveUi } from '@/content/fa';
import { number } from '@/lib/formatting';
import type { useAssistantHistory } from './history';
import { sourceAiSelectable } from '../sources/model';
import type { AssistantSourceChoice, useAssistantSources } from '../sources/assistant-connection';
import s from './context-panel.module.css';
import { uiClass } from '@/components/v5/classes';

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
  const invalid = library.isError;
  const [search, setSearch] = useState('');
  return (
    <div className={s.panel} data-assistant-context-panel>
      <section className={s.history} aria-label={v102Ui.history}>
        <div className={s.heading}>
          <h2>{v102Ui.history}</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onNew}
            disabled={disabled}
            aria-label={t.newConversation}
          >
            <FigmaIcon name="v103-plus" size={22} />
          </Button>
          {close}
          {collapseControl}
        </div>
        <div className={s.search}>
          <FigmaIcon name="v103-search" size={24} />
          <input
            aria-label={v102Ui.historySearch}
            placeholder={v102Ui.historySearch}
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
                    <span>{label}</span>
                    <FigmaIcon name="history-clock" size={20} />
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
                <span className={s.copy}>
                  <strong dir="auto" title={source.title}>
                    {source.title}
                  </strong>
                  <small dir="auto">
                    {kind} · {status}
                  </small>
                </span>
                <FigmaIcon name="v103-file" size={20} />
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

/** The portal occupies the assistant body; the shared header/navigation stay visible. */
export function AssistantContextDrawer({
  open,
  onOpenChange,
  bounds,
  children,
  returnFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bounds: { top: number; left: number; width: number; height: number };
  children: ReactNode;
  returnFocus: () => void;
}) {
  const origin = useRef<HTMLElement | null>(null);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={s.overlay} style={bounds} />
        <DialogPrimitive.Content
          dir="rtl"
          className={uiClass('scope', s.drawer)}
          style={{
            top: bounds.top,
            left: bounds.left + Math.max(0, bounds.width - 320),
            width: Math.min(bounds.width, 320),
            height: bounds.height,
          }}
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
