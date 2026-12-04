'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useMediaQuery } from '@/components/hooks/use-media-query';

type Preferences = {
  mainExpanded: boolean;
  assistantContextExpanded: boolean;
};
const defaults: Preferences = {
  mainExpanded: false,
  assistantContextExpanded: true,
};
const LayoutContext = createContext<
  | {
      preferences: Preferences;
      toggle: (pane: keyof Preferences) => void;
      isDesktop: boolean;
    }
  | undefined
>(undefined);

/** Account UI preferences only: no workspace, conversation or service state belongs here. */
export function SidebarLayoutProvider({
  accountId,
  children,
}: {
  accountId: string;
  children: ReactNode;
}) {
  const legacyKey = 'makan:layout:sidebars:' + accountId;
  // The tablet rail is a layout policy, never a saved desktop preference.
  const key = legacyKey + ':desktop';
  const [state, setState] = useState({ key, preferences: defaults, restored: false });
  const preferences = state.key === key ? state.preferences : defaults;
  const isDesktop = useMediaQuery('(min-width: 1100px)');
  useEffect(() => {
    let restored = defaults;
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(key) ?? localStorage.getItem(legacyKey) ?? 'null',
      );
      if (saved && typeof saved === 'object') {
        const candidate = saved as Record<string, unknown>;
        restored = {
          mainExpanded:
            typeof candidate.mainExpanded === 'boolean'
              ? candidate.mainExpanded
              : defaults.mainExpanded,
          assistantContextExpanded:
            typeof candidate.assistantContextExpanded === 'boolean'
              ? candidate.assistantContextExpanded
              : true,
        };
      }
    } catch {
      // Unavailable/corrupt storage must not prevent using any pane.
    }
    setState({ key, preferences: restored, restored: true });
  }, [key, legacyKey]);
  useEffect(() => {
    // A changed account must not receive the previous account's state before restore.
    if (!state.restored || state.key !== key) return;
    try {
      localStorage.setItem(key, JSON.stringify(state.preferences));
    } catch {}
  }, [key, state]);
  return (
    <LayoutContext.Provider
      value={{
        preferences,
        isDesktop,
        toggle: (pane) => {
          if (!isDesktop) return;
          setState((previous) => {
            const current = previous.key === key ? previous.preferences : defaults;
            return {
              key,
              restored: true,
              preferences: { ...current, [pane]: !current[pane] },
            };
          });
        },
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
}

export function useSidebarLayout() {
  const context = useContext(LayoutContext);
  if (!context) throw Error('SidebarLayoutProvider is required');
  return context;
}
