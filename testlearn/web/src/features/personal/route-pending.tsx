'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppNavigation } from '@/components/navigation/app-navigation';
import { ContextBackLink } from '@/components/navigation/page-back';
import { NotificationLink } from '@/components/navigation/notification-link';
import frame from '@/components/layout/frame.module.css';
import { BrandMark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { ArrowRight } from '@/components/ui/icons';
import { ErrorState } from '@/components/ui/states';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { defaultBackTarget, routes } from '@/config/navigation';
import placeholder from '@/components/ui/loading-shape.module.css';
import { useI18n } from '@/content/i18n';
import {
  InboxChrome,
  InboxCompose,
  InboxNoSelection,
  InboxOptions,
  InboxRowsSkeleton,
} from './messaging/inbox-chrome';
import {
  inboxReturnPath,
  readInboxCriteria,
  selectInboxPreset,
  withInboxCriteria,
  type InboxPreset,
} from './messaging/inbox-model';
import { ProfileHome } from './profile';
import { ProfilePanelHeader } from './profile-frame';
import { ProfilePendingLinks } from './section-navigation';
import inbox from './messaging/inbox.module.css';
import messaging from './messaging/messaging-theme.module.css';
import nav from './section-navigation.module.css';
import s from './shell.module.css';
import { ConversationLoading } from './messaging/conversation-loading';
import { personalLoadingRoute } from './route-loading-model';
import { ExtraHomeLoading } from '@/features/extracurricular/home-loading';
import { SchoolSessionLoading } from './school/dashboard-primitives';
import { AssistantLoadingWorkspace } from './assistant/starter';
import { readAssistantView } from './assistant/navigation';
import { ProfileEditLoading } from './profile-edit-frame';

export function PersonalRoutePending({
  pathname,
  error,
  onRetry,
}: {
  pathname: string;
  error?: unknown;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const search = useSearchParams();
  const pending = personalLoadingRoute(pathname, new URLSearchParams(search));
  const assistantView =
    pending.area === routes.assistant
      ? readAssistantView(search, pathname.endsWith('/studio'))
      : null;
  const profile = pathname === routes.profile;
  const profileEdit = pathname === '/personal/profile/edit';
  const account = pending.area === routes.profile;
  const inboxPage = pathname === routes.messages;
  const messageLayout = inboxPage || pending.room;
  const back = defaultBackTarget(pathname);
  const title =
    pending.area === routes.education
      ? pending.resource === 'classes'
        ? t('client.schoolClasses')
        : pending.resource === 'schedule'
          ? t('client.weekSchedule')
          : t('nav.school')
      : pending.area === routes.extracurricular
        ? t('nav.extra')
        : pending.area === routes.assistant
          ? search.get('view') === 'sources'
            ? t('client.mySources')
            : t('nav.assistant')
          : pending.area === routes.messages
            ? t('nav.messages')
            : pending.resource === 'edit'
              ? t('profile.editInformation')
              : t('nav.profile');
  const router = useRouter();
  const criteria = readInboxCriteria(search);
  const from = inboxReturnPath('/personal/messages?' + search) ?? '/personal/messages';
  function choose(key: InboxPreset) {
    router.push('?' + withInboxCriteria(new URLSearchParams(search), selectInboxPreset(key)), {
      scroll: false,
    });
  }
  return (
    <div className={`v5-product-viewport ${frame.viewport}`}>
      <div
        className={messageLayout ? `${s.shell} ${messaging.theme} ${messaging.shell}` : s.shell}
        data-reference-shell
        data-client-shell
        data-route-pending
        data-main-collapsed
        data-keep-navigation
        data-context-panel={account ? 'account' : undefined}
        data-area={account ? 'profile' : undefined}
        data-chat-open={pending.room || undefined}
      >
        <aside className={s.sidebar}>
          <div className={s.brandRow}>
            <BrandMark size={36} />
          </div>
          <AppNavigation presentation="sidebar" compact onOpenMessages={() => {}} />
        </aside>
        {account && (
          <aside className={`${s.contextPane} ${nav.menu}`} aria-label={t('client.accountPanel')}>
            <header className={nav.identityHeader}>
              <ProfilePanelHeader title={t('nav.profile')} actions />
              {error == null && (
                <div className={nav.identity} aria-hidden="true">
                  <span className={`${s.pendingSidebarAvatar} ${placeholder.shape}`} />
                  <span className={`${s.pendingSidebarName} ${placeholder.shape}`} />
                  <span className={`${s.pendingSidebarRole} ${placeholder.shape}`} />
                </div>
              )}
            </header>
            <ProfilePendingLinks />
          </aside>
        )}
        <div className={s.workspace}>
          {!profile &&
            (!profileEdit || error != null) &&
            (!messageLayout || (pending.room && error != null)) && (
              <header className={s.header} data-pending-header>
                {!pending.isHome && (
                  <Button asChild size="icon" variant="ghost">
                    <ContextBackLink href={back} aria-label={t('common.back')}>
                      <ArrowRight size={22} />
                    </ContextBackLink>
                  </Button>
                )}
                <h1 className={s.headerTitle}>{title}</h1>
                {pending.isHome && pending.area === routes.education && <NotificationLink />}
              </header>
            )}
          <main className={`${s.main} ${messageLayout ? s.messageMain : ''}`} id="personal-content">
            {profile ? (
              <ProfileHome error={error} onRetry={onRetry} />
            ) : inboxPage ? (
              <div
                className={`${inbox.workspace} ${inbox.inboxWorkspace} ${inbox.unselectedWorkspace}`}
                data-inbox-root
              >
                <section className={inbox.sidebar} data-chat-list aria-label={t('nav.messages')}>
                  <div className={inbox.scroll} data-inbox-scroll>
                    <InboxChrome
                      criteria={criteria}
                      onSelect={choose}
                      tools={<InboxOptions returnPath={from} onSelect={choose} disabled />}
                    />
                    {error == null ? (
                      <InboxRowsSkeleton />
                    ) : (
                      <ErrorState error={error} onRetry={onRetry} />
                    )}
                  </div>
                  <InboxCompose from={from} />
                </section>
                <InboxNoSelection />
              </div>
            ) : pending.room && error == null ? (
              <ConversationLoading back={back} />
            ) : profileEdit && error == null ? (
              <ProfileEditLoading />
            ) : error == null && (assistantView === 'home' || assistantView === 'chat') ? (
              <AssistantLoadingWorkspace conversation={assistantView === 'chat'} />
            ) : (
              <div className={s.pendingBody}>
                {error != null ? (
                  <ErrorState error={error} onRetry={onRetry} />
                ) : pending.area === routes.education && pending.isHome ? (
                  <SchoolSessionLoading />
                ) : pending.area === routes.extracurricular &&
                  pending.isHome &&
                  !['requests', 'invitations'].includes(search.get('tab') ?? '') ? (
                  <ExtraHomeLoading />
                ) : (
                  <LoadingSkeleton variant={pending.layout} />
                )}
              </div>
            )}
          </main>
          <div className={s.mobileNav}>
            <AppNavigation presentation="dock" onOpenMessages={() => {}} />
          </div>
        </div>
      </div>
    </div>
  );
}
