'use client';

import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  FlaskConical,
  Paperclip,
  Smile,
  Sparkles,
} from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Composer, ComposerSendIcon } from '@/components/ui/composer';
import { ProductPageHeader } from '@/components/layout/product-page';
import { LoadingRegion, LoadingSkeleton, ShimmerShape } from '@/components/ui/loading-skeleton';
import { useI18n } from '@/content/i18n';
import s from './workspace.module.css';

const ideas = [
  { id: 'concept', icon: FlaskConical },
  { id: 'plan', icon: CalendarDays },
] as const;

export function AssistantStarter({
  pending,
  onChoose,
}: {
  pending: boolean;
  onChoose?: (id: (typeof ideas)[number]['id'], label: string, text: string) => void;
}) {
  const { t } = useI18n();
  return (
    <section className={s.startHint} data-assistant-start-hint>
      <span className={s.starterIcon}>
        <Sparkles size={24} aria-hidden="true" />
      </span>
      <h2>{t('assistantRoutes.learn')}</h2>
      <p>{t('assistantRoutes.learnHint')}</p>
      {pending ? (
        <LoadingRegion className={s.starterPrompts}>
          <div
            className={s.starterLoading}
            data-loading-shimmer="assistant-starter"
            aria-hidden="true"
          >
            {ideas.map(({ id, icon: Icon }) => (
              <div key={id} className={s.starterRow}>
                <span className={s.ideaIcon}>
                  <Icon size={21} />
                </span>
                <span className={s.ideaText}>
                  <ShimmerShape className={s.starterLine} />
                </span>
              </div>
            ))}
          </div>
        </LoadingRegion>
      ) : (
        <div className={s.starterPrompts}>
          {ideas.map(({ id, icon: Icon }) => {
            const label = t(`assistantRoutes.${id}`);
            return (
              <button
                type="button"
                className={s.starterRow}
                key={id}
                data-assistant-control={id}
                onClick={() => onChoose?.(id, label, t(`assistantRoutes.${id}Question`))}
              >
                <span className={s.ideaIcon}>
                  <Icon size={21} aria-hidden="true" />
                </span>
                <span className={s.ideaText}>
                  <strong>{label}</strong>
                  <small>{t(`assistantRoutes.${id}Hint`)}</small>
                </span>
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function AssistantLoadingWorkspace({ conversation }: { conversation: boolean }) {
  const { t } = useI18n();
  return (
    <div className={s.workspace} data-assistant-workspace-root>
      <aside className={s.contextPane} aria-hidden="true">
        <LoadingSkeleton count={2} announce={false} />
      </aside>
      <div className={s.chatPane} data-assistant-chat-pane>
        <ProductPageHeader className={s.header} webPage="assistant">
          <h1>{t(conversation ? 'assistantRoutes.chat' : 'nav.assistant')}</h1>
        </ProductPageHeader>
        <div className={s.body}>
          {conversation ? <LoadingSkeleton variant="answer" /> : <AssistantStarter pending />}
        </div>
        <div className={s.composeDock} data-assistant-composer-row>
          <Composer className={s.composer}>
            <Button type="button" disabled size="icon" aria-label={t('assistant.addSource')}>
              <Paperclip size={20} />
            </Button>
            <Button type="button" disabled size="icon" aria-label={t('assistant.previousSources')}>
              <BookOpen size={22} />
            </Button>
            <ShimmerShape className={s.composeSkeleton} />
            <Button type="button" disabled size="icon" aria-label={t('emojiPicker.trigger')}>
              <Smile size={24} />
            </Button>
            <Button
              type="button"
              disabled
              size="icon"
              className={s.send}
              aria-label={t('assistantRoutes.chat')}
            >
              <ComposerSendIcon />
            </Button>
          </Composer>
        </div>
      </div>
    </div>
  );
}
