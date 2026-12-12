import * as uiText from '@/content/fa';
import { LoginForm } from '@/features/auth/login';
import { serverConfig } from '@/lib/server/config';
import { canonicalLocalLoginUrl } from '@/lib/login-origin';
import { headers, cookies } from 'next/headers';
import { AUTH_RETURN_COOKIE, safeAuthReturnPath } from '@/lib/auth-return';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: { absolute: uiText.loginPresentation.documentTitle } };
export default async function Enter() {
  let canonical: string | null = null;
  try {
    canonical = canonicalLocalLoginUrl((await headers()).get('host'), serverConfig().origin);
  } catch {
    /* The client bootstrap renders a localized configuration failure before auth. */
  }
  if (canonical) {
    const target = new URL(canonical);
    target.pathname = '/enter';
    redirect(target.href);
  }
  let returnPath: string | null = null;
  try {
    returnPath = safeAuthReturnPath((await cookies()).get(AUTH_RETURN_COOKIE)?.value ?? '');
  } catch {}
  return <LoginForm returnPath={returnPath} />;
}
