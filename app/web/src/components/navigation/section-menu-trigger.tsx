'use client';
import { createContext, useContext, type MouseEvent } from 'react';
import { Menu } from '@/components/ui/icons';
import { useI18n } from '@/content/i18n';
import s from './section-menu-trigger.module.css';
export const SectionMenuContext = createContext<
  ((event: MouseEvent<HTMLButtonElement>) => void) | null
>(null);
export function SectionMenuTrigger() {
  const open = useContext(SectionMenuContext),
    { t } = useI18n();
  if (!open) return null;
  return (
    <button
      type="button"
      className={s.trigger}
      data-section-menu-trigger
      aria-label={t('sectionNav.sectionMenu')}
      aria-haspopup="dialog"
      onClick={open}
    >
      <Menu size={20} aria-hidden="true" />
    </button>
  );
}
