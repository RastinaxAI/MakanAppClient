'use client';
import { useEffect } from 'react';
import { PwaProvider } from '@/features/pwa/provider';
import { DirectionProvider } from '@radix-ui/react-direction';
import { ThemePreferenceProvider } from '@/features/personal/theme';
import { I18nProvider, useI18n } from '@/content/i18n';
import type { Locale } from '@/content/translate';
import { RuntimeBootstrap } from '@/components/runtime-bootstrap';
export function RootProviders({
  children,
  locale = 'fa',
}: {
  children: React.ReactNode;
  locale?: Locale;
}) {
  useEffect(() => {
    function preventPageZoomShortcut(event: KeyboardEvent) {
      if ((!event.ctrlKey && !event.metaKey) || event.altKey || event.isComposing) return;
      if (['+', '=', '-'].includes(event.key)) event.preventDefault();
    }
    function preventPageZoomGesture(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey) event.preventDefault();
    }
    window.addEventListener('keydown', preventPageZoomShortcut, true);
    window.addEventListener('wheel', preventPageZoomGesture, { capture: true, passive: false });
    return () => {
      window.removeEventListener('keydown', preventPageZoomShortcut, true);
      window.removeEventListener('wheel', preventPageZoomGesture, true);
    };
  }, []);
  return (
    <I18nProvider initialLocale={locale}>
      <DirectionalProviders>{children}</DirectionalProviders>
    </I18nProvider>
  );
}
function DirectionalProviders({ children }: { children: React.ReactNode }) {
  const { direction } = useI18n();
  return (
    <DirectionProvider dir={direction}>
      <ThemePreferenceProvider>
        <RuntimeBootstrap>
          <PwaProvider>{children}</PwaProvider>
        </RuntimeBootstrap>
      </ThemePreferenceProvider>
    </DirectionProvider>
  );
}
