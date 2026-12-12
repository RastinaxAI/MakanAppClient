'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { ScopedSearchAction } from '@/components/ui/scoped-search';
import { sectionLayout } from './section-layout';
import { SchoolMenuDestinations, SectionNavigation } from './section-navigation';
import { SectionMenu, sectionMenuEvent } from './section-menu';
import { SchoolShortcutHistory } from './school/shortcut-history';
import { BrandMark } from '@/components/ui/brand';
import { ClientWorkspacePanel } from './workspace-panel';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogStyleContext,
  WorkspaceDialogContainer,
} from '@/components/ui/dialog';
import { LoadingSkeleton, label } from '@/components/ui/states';
import { isFocusedPage, isMessageRoom, isPrimaryNavigationPage } from '@/config/navigation';
import type { components } from '@/generated/api/schema';
import {
  ChevronDown,
  Bell,
  ChevronRight,
  Settings,
  MoreHorizontal,
  Menu,
  School,
} from '@/components/ui/icons';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useScrollMemory } from '@/components/navigation/scroll-memory';
import s from './shell.module.css';
import frameStyles from '@/components/layout/frame.module.css';
import { usePersonal, usePersonalApi } from './provider';
import { useWorkspaceSnapshot } from './workspace-snapshot';
import { accountInboxQuery } from './messaging/queries';
import { useQueryClient } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
const SchoolContextPicker = dynamic(
  () => import('./workspaces').then((module) => module.SchoolContextPicker),
  { loading: () => <LoadingSkeleton /> },
);
import { useThemePreference } from './theme';
import {
  PageBackProvider,
  usePageBackTarget,
  ContextBackLink,
} from '@/components/navigation/page-back';
import { AppNavigation } from '@/components/navigation/app-navigation';
import { ProductContext } from '@/components/layout/product-page';
import { PageHeadingProvider, usePageHeading } from '@/components/navigation/page-heading';
import messengerTheme from './messaging/messaging-theme.module.css';
import { SidebarLayoutProvider, useSidebarLayout } from '@/components/navigation/sidebar-layout';
import { DesktopSidebarToggle } from '@/components/navigation/sidebar-toggle';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForPersonalShellContent = {
  brand_name: defaultInterfaceCopy.brand_name,
  common_back: defaultInterfaceCopy.common_back,
  navigation_assistant: defaultInterfaceCopy.navigation_assistant,
  navigation_education: defaultInterfaceCopy.navigation_education,
  navigation_messages: defaultInterfaceCopy.navigation_messages,
  navigation_settings: defaultInterfaceCopy.navigation_settings,
  text_016c18389868: defaultInterfaceCopy.text_016c18389868,
  text_05508133d927: defaultInterfaceCopy.text_05508133d927,
  text_0de00f83cacf: defaultInterfaceCopy.text_0de00f83cacf,
  text_10c263e49b58: defaultInterfaceCopy.text_10c263e49b58,
  text_11a6a5d76e76: defaultInterfaceCopy.text_11a6a5d76e76,
  text_1313fa70e766: defaultInterfaceCopy.text_1313fa70e766,
  text_2a93eb7f06ce: defaultInterfaceCopy.text_2a93eb7f06ce,
  text_2cbe62e265bd: defaultInterfaceCopy.text_2cbe62e265bd,
  text_33f4cefcfd71: defaultInterfaceCopy.text_33f4cefcfd71,
  text_34e7820beb9d: defaultInterfaceCopy.text_34e7820beb9d,
  text_3a3510c0ba99: defaultInterfaceCopy.text_3a3510c0ba99,
  text_4f7293cf5780: defaultInterfaceCopy.text_4f7293cf5780,
  text_4fdfc489ee16: defaultInterfaceCopy.text_4fdfc489ee16,
  text_589d5004f227: defaultInterfaceCopy.text_589d5004f227,
  text_6347d5e56150: defaultInterfaceCopy.text_6347d5e56150,
  text_6ddab36198ac: defaultInterfaceCopy.text_6ddab36198ac,
  text_6eccd825a0c4: defaultInterfaceCopy.text_6eccd825a0c4,
  text_7168b7bf2f42: defaultInterfaceCopy.text_7168b7bf2f42,
  text_78887da22764: defaultInterfaceCopy.text_78887da22764,
  text_7c61d113156b: defaultInterfaceCopy.text_7c61d113156b,
  text_7f018872aab1: defaultInterfaceCopy.text_7f018872aab1,
  text_7f941e8233a2: defaultInterfaceCopy.text_7f941e8233a2,
  text_8aa6893911d9: defaultInterfaceCopy.text_8aa6893911d9,
  text_8b4cb595cd35: defaultInterfaceCopy.text_8b4cb595cd35,
  text_8b5bf435319d: defaultInterfaceCopy.text_8b5bf435319d,
  text_9aaef6f3e9c3: defaultInterfaceCopy.text_9aaef6f3e9c3,
  text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3,
  text_ab3c684df5df: defaultInterfaceCopy.text_ab3c684df5df,
  text_ad01ea1c94b6: defaultInterfaceCopy.text_ad01ea1c94b6,
  text_b05e4b9892e2: defaultInterfaceCopy.text_b05e4b9892e2,
  text_b119e3358137: defaultInterfaceCopy.text_b119e3358137,
  text_d034f3bcfe7f: defaultInterfaceCopy.text_d034f3bcfe7f,
  text_d61b3d58a5e7: defaultInterfaceCopy.text_d61b3d58a5e7,
  text_dd307ff5e667: defaultInterfaceCopy.text_dd307ff5e667,
  text_e3ca4bcedb43: defaultInterfaceCopy.text_e3ca4bcedb43,
  text_e8fed4d47d62: defaultInterfaceCopy.text_e8fed4d47d62,
  text_ea58c94d0d26: defaultInterfaceCopy.text_ea58c94d0d26,
  v104Ui: defaultInterfaceCopy.v104Ui,
  v6Ui: defaultInterfaceCopy.v6Ui,
};

