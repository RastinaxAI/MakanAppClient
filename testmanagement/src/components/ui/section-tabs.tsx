'use client';
import Link from '@/components/ui/app-link';
import { usePathname, useSearchParams } from 'next/navigation';
export function SectionTabs({
  tabs,
  defaultTab,
}: {
  tabs: { key: string; label: string }[];
  defaultTab: string;
}) {
  const path = usePathname(),
    params = useSearchParams();
  const current = params.get('tab') ?? defaultTab;
  return (
    <nav className="tabs" aria-label="بخش‌های صفحه">
      {tabs.map((t) => (
        <Link
          key={t.key}
          className={`tab ${current === t.key ? 'active' : ''}`}
          href={(() => {
            const next = new URLSearchParams();
            ['from', 'returnFocus', 'returnScroll', 'organizationId'].forEach((key) => {
              const value = params.get(key);
              if (value) next.set(key, value);
            });
            next.set('tab', t.key);
            return path + '?' + next;
          })()}
          aria-current={current === t.key ? 'page' : undefined}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
