'use client';
import { useInterfaceCopy, useI18n } from '@/content/i18n';
import { uiClass } from '@/components/ui/classes';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { usePathname, useSearchParams } from 'next/navigation';
import * as defaultInterfaceCopy from '@/content/fa';
import s from './section-navigation.module.css';
const interfaceCopyForSectionMenu = {
  text_589d5004f227: defaultInterfaceCopy.text_589d5004f227,
};

export const sectionMenuEvent = {
  school: 'makan:education-sections',
  extra: 'makan:extracurricular-sections',
};

export function SectionMenu({
  children,
  trigger: triggerNode,
  headerArea,
  onHeaderOpenChange,
}: {
  children: ReactNode;
  trigger?: ReactNode;
  headerArea?: 'school' | 'extra';
  onHeaderOpenChange?: (open: boolean) => void;
}) {
  const uiText = useInterfaceCopy(interfaceCopyForSectionMenu);
  const { t } = useI18n();
  const pathname = usePathname();
  const params = useSearchParams();

  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const openedAt = useRef('');
  useLayoutEffect(() => {
    if (!headerArea) return;
    const show = (event: Event) => {
      const source = event instanceof CustomEvent ? event.detail : document.activeElement;
      trigger.current = source instanceof HTMLElement ? source : null;
      openedAt.current = pathname + '?' + params.toString();
      setOpen(true);
      onHeaderOpenChange?.(true);
    };
    const eventName = sectionMenuEvent[headerArea];
    window.addEventListener(eventName, show);
    return () => window.removeEventListener(eventName, show);
  }, [headerArea, onHeaderOpenChange, pathname, params]);

  const location = pathname + '?' + params.toString();
  useLayoutEffect(() => () => onHeaderOpenChange?.(false), [onHeaderOpenChange]);
  useLayoutEffect(() => {
    if (!open || !headerArea || openedAt.current === location) return;
    setOpen(false);
    onHeaderOpenChange?.(false);
  }, [headerArea, location, onHeaderOpenChange, open]);

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      {triggerNode && <DialogTrigger asChild>{triggerNode}</DialogTrigger>}
      <DialogContent
        title={
          headerArea
            ? t(headerArea === 'school' ? 'nav.school' : 'nav.extra')
            : uiText.text_589d5004f227
        }
        variant={headerArea ? 'section-menu' : 'default'}
        scenario={
          headerArea === 'school'
            ? 'ORG-SECTION-DRAWER'
            : headerArea === 'extra'
              ? 'EXC-SECTION-DRAWER'
              : undefined
        }
        onCloseAutoFocus={(event) => {
          const previous = trigger.current;
          trigger.current = null;
          if (
            !headerArea ||
            openedAt.current !==
              window.location.pathname +
                '?' +
                new URLSearchParams(window.location.search).toString()
          )
            return;
          const target =
            previous?.isConnected && previous.getClientRects().length
              ? previous
              : Array.from(
                  document.querySelectorAll<HTMLButtonElement>(
                    `[data-section-trigger="${headerArea}"]`,
                  ),
                ).find((button) => button.getClientRects().length);
          if (target) {
            event.preventDefault();
            target.focus({ preventScroll: true });
          }
        }}
      >
        <div
          className={headerArea ? s.drawerContents : uiClass('v4-school-sections')}
          onClick={(event) => {
            if (
              !event.metaKey &&
              !event.ctrlKey &&
              !event.shiftKey &&
              !event.altKey &&
              event.target instanceof Element &&
              event.target.closest('a')
            )
              changeOpen(false);
          }}
        >
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );

  function changeOpen(next: boolean) {
    setOpen(next);
    onHeaderOpenChange?.(next);
  }
}
