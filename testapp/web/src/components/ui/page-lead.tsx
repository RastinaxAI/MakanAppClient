import type { ReactNode } from 'react';
import s from './page-lead.module.css';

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
      className={`${s.lead} ${align === 'center' ? s.center : ''} ${descriptionVariant === 'body' ? s.body : ''}`}
    >
      {icon && <span className={s.icon}>{icon}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </section>
  );
}
