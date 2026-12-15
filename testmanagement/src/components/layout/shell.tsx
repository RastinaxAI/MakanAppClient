'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from '@/components/ui/app-link';
import {
  AdminFileText,
  AdminChevronLeft,
  AdminGrid,
  AdminActiveGrid,
  AdminArrowRight,
  Moon,
  Sun,
  LogOut,
  UserRound,
  BookOpen,
} from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useAccess } from '@/features/access-context/provider';
import { NotificationBell } from '@/features/pwa/notifications';
import { canOpenSection } from '@/lib/permissions';
import { adminScreen, extendedAdminTitles } from '@/lib/admin-screens';
import { GlobalSearch } from './global-search';
import { useListReturn } from './return-to-list';

const primary = [
  ['requests', 'صف درخواست‌ها', '/api/admin/v1/school-applications'],
  ['organizations', 'آموزشگاه‌ها و کلاس‌ها', '/api/admin/v1/organizations'],
  ['messaging', 'سلامت فضاهای رسمی', '/api/admin/v1/messaging/conversations'],
  ['finance', 'عملیات پرداخت', '/api/admin/v1/finance/orders'],
  ['audit', 'حسابرسی', '/api/admin/v1/audit-logs'],
  ['support', 'تیکت‌ها', '/api/admin/v1/support/tickets'],
] as const;
const additional = [
  ['personal-classes', 'کلاس‌های شخصی', '/api/admin/v1/personal-class-requests'],
  ['commerce', 'محصولات و پلن‌ها', '/api/admin/v1/commerce/plans'],
  ['payment-provider', 'ارائه‌دهندهٔ پرداخت', '/api/admin/v1/finance/orders'],
  ['moderation', 'رسیدگی به گزارش تخلف', '/api/admin/v1/moderation/cases'],
  ['roles', 'کارکنان و اختیارات', '/api/admin/v1/roles'],
  ['users', 'کاربران', '/api/admin/v1/users'],
  ['education', 'آموزش', '/api/admin/v1/education/classes'],
  ['library', 'کتابخانه مرکزی', '/api/admin/v1/library/sources'],
  ['privacy', 'درخواست‌های حذف حساب', '/api/admin/v1/privacy/deletion-requests'],
  ['operations', 'عملیات سامانه', '/api/admin/v1/operations/health'],
  ['terms', 'شرایط استفاده و حریم خصوصی', '/api/admin/v1/terms'],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const { session, can, logout } = useAccess();
  const path = usePathname();
  const [menu, setMenu] = useState(false),
    [account, setAccount] = useState(false),
    [dark, setDark] = useState(false),
    [offline, setOffline] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const accountOrigin = useRef<HTMLButtonElement | null>(null);
  const screen = adminScreen(path);
  const parts = path.split('/');
  const back = useListReturn(parts.length > 3 ? '/admin/' + parts[2] : '/admin');
  const active = (slug: string) =>
    path === '/admin/' + slug ||
    path.startsWith('/admin/' + slug + '/') ||
    (slug === 'requests' && ['school-applications', 'personal-class-requests'].includes(parts[2]));
  useEffect(() => {
    setMenu(false);
    setAccount(false);
  }, [path]);
  useEffect(() => {
    try {
      const enabled = localStorage.getItem('makan-theme') === 'dark';
      setDark(enabled);
      document.documentElement.dataset.theme = enabled ? 'dark' : 'light';
    } catch {}
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try {
      localStorage.setItem('makan-theme', next ? 'dark' : 'light');
    } catch {}
  }
  const allowed = (item: readonly [string, string, string]) =>
    canOpenSection(item[0], item[2], can);
  const row = ([slug, title]: readonly [string, string, string]) => (
    <Link
      key={slug}
      href={'/admin/' + slug}
      className={'staff-nav-row nav-item' + (active(slug) ? ' active' : '')}
      aria-current={active(slug) ? 'page' : undefined}
      onClick={() => setMenu(false)}
    >
      <AdminFileText size={24} />
      <span>{title}</span>
      <AdminChevronLeft size={24} />
    </Link>
  );
  const navigation = (sheet = false) => (
    <>
      <div className="staff-nav-heading">
        {!sheet && <strong>مدیریت مستقل پلتفرم</strong>}
        <GlobalSearch
          showLabel={sheet}
          keyboardShortcut={sheet || !menu}
          onNavigate={sheet ? () => setMenu(false) : undefined}
        />
      </div>
      <button
        className="staff-identity"
        onClick={(event) => {
          accountOrigin.current = event.currentTarget;
          setMenu(false);
          setAccount(true);
        }}
        aria-label="مدیریت مستقل پلتفرم، حساب کارکنان و تنظیمات"
      >
        <span className="staff-context-icon">
          <AdminActiveGrid size={24} />
        </span>
        <strong>مدیریت مستقل پلتفرم</strong>
      </button>
      <nav className="staff-navigation nav-list" aria-label="ناوبری اصلی">
        {primary.filter(allowed).map(row)}
        {additional.some(allowed) && (
          <details
            className="staff-more"
            open={additional.some((item) => active(item[0])) || !primary.some(allowed) || undefined}
          >
            <summary>سایر بخش‌های مدیریت</summary>
            {additional.filter(allowed).map(row)}
          </details>
        )}
      </nav>
    </>
  );
  return (
    <div className="app-shell staff-shell" data-admin-screen={screen?.id ?? 'ADM-extended'}>
      <a className="skip-link" href="#main-content">
        رفتن به محتوای اصلی
      </a>
      <aside className="sidebar staff-sidebar">{navigation()}</aside>
      <Dialog open={menu} onOpenChange={setMenu}>
        {menu && (
          <DialogContent
            title="منوی مدیریت"
            description="بخش مورد نظر را انتخاب کنید."
            side
            className="staff-navigation-sheet"
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (!accountOrigin.current) trigger.current?.focus();
            }}
          >
            {navigation(true)}
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={account} onOpenChange={setAccount}>
        {account && (
          <DialogContent
            title="حساب کارکنان"
            description={session.user.displayName || 'کارمند پلتفرم'}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const origin = accountOrigin.current;
              accountOrigin.current = null;
              (origin?.isConnected ? origin : trigger.current)?.focus({ preventScroll: true });
            }}
          >
            <div className="staff-account-actions">
              <NotificationBell />
              <Button asChild variant="outline">
                <Link href="/admin/account">
                  <UserRound size={20} />
                  حساب و امنیت
                </Link>
              </Button>
              <Button variant="outline" onClick={toggleTheme}>
                {dark ? <Sun size={20} /> : <Moon size={20} />}حالت {dark ? 'روشن' : 'تیره'}
              </Button>
              <Button asChild variant="outline">
                <a href="/guides/makan-owner-guide.pdf" target="_blank" rel="noopener noreferrer">
                  <BookOpen size={20} />
                  راهنمای کار با پنل
                </a>
              </Button>
              <Button variant="destructive" onClick={() => void logout()}>
                <LogOut size={20} />
                خروج از حساب
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
      <div className="workspace staff-workspace">
        <header className="topbar staff-toolbar">
          <Link
            href={back}
            className="staff-toolbar-action"
            aria-label={parts.length > 3 ? 'بازگشت به فهرست' : 'داشبورد مدیریت'}
          >
            <AdminArrowRight size={22} />
          </Link>
          <strong>
            {screen && 'toolbarTitle' in screen
              ? screen.toolbarTitle
              : (screen?.title ?? extendedAdminTitles[parts[2]] ?? 'مدیریت پلتفرم ماکان')}
          </strong>
          <Button
            ref={trigger}
            className="staff-toolbar-action"
            size="icon"
            variant="ghost"
            aria-label="باز کردن منو"
            onClick={() => setMenu(true)}
          >
            <AdminGrid size={22} />
          </Button>
        </header>
        {offline && (
          <div className="offline-banner" role="status">
            ارتباط شبکه قطع است؛ اطلاعات ممکن است به‌روز نباشد.
          </div>
        )}
        <main
          id="main-content"
          tabIndex={-1}
          className={'main-content staff-main' + (parts[3] ? ' staff-main-detail' : '')}
        >
          {children}
          <div id="staff-page-actions" className="staff-page-actions" />
        </main>
      </div>
    </div>
  );
}
