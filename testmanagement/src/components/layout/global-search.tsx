'use client';
import { useEffect, useRef, useState } from 'react';
import { Search, ArrowUpLeft, AdminSearch } from '@/components/ui/icons';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { ErrorState } from '@/components/ui/states';
import Link from '@/components/ui/app-link';
import { useApi } from '@/lib/api/hooks';
import { useAccess } from '@/features/access-context/provider';
import type { components } from '@/generated/api/schema';
export function GlobalSearch({
  keyboardShortcut,
  showLabel = false,
  onNavigate,
}: {
  keyboardShortcut: boolean;
  showLabel?: boolean;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const shortcutOrigin = useRef<HTMLElement | null>(null);
  const { can } = useAccess();
  const available = can('/api/admin/v1/organizations') || can('/api/admin/v1/users');
  useEffect(() => {
    if (!keyboardShortcut || !available) return;
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!open && document.activeElement instanceof HTMLElement) {
          shortcutOrigin.current = document.activeElement;
        }
        setOpen(!open);
      }
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [keyboardShortcut, available, open]);
  useEffect(() => {
    const t = setTimeout(() => setTerm(input.trim()), 250);
    return () => clearTimeout(t);
  }, [input]);
  const currentTerm = input.trim();
  const showResults = open && currentTerm === term && term.length >= 2;
  const orgs = useApi<components['schemas']['PlatformOrganizationPage']>(
    '/api/admin/v1/organizations?search=' + encodeURIComponent(term) + '&page=1&pageSize=5',
    showResults,
  );
  const users = useApi<components['schemas']['PlatformUserPage']>(
    '/api/admin/v1/users?search=' + encodeURIComponent(term) + '&page=1&pageSize=5',
    showResults,
  );
  if (!available) return null;
  function openResult() {
    shortcutOrigin.current = null;
    setOpen(false);
    onNavigate?.();
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="staff-search-trigger" aria-label="جست‌وجوی سازمان یا کاربر">
          <AdminSearch size={22} />
          {showLabel && <span>جست‌وجوی سازمان یا کاربر</span>}
        </button>
      </DialogTrigger>
      {open && (
        <DialogContent
          title="پیدا کردن سازمان یا کاربر"
          description="نام یا شماره قابل جست‌وجو را وارد کنید؛ نتایج بر اساس مجوز حساب نمایش داده می‌شوند."
          onCloseAutoFocus={(event) => {
            const origin = shortcutOrigin.current;
            shortcutOrigin.current = null;
            if (origin?.isConnected) {
              event.preventDefault();
              origin.focus({ preventScroll: true });
            }
          }}
        >
          <div className="entity-search">
            <Search size={18} />
            <input
              aria-label="عبارت جست‌وجوی سراسری"
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="حداقل دو حرف بنویسید…"
            />
          </div>
          {currentTerm.length >= 2 && currentTerm !== term && <p role="status">در حال جست‌وجو…</p>}
          {showResults && (
            <div className="global-search-results">
              {can('/api/admin/v1/organizations') && (
                <section>
                  <h3>سازمان‌ها</h3>
                  {orgs.isPending ? (
                    <p role="status">در حال جست‌وجو…</p>
                  ) : orgs.isError ? (
                    <ErrorState error={orgs.error} onRetry={() => void orgs.refetch()} />
                  ) : orgs.data?.items.length ? (
                    orgs.data.items.map((o) => (
                      <Link
                        key={o.id}
                        className="search-result"
                        href={'/admin/organizations/' + o.id}
                        onClick={openResult}
                      >
                        <span>{o.name}</span>
                        <ArrowUpLeft size={15} />
                      </Link>
                    ))
                  ) : (
                    <p className="field-help">سازمانی پیدا نشد.</p>
                  )}
                </section>
              )}
              {can('/api/admin/v1/users') && (
                <section>
                  <h3>کاربران</h3>
                  {users.isPending ? (
                    <p role="status">در حال جست‌وجو…</p>
                  ) : users.isError ? (
                    <ErrorState error={users.error} onRetry={() => void users.refetch()} />
                  ) : users.data?.items.length ? (
                    users.data.items.map((u) => (
                      <Link
                        key={u.userId}
                        className="search-result"
                        href={'/admin/users/' + u.userId}
                        onClick={openResult}
                      >
                        <span>
                          {u.displayName}
                          <small dir="ltr">{u.maskedPhone}</small>
                        </span>
                        <ArrowUpLeft size={15} />
                      </Link>
                    ))
                  ) : (
                    <p className="field-help">کاربری پیدا نشد.</p>
                  )}
                </section>
              )}
            </div>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
