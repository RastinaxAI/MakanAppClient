'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { useId, useRef, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { SquarePen, Files, Layers, Info, ChevronDown, ChevronLeft } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { Input } from '@/components/ui/input';

import { RecentConversations } from './recent-conversations';
import { PanelAction, PanelActions } from '@/components/ui/panel-actions';
import type { useAssistantHistory } from './history';
import { sourceAiSelectable, sourceIsProcessing } from '../sources/model';
import type { AssistantSourceChoice, useAssistantSources } from '../sources/assistant-connection';
import s from './context-panel.module.css';
import { uiClass } from '@/components/ui/classes';
import { useI18n } from '@/content/i18n';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAssistantContextPanel = {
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
  onPrompts?: () => void;
  onAllHistory: () => void;
  onAdd: () => void;
  onBrowse: () => void;
  sourceChoicesOpen: boolean;
  onSourceChoices: () => void;
  onProcessingSource: (id: string) => void;
  onOptions: () => void;
  onStatus: () => void;
  close?: ReactNode;
  collapseControl?: ReactNode;
  history: ReturnType<typeof useAssistantHistory>;
  historyPage: boolean;
  sourcesPage: boolean;
  conversationId: string | null;
  onHistorySelect: (id: string) => void;
};
export function AssistantContextPanel({
  library,
  selected,
  onChange,
  disabled,
  onNew,
  onPrompts,
  onAllHistory,
  onAdd,
  onBrowse,
  onOptions,
  sourceChoicesOpen,
  onSourceChoices,
  onProcessingSource,
  onStatus,
  close,
  collapseControl,
  history,
  historyPage,
  sourcesPage,
  conversationId,
  onHistorySelect,
}: Props) {
  const {
    v103Ui: t,
    v102Ui,
    v7Ui,
    aiIntegration,
  } = useInterfaceCopy(interfaceCopyForAssistantContextPanel);

  const { t: copy } = useI18n();
  const invalid = library.isError;
  const choicesId = useId();

  return (
    <div className={s.panel} data-assistant-context-panel data-drawer={!!close || undefined}>
      <div className={s.heading}>
        <h2>{close ? copy('nav.assistant') : copy('client.assistantThreads')}</h2>
        {close ?? collapseControl}
      </div>
      <div className={s.panelScroll}>
        <section hidden={sourceChoicesOpen} className={s.history} aria-label={v102Ui.history}>
          <h3 className={s.strip}>{copy('client.recent')}</h3>
          <RecentConversations
            history={history}
            compactMenu={!!close || historyPage}
            selected={conversationId}
            disabled={disabled}
            onSelect={onHistorySelect}
          />
        </section>
        <Button
          variant="ghost"
          className={s.shortcut}
          onClick={onAllHistory}
          aria-current={historyPage ? 'page' : undefined}
        >
          <span>{copy('client.allThreads')}</span>
          <ChevronLeft size={18} />
        </Button>
        <section
          className={s.sources}
          id={choicesId}
          hidden={!sourceChoicesOpen}
          aria-label={v7Ui.sources}
        >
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
                <p>
                  {library.error instanceof Error ? library.error.message : t.sourceUnavailable}
                </p>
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
              if (!ready && sourceIsProcessing(source)) {
                return (
                  <button
                    type="button"
                    key={source.sourceId}
                    className={s.source}
                    data-source-processing={source.sourceId}
                    onClick={() => onProcessingSource(source.sourceId)}
                  >
                    <FigmaIcon name="v103-file" size={20} />
                    <span className={s.copy}>
                      <strong>
                        <bdi dir="auto">{source.title}</bdi>
                      </strong>
                      <small>{t.sourcePending}</small>
                    </span>
                    <ChevronLeft size={18} />
                  </button>
                );
              }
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
                  : t.sourceUnavailable;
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
                      disabled={
                        disabled || invalid || !ready || (!checked && selected.length >= 32)
                      }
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
        {onPrompts && (sourceChoicesOpen || close) && (
          <Button variant="ghost" className={s.shortcut} onClick={onPrompts}>
            <FigmaIcon name="v103-sparkles" size={22} />
            <span>{t.prompts}</span>
          </Button>
        )}
      </div>
      <div className={s.shortcuts}>
        <div className={s.sourceActions}>
          <Button
            variant="ghost"
            className={s.shortcut}
            onClick={onBrowse}
            aria-current={sourcesPage ? 'page' : undefined}
          >
            <Files size={23} />
            <span>{copy('client.mySources')}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={s.quickSelect}
            onClick={onSourceChoices}
            data-source-toggle
            aria-controls={choicesId}
            aria-expanded={sourceChoicesOpen}
            aria-label={copy('client.selectSources')}
            title={copy('client.selectSources')}
          >
            <ChevronDown size={18} />
          </Button>
        </div>
        <Button variant="ghost" className={s.shortcut} onClick={onOptions}>
          <Layers size={23} />
          <span>{copy('client.assistantContext')}</span>
          <ChevronLeft size={18} />
        </Button>
        <Button variant="ghost" className={s.shortcut} onClick={onStatus}>
          <Info size={23} />
          <span>{copy('client.serviceStatus')}</span>
          <ChevronLeft size={18} />
        </Button>
      </div>
      <PanelActions>
        <PanelAction
          id="assistant-new"
          label={t.newConversation}
          icon={<SquarePen size={22} aria-hidden="true" />}
          onClick={onNew}
          disabled={disabled}
        />
      </PanelActions>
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
