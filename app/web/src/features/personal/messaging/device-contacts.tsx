'use client';
import { useI18n, useInterfaceCopy } from '@/content/i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import { AlertCircle, ArrowRight, CheckCircle2, ChevronLeft } from '@/components/ui/icons';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import * as Dialog from '@radix-ui/react-dialog';
import { ErrorState } from '@/components/ui/states';
import { ApiError } from '@/lib/api/errors';
import { latinDigits, number } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';

import { usePersonal } from '../provider';
import { ProfileAvatar } from '../profile-photo';
import d from './directory.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForDeviceContactsDialog = {
  deviceContacts: defaultInterfaceCopy.deviceContacts,
};

type Profile = components['schemas']['MessagingPublicProfileResult'];
type SelectedPhone = { phone: string; name: string };
type Match = SelectedPhone & { profile: Profile };
type ContactPicker = {
  select: (fields: string[], options: { multiple: boolean }) => Promise<unknown>;
};
function contactPicker() {
  if (!window.isSecureContext || window.top !== window) return null;
  const picker = (navigator as Navigator & { contacts?: ContactPicker }).contacts;
  return typeof picker?.select === 'function' ? picker : null;
}
function selectedPhones(value: unknown) {
  const phones = new Map<string, SelectedPhone>();
  if (!Array.isArray(value)) return [];
  for (const entry of value) {
    if (!entry || !Array.isArray(entry.tel)) continue;
    const name =
      Array.isArray(entry.name) && typeof entry.name[0] === 'string'
        ? entry.name[0].trim().slice(0, 200)
        : '';
    for (const raw of entry.tel) {
      if (typeof raw !== 'string') continue;
      const text = latinDigits(raw)
        .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
        .trim()
        .replace(/^00/, '+');
      const parsed = parsePhoneNumberFromString(text, 'IR');
      if (parsed?.isValid() && !phones.has(parsed.number))
        phones.set(parsed.number, { phone: parsed.number, name });
    }
  }
  return [...phones.values()];
}

