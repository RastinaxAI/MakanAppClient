'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { buttonClass } from '@/components/ui/button';

import {
  createContext,
  useContext,
  useCallback,
  useState,
  useRef,
  type ReactNode,
  type Ref,
  type FormEventHandler,
  type CSSProperties,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isPrimaryNavigationPage } from '@/config/navigation';
import { currentLayouts, currentDeepViews } from '@/design/v5-layouts';
import { useScrollMemory } from '@/components/navigation/scroll-memory';
import { ContextBackLink } from '@/components/navigation/page-back';
import { Bell, School, ChevronRight, MoreHorizontal, PanelRight } from '@/components/ui/icons';
import frameStyles from './frame.module.css';
import sceneStyles from './product-page.module.css';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  SceneFormAction,
  SceneContextSummary,
  SceneMenuTools,
  SceneMenuClose,
  SceneHeader,
  SceneFooter,
  type SceneHeading,
  type SceneSummary,
} from './page-slots';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForProductPage = {
  brand_name: defaultInterfaceCopy.brand_name,
  common_back: defaultInterfaceCopy.common_back,
  navigation_profile: defaultInterfaceCopy.navigation_profile,
  text_3a3510c0ba99: defaultInterfaceCopy.text_3a3510c0ba99,
  text_589d5004f227: defaultInterfaceCopy.text_589d5004f227,
  text_e357d20c5ae7: defaultInterfaceCopy.text_e357d20c5ae7,
  text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3,
  v4Text: defaultInterfaceCopy.v4Text,
  v4_more: defaultInterfaceCopy.v4_more,
  v5Product: defaultInterfaceCopy.v5Product,
};

export const ProductContext = createContext<{
  title: string;
  role: string;
  memoryKey?: string;
  mobileHeaderAction?: ReactNode;
}>({
  title: '',
  role: '',
});

export function ProductPageHeader({
  children,
  leading,
  tools,
  mobileAction,
  className,
  webPage = 'page',
}: {
  children: ReactNode;
  leading?: ReactNode;
  tools?: ReactNode;
  mobileAction?: ReactNode;
  className?: string;
  webPage?: 'page' | 'assistant' | false;
}) {
  return (
    <header
      className={uiClass('rx-head', webPage && frameStyles.webHeader, className)}
      data-mobile-header-action={Boolean(mobileAction) || undefined}
      data-web-page-header={webPage || undefined}
      role="banner"
    >
      {webPage && mobileAction}
      {leading}
      <div className={uiClass('grow', webPage && frameStyles.webHeaderCopy)}>{children}</div>
      <div className={sceneStyles.headerTools}>{tools}</div>
    </header>
  );
}

