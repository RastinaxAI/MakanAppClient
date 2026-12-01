'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { uiClass } from '@/components/v5/classes';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { activeNavigation, navigation } from '@/config/navigation';

import s from './app-navigation.module.css';
import tokens from '../../../design/tokens.json';
import { useI18n } from '@/content/i18n';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForAppNavigation = { text_049e4c61b067: defaultInterfaceCopy.text_049e4c61b067 };

const icons = {
  education: 'school',
  extracurricular: 'users-round',
  assistant: 'sparkles',
  messages: 'message-circle',
  profile: 'circle-user-round',
} as const;

/** One set of destinations, glyphs and selected states for every application surface. */
export function AppNavigation({
  presentation = 'adaptive',
  activeHref,
  compact = false,
}: {
  presentation?: 'sidebar' | 'dock' | 'adaptive';
  activeHref?: string;
  compact?: boolean;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForAppNavigation);

  const { t } = useI18n();
  const pathname = usePathname();
  const tooltipId = useId();
  const [tooltip, setTooltip] = useState<{
    href: string;
    text: string;
    top: number;
    left: number;
  } | null>(null);
  useEffect(() => setTooltip(null), [compact, pathname]);
  const showTooltip = (target: HTMLAnchorElement, href: string, text: string) => {
    if (!compact) return;
    const rect = target.getBoundingClientRect();
    setTooltip({ href, text, top: rect.top + rect.height / 2, left: rect.left - 8 });
  };
  const current = activeHref ?? activeNavigation(pathname);
  const element = useRef<HTMLElement>(null);
  useEffect(() => {
    if (presentation === 'sidebar' || !element.current) return;
    const nav = element.current;
    const viewport = nav.closest<HTMLElement>('.v5-product-viewport');
    if (!viewport) return;
    const observer = new ResizeObserver(() => {
      const height = nav.getBoundingClientRect().height;
      if (height > 0 && window.matchMedia('(max-width: 599px)').matches)
        viewport.style.setProperty('--mobile-nav-height', `${height}px`);
    });
    observer.observe(nav);
    return () => observer.disconnect();
  }, [presentation]);
  return (
    <>
      <nav
        ref={element}
        className={uiClass(`${s.navigation} ${s[presentation]} ${compact ? s.compact : ''}`)}
        aria-label={uiText.text_049e4c61b067}
        data-app-navigation
        data-navigation-presentation={presentation}
        style={{ '--navigation-icon-size': `${tokens.layout.navIcon}px` } as CSSProperties}
      >
        {navigation.map((item) => {
          const label = t(
            item.icon === 'education'
              ? 'nav.school'
              : item.icon === 'extracurricular'
                ? 'nav.extra'
                : item.icon === 'assistant'
                  ? 'nav.assistant'
                  : item.icon === 'messages'
                    ? 'nav.messages'
                    : 'nav.profile',
          );
          const icon = icons[item.icon];
          const href = item.href;
          return (
            <Link
              key={item.href}
              href={href}
              prefetch={false}
              onClick={(event) => {
                if (
                  item.href === '/personal/assistant' &&
                  !event.metaKey &&
                  !event.ctrlKey &&
                  !event.shiftKey &&
                  !event.altKey
                ) {
                  if (
                    !window.dispatchEvent(new Event('makan:assistant-entry', { cancelable: true }))
                  )
                    event.preventDefault();
                  else {
                    try {
                      sessionStorage.setItem('makan:assistant:fresh-entry', 'true');
                    } catch {}
                  }
                }
              }}
              className={uiClass(s.item)}
              aria-label={label}
              title={label}
              aria-describedby={tooltip?.href === href ? tooltipId : undefined}
              onMouseEnter={(event) => showTooltip(event.currentTarget, href, label)}
              onMouseLeave={() => setTooltip(null)}
              onFocus={(event) => showTooltip(event.currentTarget, href, label)}
              onBlur={() => setTooltip(null)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setTooltip(null);
              }}
              aria-current={current === item.href ? 'page' : undefined}
              data-navigation-target={href}
            >
              <span className={uiClass(s.glyph)} aria-hidden="true">
                <FigmaIcon
                  name={icon}
                  size={presentation === 'dock' ? 22 : tokens.layout.navIcon}
                  navigationState={current === item.href ? 'selected' : 'muted'}
                  appearance="flat"
                />
              </span>
              <span className={uiClass(s.label)}>{label}</span>
            </Link>
          );
        })}
      </nav>
      {tooltip &&
        createPortal(
          <span
            id={tooltipId}
            role="tooltip"
            className={s.tooltip}
            style={{ top: tooltip.top, left: tooltip.left }}
          >
            {tooltip.text}
          </span>,
          document.body,
        )}
    </>
  );
}
