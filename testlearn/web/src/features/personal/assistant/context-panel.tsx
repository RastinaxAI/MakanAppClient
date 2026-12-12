'use client';

import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { v103Ui } from '@/content/fa';
import { Button } from '@/components/ui/button';
import {
  ClipboardList,
  CreditCard,
  Files,
  GraduationCap,
  History,
  Layers,
  Sparkles,
} from '@/components/ui/icons';
import type { useAssistantHistory } from './history';
import { RecentConversations } from './recent-conversations';
import type { AssistantView } from './navigation';
import s from './context-panel.module.css';

type Destination = 'history' | 'prompts' | 'sources' | 'context' | 'studio' | 'status';
type Props = {
  view: AssistantView;
  onNavigate: (view: Destination) => void;
  onNew: () => void;
  history: ReturnType<typeof useAssistantHistory>;
  conversationId: string | null;
  onHistorySelect: (id: string) => void;
  disabled: boolean;
  directory?: boolean;
};

export function AssistantContextPanel({
  view,
  onNavigate,
  onNew,
  history,
  conversationId,
  onHistorySelect,
  disabled,
  directory,
}: Props) {
  const { t } = useI18n();
  const { v103Ui: copy } = useInterfaceCopy({ v103Ui });
  const primary = [
    { view: 'history', label: t('client.allThreads'), icon: History },
    { view: 'prompts', label: t('assistantRoutes.prepared'), icon: ClipboardList },
  ] as const;
  const secondary = [
    { view: 'sources', label: t('client.mySources'), icon: Files },
    { view: 'context', label: t('assistantRoutes.context'), icon: Layers },
    { view: 'studio', label: t('assistantRoutes.tools'), icon: GraduationCap },
    { view: 'status', label: t('assistantRoutes.service'), icon: CreditCard },
  ] as const;
  const current =
    view === 'add-source' || view === 'source-status' || view === 'source'
      ? 'sources'
      : view === 'payer'
        ? 'status'
        : view;
  function option({
    view: destination,
    label,
    icon: Icon,
  }: (typeof primary | typeof secondary)[number]) {
    return (
      <Button
        key={destination}
        variant="ghost"
        className={s.shortcut}
        aria-current={current === destination ? 'page' : undefined}
        data-assistant-control={destination}
        onClick={() => onNavigate(destination)}
      >
        <Icon size={20} aria-hidden="true" />
        <span>{label}</span>
      </Button>
    );
  }
  return (
    <div className={s.panel} data-assistant-context-panel data-directory={directory || undefined}>
      {!directory && (
        <div className={s.identity}>
          <span>
            <Sparkles size={22} aria-hidden="true" />
          </span>
          <strong>{copy.title}</strong>
        </div>
      )}
      <div className={s.panelScroll}>
        <Button className={s.newConversation} onClick={onNew} data-assistant-control="new">
          {copy.newConversation}
        </Button>
        <nav aria-label={t('assistantRoutes.menu')}>{primary.map(option)}</nav>
        <section className={s.history} aria-label={t('client.recent')}>
          <h2 className={s.strip}>{t('client.recent')}</h2>
          <RecentConversations
            history={history}
            compactMenu
            selected={conversationId}
            disabled={disabled}
            onSelect={onHistorySelect}
          />
        </section>
      </div>
      <nav className={s.shortcuts} aria-label={t('assistantRoutes.context')}>
        {secondary.map(option)}
      </nav>
    </div>
  );
}
