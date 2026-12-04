'use client';
import type { ComponentProps } from 'react';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import Link from './app-link';
import { cleanListUrl, recordHref } from '@/lib/admin-screens';
export function RecordLink({
  href,
  recordId,
  children,
  returnTarget = true,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & {
  href: string;
  recordId: string;
  returnTarget?: boolean;
}) {
  const path = usePathname(),
    search = useSearchParams(),
    router = useRouter();
  const list = cleanListUrl(path, search.toString());
  return (
    <Link
      {...props}
      id={returnTarget ? 'record-' + recordId : undefined}
      href={recordHref(href, list, recordId)}
      onNavigate={(event) => {
        event.preventDefault();
        try {
          sessionStorage.setItem(
            'makan:list-return:' + list,
            JSON.stringify({ id: recordId, scroll: window.scrollY }),
          );
        } catch {}
        router.push(recordHref(href, list, recordId, window.scrollY));
      }}
    >
      {children}
    </Link>
  );
}
