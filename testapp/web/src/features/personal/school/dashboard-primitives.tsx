import type { ReactNode } from 'react';
import Link from 'next/link';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { schoolDashboard } from '@/content/fa';
import s from './dashboard-layout.module.css';

export function SchoolContextCard({
  title,
  description,
  href,
  activeChild = false,
}: {
  title: string;
  description: string;
  href?: string;
  activeChild?: boolean;
}) {
  const body = (
    <>
      <FigmaIcon name="school-context" size={24} />
      <span className={s.contextCopy}>
        <b>{title}</b>
        <small>{description}</small>
      </span>
      <span className={s.contextBadge}>{schoolDashboard.validContext}</span>
    </>
  );
  return href ? (
    <Link
      href={href}
      className={s.contextCard}
      data-school-context
      data-parent-active-child={activeChild || undefined}
    >
      {body}
    </Link>
  ) : (
    <section className={s.contextCard} data-school-context>
      {body}
    </section>
  );
}

export function SchoolMetrics({
  items,
}: {
  items: { label: string; value: ReactNode; description: string }[];
}) {
  return (
    <div className={s.dashboardMetrics} data-school-metrics>
      {items.map((item) => (
        <div className={s.dashboardMetric} key={item.label}>
          <strong>{item.value}</strong>
          <b>{item.label}</b>
          <small>{item.description}</small>
        </div>
      ))}
    </div>
  );
}
