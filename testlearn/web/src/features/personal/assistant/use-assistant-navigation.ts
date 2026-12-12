'use client';

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  assistantHref,
  assistantParent,
  assistantPath,
  assistantStudioPath,
  replaceAssistantEntry,
  type AssistantView,
} from './navigation';

type Position = { top: number; focus?: string };
export type AssistantPositions = Map<string, Position>;

const currentRoute = () => window.location.pathname + window.location.search;

export function useAssistantNavigation({
  view,
  conversationId,
  positions,
  scroll,
  workspace,
  heading,
  onChatBack,
}: {
  view: AssistantView;
  conversationId?: string | null;
  positions: AssistantPositions;
  scroll: RefObject<HTMLDivElement | null>;
  workspace: RefObject<HTMLDivElement | null>;
  heading: RefObject<HTMLHeadingElement | null>;
  onChatBack: () => void;
}) {
  const search = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const url = pathname + (search.size ? '?' + search : '');
  const last = useRef(url);
  const transition = useRef(false);

  function remember() {
    const active = document.activeElement;
    positions.set(last.current, {
      top: scroll.current?.scrollTop ?? 0,
      focus: active instanceof HTMLElement ? active.dataset.assistantControl : undefined,
    });
  }
  useEffect(() => {
    const pop = () => {
      if (currentRoute() === last.current) return;
      remember();
      transition.current = true;
    };
    window.addEventListener('popstate', pop, true);
    return () => window.removeEventListener('popstate', pop, true);
  });
  useLayoutEffect(() => {
    const previous = last.current;
    last.current = url;
    const position = positions.get(url);
    if (!position && !transition.current && (view === 'home' || view === 'chat')) return;
    transition.current = false;
    const node = workspace.current;
    const headingNode = heading.current;
    const scrollNode = scroll.current;
    function restorePosition() {
      if (scrollNode) scrollNode.scrollTop = position?.top ?? 0;
      const control = position?.focus
        ? Array.from(node?.querySelectorAll<HTMLElement>('[data-assistant-control]') ?? []).find(
            (element) =>
              element.dataset.assistantControl === position.focus &&
              element.getClientRects().length,
          )
        : undefined;
      if (control || document.activeElement === document.body || previous !== url)
        (control ?? headingNode)?.focus({ preventScroll: true });
      return (
        (!position?.focus || !!control) && (scrollNode?.scrollTop ?? 0) >= (position?.top ?? 0) - 1
      );
    }
    if (restorePosition() || !node) return;
    // History and catalogs can restore their rows after the route itself mounts.
    const observer = new MutationObserver(() => {
      if (
        (document.activeElement !== headingNode && document.activeElement !== document.body) ||
        restorePosition()
      )
        observer.disconnect();
    });
    observer.observe(node, { childList: true, subtree: true });
    const timeout = window.setTimeout(() => observer.disconnect(), 2000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [url, view, positions, scroll, workspace, heading]);

  function visit(href: string, replace = false, returnFocus?: string, focus?: string) {
    if (href === currentRoute()) return;
    const previous = currentRoute();
    remember();
    if (returnFocus)
      positions.set(previous, { top: scroll.current?.scrollTop ?? 0, focus: returnFocus });
    const position = positions.get(href);
    if (focus || !position) positions.set(href, { top: position?.top ?? 0, focus });
    transition.current = true;
    if (href.split('?')[0] !== pathname) {
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
      return;
    }
    if (replace) {
      replaceAssistantEntry(href);
      return;
    }
    window.history.pushState({ makanAssistantParent: previous }, '', href);
  }

  function open(
    destination: AssistantView,
    fields?: Record<string, string>,
    {
      id = conversationId,
      replace = false,
      path = destination === 'studio' ? assistantStudioPath : assistantPath,
      returnFocus,
      focus,
    }: {
      id?: string | null;
      replace?: boolean;
      path?: string;
      returnFocus?: string;
      focus?: string;
    } = {},
  ) {
    visit(assistantHref(destination, id, fields, path), replace, returnFocus, focus);
  }

  function back() {
    const parent: unknown = window.history.state?.makanAssistantParent;
    if (
      typeof parent === 'string' &&
      [assistantPath, assistantStudioPath].some(
        (path) => parent === path || parent.startsWith(path + '?'),
      ) &&
      parent !== currentRoute()
    ) {
      remember();
      transition.current = true;
      window.history.back();
      return;
    }
    if (view === 'chat') {
      onChatBack();
      return;
    }
    visit(assistantParent(view, search), true);
  }

  return { open, back };
}
