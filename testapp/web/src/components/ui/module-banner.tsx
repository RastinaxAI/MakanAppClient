import type { ReactNode } from 'react';
import s from './module-banner.module.css';

/** One page lead with an optional welcome surface; copy and identity remain separate. */
export function ModuleBanner({
  eyebrow,
  title,
  description,
  icon,
  tone = 'plain',
  ...props
}: React.ComponentProps<'section'> & {
  eyebrow?: ReactNode;
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  tone?: 'plain' | 'welcome';
}) {
  return (
    <section {...props} className={`${s.banner} ${tone === 'welcome' ? s.welcome : ''}`}>
      <div className={s.copy}>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
        {eyebrow && <small>{eyebrow}</small>}
      </div>
      {icon && (
        <span className={s.icon} aria-hidden="true">
          {icon}
        </span>
      )}
    </section>
  );
}
