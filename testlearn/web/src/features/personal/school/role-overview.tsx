'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageLead } from '@/components/ui/page-lead';
import { ActivityRow } from '@/components/ui/activity-row';
import { Building2 } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import s from './role-overview.module.css';
export type OverviewRow = { title: string; description?: string; meta?: string; href: string };
export function SchoolContextLink({ name }: { name: string }) {
  return (
    <Link href="/personal/workspaces" className={s.context}>
      <Building2 size={20} aria-hidden="true" />
      <span>{name}</span>
    </Link>
  );
}
export function RoleOverview({
  school,
  identity,
  rows,
  action,
  mobileShortcuts,
}: {
  school: string;
  identity: string;
  rows: OverviewRow[];
  action: { href: string; title: string };
  mobileShortcuts?: ReactNode;
}) {
  return (
    <section
      className={s.overview}
      data-school-role-overview
      data-with-mobile-shortcuts={!!mobileShortcuts || undefined}
    >
      <PageLead title={school} description={identity} variant="form" />
      <SchoolContextLink name={school} />
      <div className={s.rows}>
        {rows.map((row) => (
          <ActivityRow key={row.href} {...row} />
        ))}
      </div>
      {mobileShortcuts && <div className={s.mobileShortcuts}>{mobileShortcuts}</div>}
      <Button asChild className={s.action}>
        <Link href={action.href}>{action.title}</Link>
      </Button>
    </section>
  );
}
