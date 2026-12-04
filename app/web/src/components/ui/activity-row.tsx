import Link from 'next/link';
import type { ReactNode } from 'react';
import s from './activity-row.module.css';

export function ActivityRow({
  title,
  description,
  meta,
  href,
}: {
  title: string;
  description?: string;
  meta?: ReactNode;
  href?: string;
}) {
  const content = (
    <>
      <span className={s.avatar} aria-hidden="true">
        {Array.from(title.trim())[0]}
      </span>
      <span className={s.copy}>
        <strong>
          <bdi>{title}</bdi>
        </strong>
        {description && (
          <small>
            <bdi>{description}</bdi>
          </small>
        )}
      </span>
      {meta && <span className={s.meta}>{meta}</span>}
    </>
  );
  return href ? (
    <Link className={s.row} href={href}>
      {content}
    </Link>
  ) : (
    <div className={s.row}>{content}</div>
  );
}
