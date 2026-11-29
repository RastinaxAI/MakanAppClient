'use client';
import type { ReactNode } from 'react';
import { useI18n } from '@/content/i18n';
import s from './page-lead.module.css';

export type SceneCode = keyof (typeof import('@/content/locales/fa.json'))['scenes'];
/** Only fixed interface headings belong here; names and class titles remain server data. */
export function SceneLead({ scene }: { scene: SceneCode }) {
  const { t } = useI18n();
  return (
    <PageLead title={t(`scenes.${scene}.title`)} description={t(`scenes.${scene}.description`)} />
  );
}

/** Shared lead geometry from the live auth, account and settings frames. */
export function PageLead({
  title,
  description,
  icon,
  align = 'start',
  descriptionVariant = 'caption',
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  align?: 'start' | 'center';
  descriptionVariant?: 'caption' | 'body';
}) {
  return (
    <section
      data-page-lead
      className={`${s.lead} ${align === 'center' ? s.center : ''} ${descriptionVariant === 'body' ? s.body : ''}`}
    >
      {icon && <span className={s.icon}>{icon}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </section>
  );
}
