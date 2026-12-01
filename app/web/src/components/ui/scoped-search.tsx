'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '@/content/i18n';
import { Dialog, DialogContent } from './dialog';
import { SearchField } from './input';
import { Button } from './button';
import { FigmaIcon } from './figma-icon';
import { X, Search } from './icons';
import s from './scoped-search.module.css';

export function ScopedSearchAction({ scope }: { scope: 'school' | 'extra' }) {
  const { t } = useI18n();
  return (
    <Button
      size="icon"
      variant="secondary"
      aria-label={t(scope === 'school' ? 'scopedSearch.schoolTitle' : 'scopedSearch.extraTitle')}
      data-scoped-search-trigger={scope}
      onClick={() =>
        window.dispatchEvent(new CustomEvent('makan:scoped-search', { detail: { scope } }))
      }
    >
      <Search size={22} strokeWidth={1.7} className={s.actionGlyph} aria-hidden="true" />
    </Button>
  );
}

/** Only the owning feature supplies query, authorized results and network state. */
export function ScopedSearchPanel({
  scope,
  title,
  context,
  value,
  onChange,
  children,
  maxLength = 100,
}: {
  scope: 'school' | 'extra';
  title: string;
  context: string;
  value: string;
  onChange: (value: string) => void;
  children?: ReactNode;
  maxLength?: number;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const field = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const show = (event: Event) => {
      if (!(event instanceof CustomEvent) || event.detail?.scope !== scope) return;
      trigger.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    };
    window.addEventListener('makan:scoped-search', show);
    return () => window.removeEventListener('makan:scoped-search', show);
  }, [scope]);
  return (
    <>
      {!!value && (
        <div className={s.active} data-scoped-search-query={scope}>
          <button
            type="button"
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setOpen(true);
            }}
          >
            {t('scopedSearch.active', { query: value })}
          </button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={t('scopedSearch.clear')}
            onClick={() => onChange('')}
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title={title}
          variant="search"
          closeIcon={<FigmaIcon name="close" size={22} tone="ink" monochrome />}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            field.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            const target =
              trigger.current?.isConnected && trigger.current.getBoundingClientRect().height
                ? trigger.current
                : [
                    ...document.querySelectorAll<HTMLElement>(
                      `[data-scoped-search-trigger="${scope}"]`,
                    ),
                  ].find((element) => element.getBoundingClientRect().height);
            if (target) {
              event.preventDefault();
              target.focus({ preventScroll: true });
            }
          }}
        >
          <SearchField
            variant="scoped"
            iconPosition="end"
            ref={field}
            aria-label={title}
            placeholder={t(
              scope === 'school'
                ? 'scopedSearch.schoolPlaceholder'
                : 'scopedSearch.extraPlaceholder',
            )}
            value={value}
            maxLength={maxLength}
            onChange={(event) => onChange(event.target.value)}
            onClear={() => onChange('')}
            showEmptyClear={false}
          />
          <p className={s.guidance}>{t('scopedSearch.guidance')}</p>
          <p className={s.context}>{context}</p>
          {!!value.trim() && (
            <div className={s.results} data-scoped-search-results={scope}>
              {children}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