/** One-off, user-selected discovery. No address book is read or uploaded on page load. */
export default function DeviceContactsDialog({
  onClose,
  onAddManually,
  overview = false,
}: {
  onClose: () => void;
  onAddManually: () => void;
  overview?: boolean;
}) {
  const fa = useInterfaceCopy(interfaceCopyForDeviceContactsDialog);

  const t = fa.deviceContacts;
  const { t: copy, direction } = useI18n();
  const [step, setStep] = useState<'intro' | 'permission' | 'results' | 'denied'>(
    overview ? 'intro' : 'permission',
  );
  const [host, setHost] = useState<HTMLElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const mount = useCallback((element: HTMLSpanElement | null) => {
    if (!element) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setHost(element.closest<HTMLElement>('[data-recipient-workspace]') ?? document.body);
  }, []);
  const { session, call } = usePersonal();
  const cache = useQueryClient();
  const pathname = usePathname(),
    params = useSearchParams();
  const from = pathname + (params.size ? '?' + params : '');
  const [supported, setSupported] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>();
  const [notice, setNotice] = useState('');
  const [matches, setMatches] = useState<Match[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const mounted = useRef(false),
    lock = useRef(false),
    sequence = useRef(0);
  const lookup = useRef<AbortController | null>(null);
  useEffect(() => {
    mounted.current = true;
    setSupported(!!contactPicker());
    return () => {
      mounted.current = false;
      sequence.current++;
      lookup.current?.abort();
    };
  }, []);
  async function choose() {
    const picker = contactPicker();
    if (!picker || lock.current) return;
    lock.current = true;
    const operation = ++sequence.current;
    const active = () => mounted.current && operation === sequence.current;
    setBusy(true);
    setError(undefined);
    setNotice('');
    setMatches([]);
    setProgress({ current: 0, total: 0 });
    try {
      // Keep select() in the actual click gesture, before any network or other await.
      const selection = await picker.select(['name', 'tel'], { multiple: true });
      if (!active()) return;
      const phones = selectedPhones(selection);
      if (!phones.length) {
        setNotice(t.empty);
        return;
      }
      if (phones.length > 50) {
        setNotice(t.limit);
        return;
      }
      lookup.current = new AbortController();
      const found = new Map<string, Match>();
      for (const [index, contact] of phones.entries()) {
        if (!active()) return;
        setProgress({ current: index, total: phones.length });
        const result = await call<components['schemas']['PeopleResolveResult']>(
          '/api/v1/people/resolve',
          {
            method: 'POST',
            scope: 'account',
            signal: lookup.current.signal,
            body: JSON.stringify({
              phoneNumber: contact.phone,
              username: null,
            } satisfies components['schemas']['ResolvePersonCommand']),
          },
        );
        if (!active()) return;
        if (result.isDiscoverable && result.profile && result.profile.userId !== session.user.id) {
          found.set(result.profile.userId, { ...contact, profile: result.profile });
          setMatches([...found.values()]);
        }
        setProgress({ current: index + 1, total: phones.length });
      }
      setNotice(found.size ? t.found(number(found.size)) : t.notFound);
      setStep('results');
    } catch (cause) {
      if (!active()) return;
      if (cause instanceof DOMException && cause.name === 'AbortError') setNotice(t.cancelled);
      else if (
        cause instanceof DOMException &&
        ['NotAllowedError', 'SecurityError'].includes(cause.name)
      ) {
        setNotice(t.denied);
        setStep('denied');
      } else setError(cause);
    } finally {
      if (active()) {
        lock.current = false;
        setBusy(false);
      }
    }
  }
  async function save(match: Match) {
    if (lock.current || match.profile.isSavedContact) return;
    lock.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const result = await call<components['schemas']['UserContactResult']>('/api/v1/contacts', {
        method: 'POST',
        scope: 'account',
        body: JSON.stringify({
          contactUserId: match.profile.userId,
          savedName: match.name || null,
        } satisfies components['schemas']['SaveUserContactCommand']),
      });
      if (result.contactUserId !== match.profile.userId)
        throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
      await cache.invalidateQueries({
        predicate: (item) =>
          item.queryKey[0] === 'personal' &&
          item.queryKey[1] === session.user.id &&
          item.queryKey.some(
            (key) => typeof key === 'string' && key.startsWith('/api/v1/contacts'),
          ),
      });
      if (mounted.current)
        setMatches((previous) =>
          previous.map((row) =>
            row.profile.userId === result.contactUserId ? { ...row, profile: result.profile } : row,
          ),
        );
    } catch (cause) {
      if (mounted.current) setError(cause);
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  const unavailable = supported === false || step === 'denied';
  const heading = copy(
    unavailable
      ? 'messages.syncUnavailable'
      : step === 'results'
        ? 'messages.syncResults'
        : step === 'intro'
          ? 'messages.syncIntro'
          : 'messages.syncPermission',
  );
  const Icon = step === 'results' ? CheckCircle2 : AlertCircle;
  const manual = () => {
    onClose();
    onAddManually();
  };
  function back() {
    if (overview && step === 'permission') {
      setStep('intro');
      setNotice('');
      return;
    }
    onClose();
  }
  return (
    <>
      <span ref={mount} hidden />
      {host && (
        <Dialog.Root
          open
          onOpenChange={(open) => {
            if (!open) onClose();
          }}
        >
          <Dialog.Portal container={host}>
            <Dialog.Content
              className={d.deviceScreen}
              dir={direction}
              data-device-contacts
              onCloseAutoFocus={(event) => {
                if (opener.current?.isConnected) {
                  event.preventDefault();
                  opener.current.focus({ preventScroll: true });
                }
              }}
            >
              <header className={d.deviceHeader}>
                <button type="button" aria-label={copy('common.back')} onClick={back}>
                  <ArrowRight size={20} />
                </button>
                <Dialog.Title>{heading}</Dialog.Title>
              </header>
              <div className={d.deviceContacts}>
                <section
                  className={d.deviceState}
                  data-tone={unavailable ? 'warning' : step === 'results' ? 'success' : 'info'}
                >
                  <span className={d.deviceGlyph}>
                    <Icon size={28} aria-hidden="true" />
                  </span>
                  <h3>{heading}</h3>
                  <Dialog.Description asChild>
                    <p role={supported === false || notice ? 'status' : undefined}>
                      {supported === false ? t.unsupported : notice || t.privacy}
                    </p>
                  </Dialog.Description>
                  {busy && progress.total > 0 && (
                    <p role="status">
                      {t.progress(number(progress.current), number(progress.total))}
                    </p>
                  )}
                  {!!error && <ErrorState error={error} />}
                </section>
                <div className={d.deviceActions}>
                  {supported === false || step === 'denied' ? (
                    <Button type="button" onClick={manual}>
                      {t.manual}
                    </Button>
                  ) : step === 'intro' ? (
                    <Button type="button" onClick={() => setStep('permission')}>
                      {copy('messages.syncChoose')}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => void choose()}
                      disabled={!supported || busy}
                      aria-busy={busy}
                    >
                      {t.choose}
                    </Button>
                  )}
                  {!!matches.length && (
                    <ul className={d.deviceMatches}>
                      {matches.map((match) => (
                        <li key={match.profile.userId}>
                          <Link
                            className={d.devicePerson}
                            href={
                              '/personal/contacts?' +
                              new URLSearchParams({ person: match.profile.userId, from })
                            }
                            aria-label={t.view(match.name || match.profile.displayName)}
                          >
                            <ProfileAvatar
                              name={match.name || match.profile.displayName}
                              photo={match.profile.profilePhoto}
                              className={d.recipientAvatar}
                            />
                            <span className={d.deviceIdentity}>
                              <strong>{match.name || match.profile.displayName}</strong>
                              <small>
                                <bdi dir="ltr">@{match.profile.username}</bdi>
                              </small>
                            </span>
                            <ChevronLeft size={18} />
                          </Link>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={busy || match.profile.isSavedContact}
                            onClick={() => void save(match)}
                          >
                            {match.profile.isSavedContact ? t.saved : t.add}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {supported !== false && step !== 'denied' && (
                    <Button type="button" variant="ghost" onClick={manual}>
                      {t.manual}
                    </Button>
                  )}
                  {step === 'denied' && supported && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => void choose()}
                      disabled={busy}
                    >
                      {t.choose}
                    </Button>
                  )}
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  );
}
