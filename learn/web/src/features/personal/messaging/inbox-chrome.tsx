'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { revealScrollRailItem, useScrollRail } from '@/components/hooks/use-scroll-rail';
import { FigmaIcon } from '@/components/ui/figma-icon';
import {
  Archive,
  Bell,
  Bookmark,
  ChevronLeft,
  FolderOpen,
  Search,
  Settings,
} from '@/components/ui/icons';
import { PanelAction, PanelActions } from '@/components/ui/panel-actions';
import placeholder from '@/components/ui/loading-shape.module.css';
import { uiClass } from '@/components/ui/classes';
import { useI18n } from '@/content/i18n';
import {
  inboxPresetActive,
  newMessagePath,
  type InboxCriteria,
  type InboxPreset,
} from './inbox-model';
import s from './inbox.module.css';
import { MoreHorizontal } from './messenger-icons';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { DataList, DataRow } from '@/components/ui/data-list';
import { ErrorState } from '@/components/ui/states';

const presets = [
  ['All', 'messages.all'],
  ['Direct', 'client.personalChat'],
  ['Group', 'messages.inboxGroups'],
  ['Channel', 'messages.inboxChannels'],
  ['Unread', 'messages.unread'],
  ['Official', 'messages.official'],
] as const;

export function InboxChrome({
  criteria,
  onSelect,
  tools,
  pane,
  controls,
}: {
  criteria: InboxCriteria;
  onSelect: (key: InboxPreset) => void;
  tools: ReactNode;
  pane?: boolean;
  controls?: React.Ref<HTMLDivElement>;
}) {
  const { t } = useI18n();
  const railRef = useRef<HTMLElement>(null);
  const rail = useScrollRail({ horizontalOnly: true });
  const Heading = pane ? 'h2' : 'h1';
  const selected = presets.find(([key]) => inboxPresetActive(key, criteria))?.[0];
  useEffect(() => {
    const current = railRef.current;
    const active = current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (current && active) revealScrollRailItem(current, active);
  }, [selected]);
  return (
    <div className={s.fixedControls} ref={controls}>
      <header className={s.header} role="banner" data-inbox-header>
        <button
          type="button"
          className={s.tool}
          aria-label={t('messages.inboxArchive')}
          onClick={() => onSelect('Archived')}
        >
          <Archive size={22} aria-hidden="true" />
        </button>
        <Heading className={s.heading}>{t('nav.messages')}</Heading>
        <div className={s.headerActions}>{tools}</div>
      </header>
      <div className={s.notificationRow}>
        <Link className={s.notificationLink} href="/personal/settings/notifications">
          <Bell size={22} aria-hidden="true" />
          <span>{t('client.messageNotifications')}</span>
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className={s.top} data-inbox-controls>
        <nav
          ref={railRef}
          className={s.folders}
          aria-label={t('messages.inboxFiltersLabel')}
          data-conversation-folders
          {...rail}
        >
          {presets.map(([key, label]) => (
            <button
              type="button"
              key={key}
              data-filter-key={key}
              aria-pressed={key === selected}
              onClick={() => onSelect(key)}
            >
              {t(label)}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function InboxCompose({ from }: { from: string }) {
  const { t } = useI18n();
  return (
    <PanelActions overlay="left" className={s.compose}>
      <PanelAction
        id="compose"
        href={newMessagePath(from)}
        icon={<FigmaIcon name="inbox-compose" size={24} />}
        label={t('messages.newMessageAction')}
      />
    </PanelActions>
  );
}

export function InboxRowsSkeleton() {
  const { t } = useI18n();
  return (
    <>
      <span className={uiClass('sr-only')} role="status">
        {t('common.loading')}
      </span>
      <div className={s.inboxCard} data-inbox-skeleton aria-hidden="true">
        {Array.from({ length: 13 }, (_, index) => (
          <div className={s.itemContainer} key={index}>
            <div className={s.chatItem}>
              <span className={`${s.skeletonAvatar} ${placeholder.shape}`} />
              <span className={s.chatSummary}>
                <span className={`${s.skeletonName} ${placeholder.shape}`} />
                <span className={`${s.skeletonPreview} ${placeholder.shape}`} />
              </span>
              <span className={`${s.skeletonTime} ${placeholder.shape}`} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function InboxOptions({
  returnPath,
  onSelect,
  openSaved,
  invitations,
  disabled = false,
}: {
  returnPath: string;
  onSelect: (key: InboxPreset) => void;
  openSaved?: (signal: AbortSignal) => Promise<void>;
  invitations?: ReactNode;
  disabled?: boolean;
}) {
  const { t: copy } = useI18n();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedError, setSavedError] = useState<unknown>();
  const savedRequest = useRef<AbortController | null>(null);
  useEffect(() => () => savedRequest.current?.abort(), []);
  function changeOptions(open: boolean) {
    setOptionsOpen(open);
    if (!open) {
      savedRequest.current?.abort();
      savedRequest.current = null;
      setSaving(false);
      setSavedError(undefined);
    }
  }
  async function visitSaved() {
    if (!openSaved || savedRequest.current) return;
    const controller = new AbortController();
    savedRequest.current = controller;
    setSaving(true);
    setSavedError(undefined);
    try {
      await openSaved(controller.signal);
      if (!controller.signal.aborted) changeOptions(false);
    } catch (error) {
      if (!controller.signal.aborted) setSavedError(error);
    } finally {
      if (savedRequest.current === controller) {
        savedRequest.current = null;
        setSaving(false);
      }
    }
  }
  const from = new URLSearchParams({ from: returnPath });
  const optionsLabel = copy('messages.inboxOptions');
  return (
    <div className={s.tools} data-inbox-tools>
      <Dialog open={optionsOpen} onOpenChange={changeOptions}>
        <DialogTrigger asChild>
          <button
            type="button"
            className={s.tool}
            aria-label={optionsLabel}
            title={optionsLabel}
            disabled={disabled}
          >
            <MoreHorizontal className={s.toolIcon} aria-hidden="true" />
          </button>
        </DialogTrigger>
        <DialogContent
          title={optionsLabel}
          scenario="UPD71-MSG-INBOX-MORE"
          className={s.optionsDialog}
        >
          <DataList className={s.optionsList}>
            <DataRow
              title={copy('messages.search')}
              icon={<Search size={20} />}
              href={'/personal/messages?search=1&' + from}
            />
            <DataRow
              title={copy('messages.saved')}
              ariaLabel={copy('messages.saved')}
              description={copy('messages.inboxSavedHint')}
              icon={<Bookmark size={20} />}
              disabled={!openSaved || saving}
              onClick={() => void visitSaved()}
            />
            <DataRow
              title={copy('messages.inboxArchive')}
              ariaLabel={copy('messages.inboxArchive')}
              description={copy('messages.inboxArchiveHint')}
              icon={<Archive size={20} />}
              onClick={() => {
                changeOptions(false);
                onSelect('Archived');
              }}
            />
            <DataRow
              title={copy('messages.inboxFolders')}
              ariaLabel={copy('messages.inboxFolders')}
              description={copy('messages.inboxFoldersHint')}
              icon={<FolderOpen size={20} />}
              href={'/personal/messages/folders?' + from}
            />
            <DataRow
              title={copy('messages.inboxSettings')}
              ariaLabel={copy('messages.inboxSettings')}
              description={copy('messages.inboxSettingsHint')}
              icon={<Settings size={20} />}
              href="/personal/settings/messaging"
            />
          </DataList>
          {savedError != null && (
            <ErrorState error={savedError} onRetry={() => void visitSaved()} />
          )}
        </DialogContent>
      </Dialog>
      {invitations}
    </div>
  );
}

export function InboxNoSelection() {
  const { t } = useI18n();
  return (
    <section className={s.noSelection} data-no-conversation-selected>
      <header className={s.noSelectionHeader}>{t('client.conversation')}</header>
      <div className={s.selectionContent}>
        <img src="/illustrations/conversation-empty.svg" width={240} height={190} alt="" />
        <h2>{t('client.noSelection')}</h2>
        <p>{t('client.noSelectionHint')}</p>
      </div>
    </section>
  );
}
