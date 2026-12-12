'use client';
import type { ComponentProps } from 'react';
import { useI18n } from '@/content/i18n';
import { Textarea } from './input';
import { cn } from '@/lib/utils';
import { SendHorizontal } from './icons';
import s from './composer.module.css';

/** Presentation only. Draft ownership, upload, scheduling and transport stay in each feature. */
export function Composer({
  layout = 'stacked',
  className,
  ...props
}: ComponentProps<'form'> & { layout?: 'stacked' | 'wrapped' }) {
  return (
    <form
      {...props}
      data-ui="composer"
      className={cn(s.surface, layout === 'wrapped' && s.wrapped, className)}
    />
  );
}
export function ComposerField({ className, ...props }: ComponentProps<'textarea'>) {
  const { t } = useI18n();
  return (
    <Textarea
      dir="auto"
      placeholder={t('messages.composePlaceholder')}
      {...props}
      className={cn(s.field, className)}
    />
  );
}

export function ComposerSendIcon() {
  return <SendHorizontal size={20} className={s.sendIcon} aria-hidden="true" data-composer-send />;
}
