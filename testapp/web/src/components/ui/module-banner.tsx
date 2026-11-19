import type { ReactNode } from 'react';
import s from './module-banner.module.css';

/** The V10 ModuleBanner keeps identity, title and supporting copy in separate slots. */
export function ModuleBanner({
  eyebrow,
  title,
  description,
  icon,
  ...props
}: React.ComponentProps<'section'> & {
  eyebrow?: ReactNode;
  title: string;
  description?: ReactNode;
  icon: ReactNode;
}) {
  return (
    <section {...props} className={s.banner}>
      <div className={s.copy}>
        {eyebrow && <small>{eyebrow}</small>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <span className={s.icon} aria-hidden="true">
        {icon}
      </span>
    </section>
  );
}