export function PersonalShell({ children }: { children: ReactNode }) {
  const { session } = usePersonal();
  const pathname = usePathname();
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const visual = window.visualViewport;
    if (!visual) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const occluded = visual.scale === 1 && visual.height < innerHeight - 80;
        viewport.current?.toggleAttribute('data-keyboard-open', occluded);
        if (occluded) {
          viewport.current?.style.setProperty('--app-viewport-height', `${visual.height}px`);
          document.documentElement.style.setProperty('--app-visual-height', `${visual.height}px`);
        } else {
          viewport.current?.style.removeProperty('--app-viewport-height');
          document.documentElement.style.removeProperty('--app-visual-height');
        }
      });
    };
    visual.addEventListener('resize', update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', update);
    return () => {
      cancelAnimationFrame(frame);
      visual.removeEventListener('resize', update);
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', update);
      document.documentElement.style.removeProperty('--app-visual-height');
      viewport.current?.removeAttribute('data-keyboard-open');
    };
  }, []);
  return (
    <SidebarLayoutProvider key={session.user.id} accountId={session.user.id}>
      <PageBackProvider
        key={session.user.id + ':' + session.context.sessionId}
        namespace={session.user.id + ':' + session.context.sessionId}
      >
        <PageHeadingProvider>
          <div ref={viewport} className={uiClass('v5-product-viewport ' + frameStyles.viewport)}>
            <DialogStyleContext.Provider
              value={
                pathname.startsWith('/personal/messages')
                  ? {
                      content: `${messengerTheme.theme} ${messengerTheme.dialog}`,
                      overlay: messengerTheme.overlay,
                    }
                  : { content: '', overlay: '' }
              }
            >
              <SchoolShortcutHistory>
                <PersonalShellContent>{children}</PersonalShellContent>
              </SchoolShortcutHistory>
            </DialogStyleContext.Provider>
          </div>
        </PageHeadingProvider>
      </PageBackProvider>
    </SidebarLayoutProvider>
  );
}
function PersonalShellContent({ children }: { children: ReactNode }) {
  const uiText = useInterfaceCopy(interfaceCopyForPersonalShellContent);
  const { t } = useI18n();

  const { preferences, toggle, isDesktop } = useSidebarLayout();
  const heading = usePageHeading();
  const backTarget = usePageBackTarget();
  const { session, changing, call } = usePersonal();
  const cache = useQueryClient();
  const pathname = usePathname();
  const search = useSearchParams();
  const mainScroll = useRef<HTMLElement | null>(null);
  const motionPath = useRef(pathname);
  useEffect(() => {
    if (motionPath.current === pathname) return;
    motionPath.current = pathname;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const element = mainScroll.current;
    if (!element?.animate || media.matches || document.documentElement.dataset.motion === 'reduce')
      return;
    const motion = getComputedStyle(element);
    const animation = element.animate([{ opacity: 0.65 }, { opacity: 1 }], {
      duration: parseFloat(motion.getPropertyValue('--motion-normal')) || 240,
      easing: motion.getPropertyValue('--motion-ease').trim() || 'ease-out',
    });
    const cancel = () => animation.cancel();
    media.addEventListener('change', cancel);
    return () => {
      cancel();
      media.removeEventListener('change', cancel);
    };
  }, [pathname]);
  useScrollMemory(mainScroll, 'shell');
  useThemePreference();
  const messageLayout = pathname === '/personal/messages' || isMessageRoom(pathname);
  const messagingPage = pathname.startsWith('/personal/messages/') && search.get('view') !== 'add';
  // Decide before async page data/chunks arrive; these routes render their own header.
  // Join keeps the shared shell header and its existing standalone content.
  const messagingHeaderOwned =
    messageLayout ||
    (pathname.startsWith('/personal/messages/') && pathname !== '/personal/messages/join');
  const educationLayout = pathname.startsWith('/personal/education') || pathname === '/personal';
  const homeSearchScope =
    pathname === '/personal/education' ||
    pathname === '/personal/education/overview' ||
    pathname === '/personal'
      ? 'school'
      : pathname === '/personal/extracurricular' &&
          !['requests', 'invitations'].includes(search.get('tab') ?? '')
        ? 'extra'
        : null;
  const [workspace, setWorkspace] = useState<HTMLDivElement | null>(null);
  const [picker, setPicker] = useState(false);
  const pickerTrigger = useRef<HTMLElement | null>(null);
  function openPicker() {
    pickerTrigger.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPicker(true);
  }
  useEffect(() => {
    const open = () => openPicker();
    window.addEventListener('makan:workspace-picker', open);
    return () => window.removeEventListener('makan:workspace-picker', open);
  }, []);
  const showWorkspaceContext = !messagingHeaderOwned || picker;
  const spaces = useWorkspaceSnapshot(showWorkspaceContext);
  const active = spaces.data?.workspaces.find(
    (w) => w.membershipId === session.context.membershipId && w.role === session.context.activeRole,
  );
  const workspaceTitle =
    active?.organizationName ??
    (session.context.workspaceType === 'Organization'
      ? uiText.text_b05e4b9892e2
      : uiText.text_ab3c684df5df);
  const domainRole =
    educationLayout && session.context.activeRole
      ? label(session.context.activeRole)
      : uiText.text_d034f3bcfe7f;
  const guardianChildren = usePersonalApi<components['schemas']['AuthorizedChildResult'][]>(
    '/api/v1/guardian/children',
    {
      enabled:
        showWorkspaceContext &&
        session.context.activeRole === 'Parent' &&
        session.context.workspaceType === 'Organization',
    },
  );
  const selectedChild = guardianChildren.data?.find(
    (child) =>
      child.learnerOrganizationPersonId === session.context.subjectOrganizationPersonId &&
      child.organizationId === session.context.organizationId &&
      child.relationStatus === 'Active',
  );
  const contextArea = educationLayout
    ? 'school'
    : pathname.startsWith('/personal/extracurricular')
      ? 'extra'
      : /^\/personal\/(profile|settings|subscription|workspaces|notifications|invitations)(?:\/|$)/.test(
            pathname,
          )
        ? 'account'
        : null;
  const drawerArea = contextArea === 'school' || contextArea === 'extra' ? contextArea : null;
  const [openDrawer, setOpenDrawer] = useState<typeof drawerArea>(null);
  const updateDrawer = useCallback(
    (open: boolean) => {
      setOpenDrawer(open ? drawerArea : null);
    },
    [drawerArea],
  );
  const sectionMenuButton = drawerArea ? (
    <Button
      size="icon"
      variant="secondary"
      className={s.sectionMenuTrigger}
      aria-label={drawerArea === 'school' ? uiText.text_589d5004f227 : t('client.extraPanel')}
      aria-haspopup="dialog"
      aria-expanded={openDrawer === drawerArea}
      data-section-trigger={drawerArea}
      onClick={(event) =>
        window.dispatchEvent(
          new CustomEvent(sectionMenuEvent[drawerArea], { detail: event.currentTarget }),
        )
      }
    >
      <Menu size={22} strokeWidth={2} aria-hidden="true" />
    </Button>
  ) : undefined;
  const layout = sectionLayout(
    pathname,
    search,
    session.context.workspaceType === 'Organization' ? session.context.activeRole : null,
  );
  const home = pathname === '/personal' || pathname === '/personal/education';
  const assistantRoot = pathname === '/personal/assistant' || pathname === '/personal/ai';
  const peerRoot = isPrimaryNavigationPage(pathname);
  const HeaderHeading = assistantRoot || heading ? 'h1' : 'h2';
  const conversationSection = pathname.match(
    /^\/personal\/messages\/[^/]+\/(info|edit|settings|members|media|invites|topics)$/,
  )?.[1];
  const conversationTitles: Record<string, string> = {
    info: uiText.text_3a3510c0ba99,
    edit: uiText.text_7f018872aab1,
    settings: uiText.text_ad01ea1c94b6,
    members: uiText.text_6347d5e56150,
    media: uiText.text_8b5bf435319d,
    invites: uiText.text_10c263e49b58,
    topics: uiText.text_0de00f83cacf,
  };
  const pageTitle = conversationSection
    ? conversationTitles[conversationSection]
    : pathname === '/personal/education/invitations'
      ? uiText.text_016c18389868
      : pathname.startsWith('/personal/education/guardians')
        ? uiText.text_d61b3d58a5e7
        : pathname === '/personal/education/reports'
          ? uiText.text_2cbe62e265bd
          : pathname === '/personal/education/overview'
            ? uiText.navigation_education
            : pathname.includes('/education/members')
              ? uiText.text_34e7820beb9d
              : pathname.includes('/education/people')
                ? uiText.text_11a6a5d76e76
                : pathname.includes('/assignments/new')
                  ? uiText.text_6ddab36198ac
                  : pathname.includes('/lessons/new')
                    ? uiText.text_dd307ff5e667
                    : pathname.includes('/lessons/') && pathname.endsWith('/edit')
                      ? uiText.text_9aaef6f3e9c3
                      : pathname === '/personal/profile'
                        ? uiText.text_33f4cefcfd71
                        : pathname === '/personal/profile/preferences'
                          ? uiText.text_8aa6893911d9
                          : pathname.endsWith('/profile/edit')
                            ? uiText.text_7f941e8233a2
                            : pathname.startsWith('/personal/messages')
                              ? uiText.navigation_messages
                              : pathname.startsWith('/personal/contacts')
                                ? uiText.text_b119e3358137
                                : pathname.includes('/assignments')
                                  ? uiText.text_e8fed4d47d62
                                  : pathname.includes('/exams')
                                    ? uiText.text_4f7293cf5780
                                    : pathname.includes('/classes')
                                      ? uiText.text_7c61d113156b
                                      : pathname.includes('/settings')
                                        ? uiText.navigation_settings
                                        : pathname.includes('/assistant')
                                          ? uiText.text_7168b7bf2f42
                                          : uiText.brand_name;
  const headerTitle =
    heading?.title ??
    (home ? uiText.navigation_education : assistantRoot ? uiText.navigation_assistant : pageTitle);
  const headerContext = assistantRoot
    ? uiText.text_e3ca4bcedb43
    : `${workspaceTitle}${uiText.text_78887da22764} ${session.context.activeRole ? label(session.context.activeRole) : uiText.text_d034f3bcfe7f}${selectedChild ? ` · ${selectedChild.displayName}` : ''}`;
  function prepareInbox() {
    void cache.prefetchInfiniteQuery(
      accountInboxQuery(session.user.id, 'All', (path, signal) => call(path, { signal })),
    );
  }
  return (
    <div
      className={uiClass(
        s.shell +
          ' rx-root' +
          (pathname.startsWith('/personal/messages')
            ? ` ${messengerTheme.theme} ${messengerTheme.shell}`
            : ''),
      )}
      data-reference-shell
      style={
        layout
          ? ({ '--section-body-width': layout.width + 'px' } as import('react').CSSProperties)
          : undefined
      }
      data-section-dock={
        assistantRoot || pathname === '/personal/assistant/studio'
          ? 'true'
          : layout
            ? String(layout.dock)
            : undefined
      }
      data-client-shell
      data-context-panel={contextArea || undefined}
      data-main-collapsed={!preferences.mainExpanded || undefined}
      data-page-heading-active={!!heading || undefined}
      data-area={
        educationLayout
          ? 'education'
          : pathname.startsWith('/personal/profile') || pathname === '/personal/workspaces'
            ? 'profile'
            : pathname.startsWith('/personal/settings')
              ? 'settings'
              : undefined
      }
      data-focused={isFocusedPage(pathname) || undefined}
      data-keep-navigation={
        isMessageRoom(pathname) ||
        /^\/personal\/(messages(?:\/new|\/invitations)?|contacts|profile|workspaces|settings(?:\/messaging)?|subscription)$/.test(
          pathname,
        ) ||
        (pathname.startsWith('/personal/extracurricular') &&
          pathname !== '/personal/extracurricular/requests/new') ||
        /^\/personal\/education\/(?:assignments|exams|schedule|classes\/[0-9a-f-]{36}(?:\/members)?)$/.test(
          pathname,
        ) ||
        undefined
      }
      data-messaging={messageLayout || undefined}
      data-chat-open={isMessageRoom(pathname) || undefined}
      data-messaging-page={messagingPage || undefined}
      data-messaging-header-owned={messagingHeaderOwned || undefined}
      data-assistant={
        pathname.startsWith('/personal/assistant') || pathname === '/personal/ai' || undefined
      }
    >
      <a className={uiClass('skip-link')} href="#personal-content">
        {uiText.text_05508133d927}
      </a>
      <aside className={uiClass(s.sidebar)} id="personal-main-navigation">
        <div className={s.brandRow}>
          <Link className={s.brand} href="/personal/profile" aria-label={uiText.brand_name}>
            <BrandMark size={36} />
            <span>{uiText.brand_name}</span>
          </Link>
          <DesktopSidebarToggle
            pane="main-header"
            controls="personal-main-navigation"
            expanded={preferences.mainExpanded}
            label={preferences.mainExpanded ? uiText.v104Ui.collapseMain : uiText.v104Ui.expandMain}
            onToggle={() => toggle('mainExpanded')}
            collapsedIcon={<BrandMark size={36} />}
          />
        </div>
        <AppNavigation
          presentation="sidebar"
          compact={isDesktop && !preferences.mainExpanded}
          onOpenMessages={prepareInbox}
        />
      </aside>
      {contextArea && <ClientWorkspacePanel area={contextArea} className={s.contextPane} />}
      <div ref={setWorkspace} className={uiClass(s.workspace)}>
        <WorkspaceDialogContainer.Provider value={workspace}>
          {drawerArea && (
            <SectionMenu key={drawerArea} headerArea={drawerArea} onHeaderOpenChange={updateDrawer}>
              {drawerArea === 'school' ? (
                <SchoolMenuDestinations
                  hasActiveChild={guardianChildren.isSuccess && !!selectedChild}
                />
              ) : (
                <SectionNavigation area="extra" drawer />
              )}
            </SectionMenu>
          )}
          <header
            className={uiClass(s.header, frameStyles.webHeader)}
            data-web-page-header="page"
            data-section-menu={drawerArea || undefined}
          >
            {sectionMenuButton}
            <Dialog open={picker} onOpenChange={setPicker}>
              {peerRoot ? (
                <DialogTrigger asChild>
                  <button
                    className={uiClass(s.context, frameStyles.mobileOnly)}
                    aria-label={
                      uiText.text_4fdfc489ee16 +
                      workspaceTitle +
                      uiText.text_6eccd825a0c4 +
                      (session.context.activeRole
                        ? label(session.context.activeRole)
                        : uiText.text_1313fa70e766)
                    }
                  >
                    {educationLayout ? <School size={22} /> : <ChevronDown size={20} />}
                  </button>
                </DialogTrigger>
              ) : (
                <ContextBackLink
                  className={uiClass(s.context, frameStyles.webHeaderBack)}
                  href={backTarget}
                  aria-label={uiText.common_back}
                >
                  <ChevronRight size={20} />
                </ContextBackLink>
              )}
              <DialogContent
                title={uiText.v6Ui.schoolPicker}
                onCloseAutoFocus={(event) => {
                  const target = pickerTrigger.current;
                  pickerTrigger.current = null;
                  if (target?.isConnected) {
                    event.preventDefault();
                    target.focus();
                  }
                }}
              >
                <SchoolContextPicker onSelected={() => setPicker(false)} />
              </DialogContent>
            </Dialog>
            {peerRoot && (
              <ContextBackLink
                className={uiClass(s.context, frameStyles.webHeaderBack, frameStyles.webOnly)}
                href={pathname}
                aria-label={uiText.common_back}
              >
                <ChevronRight size={20} />
              </ContextBackLink>
            )}
            <div className={uiClass(s.headerTitle, frameStyles.webHeaderCopy)}>
              <HeaderHeading
                className={uiClass(s.pageTitle, frameStyles.webHeaderTitle)}
                aria-label={headerTitle}
              >
                {heading ? (
                  heading.title
                ) : home ? (
                  <button
                    className={uiClass(s.titleSwitch)}
                    onClick={openPicker}
                    aria-label={[headerTitle, headerContext, uiText.text_ea58c94d0d26].join(' ')}
                  >
                    <span>{uiText.navigation_education}</span>
                    <span
                      className={uiClass(s.headerSubtitle, frameStyles.webHeaderContext)}
                      data-web-header-context
                    >
                      {headerContext}
                    </span>
                  </button>
                ) : assistantRoot ? (
                  uiText.navigation_assistant
                ) : (
                  pageTitle
                )}
              </HeaderHeading>
              {(!home || heading) && (
                <p
                  className={uiClass(s.headerSubtitle, frameStyles.webHeaderContext)}
                  data-web-header-context
                >
                  {headerContext}
                </p>
              )}
            </div>
            <div className={uiClass(s.headerEnd)}>
              {heading?.action && <div className={uiClass(s.pageAction)}>{heading.action}</div>}
              {pathname === '/personal/profile' && (
                <Button asChild size="icon" variant="ghost">
                  <Link href="/personal/profile/preferences" aria-label={uiText.text_8aa6893911d9}>
                    <Settings size={21} />
                  </Link>
                </Button>
              )}
              {homeSearchScope &&
              (homeSearchScope !== 'school' || session.context.workspaceType === 'Organization') ? (
                <ScopedSearchAction scope={homeSearchScope} />
              ) : educationLayout && !homeSearchScope ? (
                <Button
                  size="icon"
                  variant="ghost"
                  className={s.schoolDesktopMenu}
                  aria-label={uiText.text_589d5004f227}
                  onClick={() => window.dispatchEvent(new Event('makan:education-sections'))}
                >
                  <MoreHorizontal size={20} aria-hidden="true" />
                </Button>
              ) : null}
              {!messageLayout && (
                <Button
                  asChild
                  size="icon"
                  variant="ghost"
                  className={heading?.action ? frameStyles.webOnly : undefined}
                >
                  <Link aria-label={uiText.text_9f2a436a61f3} href="/personal/notifications">
                    <Bell size={20} />
                  </Link>
                </Button>
              )}
            </div>
          </header>
          <main
            ref={mainScroll}
            className={uiClass(
              `${s.main} ${messageLayout ? s.messageMain : ''} ${messagingPage && !messageLayout ? s.messagingPageMain : ''} ${pathname.startsWith('/personal/assistant') || pathname === '/personal/ai' ? s.assistantMain : ''}`,
            )}
            id="personal-content"
            aria-busy={(educationLayout && changing) || undefined}
          >
            <ProductContext.Provider
              value={{
                title: educationLayout ? workspaceTitle : uiText.brand_name,
                role: educationLayout ? domainRole : '',
                memoryKey: educationLayout ? session.revision : 'account',
                mobileHeaderAction: sectionMenuButton,
              }}
            >
              {educationLayout && changing ? (
                <LoadingSkeleton />
              ) : (
                <div
                  key={educationLayout ? session.revision : 'account'}
                  className={s.contentScope}
                >
                  {children}
                </div>
              )}
            </ProductContext.Provider>
          </main>
          {heading?.action && (
            <footer className={uiClass('v5-shell-actions rx-bottom-actions')}>
              {heading.action}
            </footer>
          )}
          <div className={uiClass(s.mobileNav)}>
            <AppNavigation presentation="dock" onOpenMessages={prepareInbox} />
          </div>
        </WorkspaceDialogContainer.Provider>
      </div>
    </div>
  );
}
