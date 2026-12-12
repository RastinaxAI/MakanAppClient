'use client';

import { createContext, useContext, useLayoutEffect, useRef, useState, useTransition } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { routes } from '@/config/navigation';
import { usePersonal } from '../provider';

type Usage = { count: number; lastUsed: number };
type History = Record<string, Usage>;
const emptyHistory: History = {};
const school = routes.education;

function destination(href: string) {
  const url = new URL(href, 'https://school.invalid');
  url.searchParams.sort();
  return url.pathname + url.search;
}

function shortcutKey(href: string) {
  const key = destination(href);
  return /^\/personal\/education\/sessions\/[^/]+\?view=attendance$/.test(key)
    ? school + '/schedule?view=attendance'
    : key;
}

function readHistory(key: string): History {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([href, use]) =>
          href.startsWith(school) &&
          Number.isSafeInteger(use?.count) &&
          use.count > 0 &&
          Number.isSafeInteger(use.lastUsed) &&
          use.lastUsed >= 0,
      ),
    );
  } catch {
    return {};
  }
}

const SchoolShortcuts = createContext<{
  history: History;
  open: (href: string) => void;
} | null>(null);

/** Record only a finished visit in the workspace that initiated it. */
export function SchoolShortcutHistory({ children }: { children: ReactNode }) {
  const { session, changing } = usePersonal();
  const { context } = session;
  const scope =
    context.workspaceType === 'Organization' && context.organizationId && context.activeRole
      ? 'makan:school-shortcuts:' +
        JSON.stringify([
          session.user.id,
          context.actorId,
          context.subjectOrganizationPersonId,
          context.activeRole,
          context.organizationId,
          context.membershipId,
        ])
      : null;
  const path = usePathname();
  const query = useSearchParams();
  const router = useRouter();
  const location = destination(path + '?' + query.toString());
  const [navigating, startNavigation] = useTransition();
  const visit = useRef<{ scope: string; href: string } | null>(null);
  const [snapshot, setSnapshot] = useState<{ scope: string; history: History }>();

  useLayoutEffect(() => {
    if (navigating) return;
    const requested = visit.current;
    visit.current = null;
    if (!scope || changing) return;
    const home =
      location === school || location === school + '/overview' || location === '/personal';
    if (!home && (requested?.scope !== scope || requested.href !== location)) return;
    const history = readHistory(scope);
    if (requested?.scope === scope && requested.href === location) {
      const key = shortcutKey(location);
      history[key] = { count: (history[key]?.count ?? 0) + 1, lastUsed: Date.now() };
      try {
        localStorage.setItem(scope, JSON.stringify(history));
      } catch {
        // Navigation works even if the browser blocks storage.
      }
    }
    // Keep the visible row stable throughout a visit. Apply the new rank on return.
    if (home) setSnapshot({ scope, history });
  }, [scope, changing, navigating, location]);

  return (
    <SchoolShortcuts.Provider
      value={{
        history: scope && snapshot?.scope === scope ? snapshot.history : emptyHistory,
        open(href) {
          const target = destination(href);
          if (target === location) return;
          visit.current =
            scope &&
            !changing &&
            (target === school ||
              target.startsWith(school + '/') ||
              target.startsWith(school + '?'))
              ? { scope, href: target }
              : null;
          startNavigation(() => router.push(href));
        },
      }}
    >
      {children}
    </SchoolShortcuts.Provider>
  );
}

export function useRankedSchoolShortcuts<T extends { href: string }>(items: readonly T[]) {
  const history = useContext(SchoolShortcuts)?.history ?? emptyHistory;
  return [...items].sort((a, b) => {
    const first = history[shortcutKey(a.href)];
    const second = history[shortcutKey(b.href)];
    return (
      (second?.count ?? 0) - (first?.count ?? 0) || (second?.lastUsed ?? 0) - (first?.lastUsed ?? 0)
    );
  });
}

export function SchoolShortcutLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  href: string;
}) {
  const shortcuts = useContext(SchoolShortcuts);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (shortcuts) {
          event.preventDefault();
          shortcuts.open(href);
        }
      }}
    />
  );
}
