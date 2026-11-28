'use client';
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
