'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useMediaQuery } from '@/components/hooks/use-media-query';

type Preferences = {
  mainExpanded: boolean;
  assistantContextExpanded: boolean;
  messengerListExpanded: boolean;
};
const defaults: Preferences = {
  mainExpanded: true,
  assistantContextExpanded: true,
  messengerListExpanded: true,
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
  const key = 'makan:layout:sidebars:' + accountId;
  const [preferences, setPreferences] = useState(defaults);
  const [restored, setRestored] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 1200px)');
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (saved && typeof saved === 'object') {
        const candidate = saved as Record<string, unknown>;
        setPreferences({
          mainExpanded: typeof candidate.mainExpanded === 'boolean' ? candidate.mainExpanded : true,
          assistantContextExpanded:
            typeof candidate.assistantContextExpanded === 'boolean'
              ? candidate.assistantContextExpanded
              : true,
          messengerListExpanded:
            typeof candidate.messengerListExpanded === 'boolean'
              ? candidate.messengerListExpanded
              : true,
        });
      }
    } catch {
      // Unavailable/corrupt storage must not prevent using any pane.
    }
    setRestored(true);
  }, [key]);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(key, JSON.stringify(preferences));
    } catch {}
  }, [key, preferences, restored]);
  return (
    <LayoutContext.Provider
      value={{
        preferences,
        isDesktop,
        toggle: (pane) => setPreferences((previous) => ({ ...previous, [pane]: !previous[pane] })),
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