export function ProductPage({
  id,
  title,
  subtitle,
  back,
  backLabel,
  backContent,
  preferBackHref = false,
  onBack,
  backWithinPage = false,
  overlayActive = false,
  onMore,
  moreLabel,
  actions,
  menu,
  children,
  kind,
  context,
  contextTitle,
  deep = currentDeepViews.has(id),
  onSubmit,
  layout = 'standard',
  schoolForm = false,
  summary,
  headingRef,
  moreButtonRef,
  restricted = false,
  headerTools,
  leading,
  headerClassName,
  header,
  contextual = false,
  footerSlot = false,
  desktopActionPlacement = 'footer',
  contentWidth,
  contentGap = 20,
  contentClassName,
  actionsVariant = 'surface',
  suppressDefaultMenu = false,
  scrollHeaderOnCompactHeight = false,
}: {
  id: string;
  title: string;
  subtitle?: string;
  back: string;
  backLabel?: string;
  backContent?: ReactNode;
  preferBackHref?: boolean;
  onBack?: () => void;
  backWithinPage?: boolean;
  overlayActive?: boolean;
  onMore?: () => void;
  moreLabel?: string;
  actions?: ReactNode;
  menu?: ReactNode;
  children: ReactNode;
  kind?: 'form' | 'list' | 'article' | 'dashboard' | 'status' | 'chat';
  context?: ReactNode;
  contextTitle?: string;
  deep?: boolean;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  layout?: 'standard' | 'table' | 'editor' | 'messenger';
  schoolForm?: boolean;
  summary?: SceneSummary;
  headingRef?: Ref<HTMLHeadingElement>;
  moreButtonRef?: Ref<HTMLButtonElement>;
  restricted?: boolean;
  headerTools?: ReactNode;
  leading?: ReactNode;
  headerClassName?: string;
  /** A workspace may own a specialized header without changing other page shells. */
  header?: ReactNode;
  contextual?: boolean;
  footerSlot?: boolean;
  desktopActionPlacement?: 'header' | 'footer';
  contentWidth?: number;
  contentGap?: 16 | 20 | 24;
  contentClassName?: string;
  actionsVariant?: 'surface' | 'canvas';
  /** Keep a plain header while still exposing registered, working page commands. */
  suppressDefaultMenu?: boolean;
  /** Let a dense workspace share the existing short-height page scroller. */
  scrollHeaderOnCompactHeight?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForProductPage);

  const pathname = usePathname();
  const personalPage = pathname.startsWith('/personal');
  const showBack = backWithinPage || overlayActive || !isPrimaryNavigationPage(pathname);
  const sceneKind = overlayActive ? 'modal' : kind || currentLayouts[id] || 'form';
  const [formAction, setFormAction] = useState<ReactNode>();
  const [contextOpen, setContextOpen] = useState(false);
  const [publishedSummary, setPublishedSummary] = useState<SceneSummary>();
  const [menuTools, setMenuTools] = useState<ReactNode>();
  const [workspaceHeading, setWorkspaceHeading] = useState<SceneHeading>();
  const [workspaceFooter, setWorkspaceFooter] = useState<HTMLElement | null>(null);
  const heading = workspaceHeading?.title ?? title;
  const headingSubtitle = workspaceHeading?.subtitle ?? subtitle;
  const tools = workspaceHeading?.tools ?? headerTools;
  const closeMenu = useCallback(() => setOpen(false), []);
  const sceneActions = formAction ?? actions;
  const place = useContext(ProductContext),
    [open, setOpen] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const compactScroll = useRef<HTMLDivElement>(null);
  useScrollMemory(scroll, id + ':' + (place.memoryKey ?? 'account'));
  useScrollMemory(compactScroll, id + '-compact:' + (place.memoryKey ?? 'account'));
  // Context is a page-owned slot, never an inferred copy of arbitrary descendants.
  const contextRows = (summary ?? publishedSummary ?? []).filter((item) => item.value).slice(0, 4);
  const showContext =
    !restricted &&
    layout !== 'editor' &&
    layout !== 'messenger' &&
    (context !== undefined || contextual);
  const side = context ?? (
    <>
      <div className={uiClass('context-tag')}>
        <PanelRight size={18} />
        {uiText.v5Product.context}
      </div>
      <h3>{contextTitle || place.title || title}</h3>
      <p>{subtitle || place.role}</p>
      {contextRows.length
        ? contextRows.map((item, index) => (
            <div className={uiClass('context-item')} key={index}>
              <b>{item.label}</b>
              <div className={uiClass('context-value')}>
                <bdi>{item.value}</bdi>
              </div>
            </div>
          ))
        : null}
    </>
  );
  const navigationMenu =
    menu ??
    (!onMore ? (
      <div className={uiClass('stack')}>
        <Link className={uiClass(buttonClass('button button-outline'))} href="/personal/profile">
          {uiText.navigation_profile}
        </Link>
        <Link
          className={uiClass(buttonClass('button button-outline'))}
          href="/personal/settings/help"
        >
          {uiText.v4Text.support}
        </Link>
      </div>
    ) : undefined);
  const pageMenu = menuTools ? (
    <div className={uiClass('stack')}>
      {menuTools}
      {navigationMenu}
    </div>
  ) : (
    navigationMenu
  );
  const headingContent = (
    <>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className={personalPage ? frameStyles.webHeaderTitle : undefined}
      >
        {heading}
      </h1>
      {(headingSubtitle || place.role) && (
        <p className={frameStyles.webHeaderContext} data-web-header-context>
          {headingSubtitle || place.role}
        </p>
      )}
    </>
  );
  const content = (
    <>
      <div className={uiClass('rx-page-scroll-region')} ref={compactScroll}>
        {header ?? (
          <ProductPageHeader
            className={headerClassName}
            webPage={personalPage && 'page'}
            mobileAction={place.mobileHeaderAction}
            leading={
              <>
                {showBack &&
                  (onBack && showBack ? (
                    <button
                      type="button"
                      className={uiClass(
                        'rx-icon-button',
                        showBack && 'rx-back',
                        personalPage && frameStyles.webHeaderBack,
                        !showBack && frameStyles.webOnly,
                      )}
                      aria-label={backLabel ?? uiText.common_back}
                      data-navigation-target={backWithinPage ? undefined : back}
                      onClick={onBack}
                    >
                      {backContent ?? <ChevronRight />}
                    </button>
                  ) : (
                    <ContextBackLink
                      className={uiClass(
                        'rx-icon-button',
                        showBack && 'rx-back',
                        personalPage && frameStyles.webHeaderBack,
                        !showBack && frameStyles.webOnly,
                      )}
                      href={showBack ? back : pathname}
                      preferHref={preferBackHref}
                      aria-label={backLabel ?? uiText.common_back}
                    >
                      {backContent ?? <ChevronRight />}
                    </ContextBackLink>
                  ))}
                {!showBack && leading}
                {!showBack && !leading && onBack && (
                  <button
                    type="button"
                    className={uiClass('rx-icon-button', personalPage && frameStyles.mobileOnly)}
                    onClick={onBack}
                    aria-label={uiText.text_e357d20c5ae7}
                  >
                    <School size={22} aria-hidden="true" />
                  </button>
                )}
                {!showBack && !leading && !onBack && (
                  <span className={sceneStyles.leadingSpace} aria-hidden="true" />
                )}
              </>
            }
            tools={
              <>
                {sceneActions && <div className={uiClass('head-action')}>{sceneActions}</div>}
                {showContext && (
                  <button
                    type="button"
                    className={uiClass('rx-icon-button', sceneStyles.contextToggle)}
                    aria-label={uiText.v5Product.context}
                    onClick={() => setContextOpen(true)}
                  >
                    <PanelRight />
                  </button>
                )}
                {tools}
                {!tools && (!suppressDefaultMenu || menuTools) && (pageMenu || onMore) && (
                  <button
                    ref={moreButtonRef}
                    type="button"
                    className={uiClass(
                      'rx-icon-button',
                      Boolean(place.mobileHeaderAction) &&
                        moreLabel === uiText.text_589d5004f227 &&
                        frameStyles.webOnly,
                    )}
                    aria-label={menuTools ? uiText.v4_more : moreLabel || uiText.v4_more}
                    onClick={() => (pageMenu ? setOpen(true) : onMore?.())}
                  >
                    <MoreHorizontal />
                  </button>
                )}
                {personalPage && !tools && (
                  <Link
                    href="/personal/notifications"
                    className={frameStyles.webOnly}
                    aria-label={uiText.text_9f2a436a61f3}
                  >
                    <Bell size={22} />
                  </Link>
                )}
              </>
            }
          >
            <div className={uiClass('rx-crumb')}>
              {contextTitle || (place.role ? place.title : uiText.brand_name) || title}
            </div>
            {workspaceHeading?.href ? (
              <Link
                className={sceneStyles.headingLink}
                href={workspaceHeading.href}
                aria-label={uiText.text_3a3510c0ba99}
              >
                {headingContent}
              </Link>
            ) : (
              headingContent
            )}
          </ProductPageHeader>
        )}
        <div className={uiClass('rx-content', contentClassName)} ref={scroll}>
          <div className={uiClass('rx-workspace')} data-with-context={showContext || undefined}>
            <div className={uiClass('rx-body-grid')}>
              {children}
              {tools && menuTools && (
                <div className={uiClass('stack')} data-page-actions>
                  {menuTools}
                </div>
              )}
            </div>
            {showContext && (
              <aside className={uiClass('rx-context-panel')} aria-label={uiText.v5Product.context}>
                {side}
              </aside>
            )}
          </div>
        </div>
      </div>
      {sceneActions && <footer className={uiClass('rx-bottom-actions')}>{sceneActions}</footer>}
      {footerSlot && <footer ref={setWorkspaceFooter} className={uiClass('rx-workspace-footer')} />}
    </>
  );
  return (
    <SceneFormAction.Provider value={setFormAction}>
      <SceneContextSummary.Provider value={setPublishedSummary}>
        <SceneMenuTools.Provider value={setMenuTools}>
          <SceneMenuClose.Provider value={closeMenu}>
            <SceneHeader.Provider value={setWorkspaceHeading}>
              <SceneFooter.Provider value={workspaceFooter}>
                {onSubmit ? (
                  <form
                    style={
                      {
                        '--scene-content-max-width': contentWidth ? `${contentWidth}px` : undefined,
                        '--v5-layout-gap': `${contentGap}px`,
                      } as CSSProperties
                    }
                    className={uiClass(
                      frameStyles.frame +
                        ' ' +
                        sceneStyles.scene +
                        ' v5-scene kind-' +
                        sceneKind +
                        ' layout-' +
                        layout,
                    )}
                    data-v5-scene={id}
                    data-actions-variant={actionsVariant}
                    data-v5-compact-scroll={scrollHeaderOnCompactHeight || undefined}
                    data-desktop-action-placement={
                      sceneKind === 'form' ? 'footer' : desktopActionPlacement
                    }
                    data-overlay-active={overlayActive || undefined}
                    data-back-within-page={backWithinPage || undefined}
                    data-school-form={schoolForm || undefined}
                    data-v5-deep={deep || undefined}
                    data-v5-restricted={restricted || undefined}
                    onSubmit={onSubmit}
                  >
                    {content}
                  </form>
                ) : (
                  <section
                    style={
                      {
                        '--scene-content-max-width': contentWidth ? `${contentWidth}px` : undefined,
                        '--v5-layout-gap': `${contentGap}px`,
                      } as CSSProperties
                    }
                    className={uiClass(
                      frameStyles.frame +
                        ' ' +
                        sceneStyles.scene +
                        ' v5-scene kind-' +
                        sceneKind +
                        ' layout-' +
                        layout,
                    )}
                    data-v5-scene={id}
                    data-actions-variant={actionsVariant}
                    data-v5-compact-scroll={scrollHeaderOnCompactHeight || undefined}
                    data-desktop-action-placement={
                      sceneKind === 'form' ? 'footer' : desktopActionPlacement
                    }
                    data-overlay-active={overlayActive || undefined}
                    data-back-within-page={backWithinPage || undefined}
                    data-v5-deep={deep || undefined}
                    data-v5-restricted={restricted || undefined}
                  >
                    {content}
                  </section>
                )}
                {pageMenu && (
                  <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent title={uiText.v4_more}>{pageMenu}</DialogContent>
                  </Dialog>
                )}
                {showContext && (
                  <Dialog open={contextOpen} onOpenChange={setContextOpen}>
                    <DialogContent title={contextTitle || uiText.v5Product.context}>
                      {side}
                    </DialogContent>
                  </Dialog>
                )}
              </SceneFooter.Provider>
            </SceneHeader.Provider>
          </SceneMenuClose.Provider>
        </SceneMenuTools.Provider>
      </SceneContextSummary.Provider>
    </SceneFormAction.Provider>
  );
}
