import { uiClass } from '@/components/ui/classes';
import * as uiText from '@/content/fa';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import tokens from '../../design/tokens.json';
import './globals.css';
import '@/design/tokens.css';

import foundations from '@/components/ui/foundations.module.css';
import fields from '@/components/ui/field.module.css';
import { RootProviders } from '@/components/providers';
import { cookies } from 'next/headers';
import { locales, resolveLocale } from '@/content/translate';
import { runtimeConfigRequest, runtimeConfigUrl } from '@/config/runtime';
const vazirmatn = localFont({
  src: '../../public/fonts/makan-reference/Vazirmatn.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-vazirmatn',
  preload: true,
  adjustFontFallback: 'Arial',
});

export const metadata: Metadata = {
  title: { default: uiText.text_3ddc4fb260f2, template: uiText.text_9f26748fd7d4 },
  description: uiText.text_5d42da0bfff2,
  robots: { index: false, follow: false },
  applicationName: uiText.brand_name,
  appleWebApp: { capable: true, title: uiText.brand_name, statusBarStyle: 'default' },
  icons: {
    icon: [
      { url: '/icons/makan-32.png?v=client-1', sizes: '32x32', type: 'image/png' },
      { url: '/brand/makan-mark.svg?v=client-1', sizes: 'any', type: 'image/svg+xml' },
    ],
    apple: '/icons/makan-apple-180.png?v=client-1',
  },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  interactiveWidget: 'resizes-content',
  themeColor: tokens.light.bg,
  viewportFit: 'cover',
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = resolveLocale((await cookies()).get('makan-locale')?.value);
  return (
    <html
      className={vazirmatn.variable}
      lang={locale}
      dir={locales[locale].direction}
      data-design-version="1"
      data-reading="standard"
      suppressHydrationWarning
    >
      <head>
        {/* Reserve Cypress's injection node so its runner preserves the SSR tree. */}
        <script data-cy-bootstrap suppressHydrationWarning>
          {'/* Cypress bootstrap marker. */'}
        </script>
        <script
          id="makan-runtime-config-bootstrap"
          dangerouslySetInnerHTML={{
            __html: `(()=>{try{const controller=new AbortController();const response=fetch(${JSON.stringify(runtimeConfigUrl)},{...${JSON.stringify(runtimeConfigRequest)},signal:controller.signal});response.catch(()=>{});window.makanRuntimeConfigLoad={controller,response};}catch{}})();`,
          }}
        />
        <script
          id="makan-theme-bootstrap"
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.dataset.reading=localStorage.getItem('makan-reading')==='large'?'large':'standard';}catch{document.documentElement.dataset.reading='standard';}try{document.documentElement.dataset.motion=localStorage.getItem('makan-motion')==='reduce'?'reduce':'system';var p=localStorage.getItem('makan-theme');var t=p==='dark'?'dark':p==='light'?'light':matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;document.documentElement.dataset.themePreference=p==='dark'||p==='light'?p:'system';var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',${JSON.stringify({ light: tokens.light.bg, dark: tokens.dark.bg })}[t]);}catch{document.documentElement.dataset.theme='light';}`,
          }}
        />
      </head>
      <body className={uiClass(`${foundations.scope} ${fields.scope}`)}>
        <RootProviders locale={locale}>{children}</RootProviders>
        {process.env.MAKAN_TEST_MODE === 'fixture' && (
          <div className={uiClass('fixture-indicator')} aria-hidden="true">
            {uiText.text_b2e9c858df63}
          </div>
        )}
      </body>
    </html>
  );
}
