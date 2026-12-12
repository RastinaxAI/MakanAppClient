'use client';

import { ContextBackLink } from '@/components/navigation/page-back';
import { Button } from '@/components/ui/button';
import { uiClass } from '@/components/ui/classes';
import { ComposerSendIcon } from '@/components/ui/composer';
import { ArrowRight, Mic, MoreHorizontal, Paperclip, Search, Smile } from '@/components/ui/icons';
import { ShimmerShape as Shimmer } from '@/components/ui/loading-skeleton';
import { useI18n } from '@/content/i18n';
import s from './messenger.module.css';

export function ConversationStatusSkeleton() {
  return (
    <span className={s.statusSkeleton} data-chat-loading="status" aria-hidden="true">
      <Shimmer className={s.skeletonStatusLine} />
    </span>
  );
}

export function ConversationAvatarSkeleton() {
  return (
    <span data-chat-loading="avatar">
      <Shimmer className={s.skeletonAvatar} />
    </span>
  );
}

export function ConversationHistorySkeleton() {
  return (
    <div className={s.historySkeleton} data-chat-loading="history" aria-hidden="true">
      <Shimmer className={s.skeletonDate} />
      {['outgoing', 'incoming', 'media', 'outgoing'].map((kind, index) => (
        <div key={index} className={s.skeletonBubble} data-kind={kind}>
          {kind === 'media' ? (
            <>
              <Shimmer className={s.skeletonMedia} />
            </>
          ) : (
            <>
              <Shimmer className={s.skeletonText} />
              <Shimmer className={s.skeletonShortText} />
            </>
          )}
          <Shimmer className={s.skeletonTime} />
        </div>
      ))}
    </div>
  );
}

export function ConversationComposerSkeleton() {
  return (
    <div className={s.composerSkeleton} data-chat-loading="composer" aria-hidden="true">
      <Paperclip size={22} />
      <Shimmer className={s.skeletonDraft} />
      <Smile size={20} />
      <Mic size={20} />
      <span className={s.send}>
        <ComposerSendIcon />
      </span>
    </div>
  );
}

export function ConversationLoadingAnnouncement() {
  const { t } = useI18n();
  return (
    <span className={uiClass('sr-only')} role="status">
      {t('common.loading')}
    </span>
  );
}

export function ConversationLoading({ back = '/personal/messages?list=1' }: { back?: string }) {
  const { t } = useI18n();
  return (
    <section className={s.room} data-message-room>
      <header className={s.roomHeader} data-chat-header>
        <Button asChild size="icon" variant="ghost">
          <ContextBackLink href={back} replace aria-label={t('common.back')}>
            <ArrowRight size={22} />
          </ContextBackLink>
        </Button>
        <div className={s.identity} data-chat-loading="identity" aria-hidden="true">
          <ConversationAvatarSkeleton />
          <div className={s.identityText}>
            <Shimmer className={s.skeletonName} />
            <ConversationStatusSkeleton />
          </div>
        </div>
        <div className={s.headerActions} aria-hidden="true">
          <span className={s.headerPlaceholder}>
            <Search size={22} />
          </span>
          <span className={s.headerPlaceholder}>
            <MoreHorizontal size={22} />
          </span>
        </div>
      </header>
      <div className={s.history}>
        <ConversationHistorySkeleton />
      </div>
      <div className={s.composerArea}>
        <ConversationComposerSkeleton />
      </div>
      <ConversationLoadingAnnouncement />
    </section>
  );
}
