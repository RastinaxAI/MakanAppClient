'use client';
import { useEffect, useRef, useState, type ClipboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { request } from '@/lib/api/client';
import { ApiError, asApiError, retryDelay } from '@/lib/api/errors';
import { ErrorDetails } from '@/components/ui/error-details';
import { latinDigits, number } from '@/lib/formatting';
import type { components } from '@/generated/api/schema';
import {
  mobilePattern,
  codePattern,
  mobileError,
  codeError,
  normalizeMobile,
  normalizeCode,
} from '@/lib/login-input';

function pasteFormatted(
  event: ClipboardEvent<HTMLInputElement>,
  normalize: (value: string) => string,
  update: (input: HTMLInputElement) => void,
) {
  const text = event.clipboardData.getData('text');
  const formatted = normalize(text);
  if (text === formatted) return;
  event.preventDefault();
  const input = event.currentTarget;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  const available = input.maxLength - (input.value.length - (end - start));
  input.setRangeText(formatted.slice(0, Math.max(0, available)), start, end, 'end');
  update(input);
}

export function LoginForm({ accessTesting = false }: { accessTesting?: boolean }) {
  const router = useRouter();
  const [accessNotice, setAccessNotice] = useState('');
  const [challenge, setChallenge] = useState<components['schemas']['RequestOtpResult'] | null>(
      null,
    ),
    [now, setNow] = useState(Date.now()),
    [error, setError] = useState<ApiError | null>(null),
    [rateUntil, setRateUntil] = useState(0),
    [busy, setBusy] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [fieldError, setFieldError] = useState<{ phone?: string; code?: string }>({});
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const phoneField = useRef<HTMLInputElement>(null);
  const codeField = useRef<HTMLInputElement>(null);
  const focusPhone = useRef(false);
  useEffect(() => {
    if (challenge) codeField.current?.focus();
    else if (focusPhone.current) {
      focusPhone.current = false;
      phoneField.current?.focus();
    }
  }, [challenge]);
  useEffect(() => {
    const access = new URLSearchParams(window.location.search).get('access');
    if (access === 'owner-required')
      setAccessNotice('این پنل فقط برای مالک پلتفرم است. دسترسی این حساب تأیید نشد.');
    if (access === 'unavailable')
      setAccessNotice('تأیید دسترسی مالک فعلاً ممکن نیست. کمی بعد دوباره تلاش کنید.');
  }, []);
  useEffect(() => {
    if (!challenge && rateUntil <= Date.now()) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [challenge, rateUntil]);
  const remaining = challenge
    ? Math.max(0, Math.ceil((Date.parse(challenge.expiresAtUtc) - now) / 1000))
    : 0;
  const resendAt = Math.max(rateUntil, challenge ? Date.parse(challenge.resendAvailableAtUtc) : 0);
  const resendRemaining = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const resendTime =
    number(Math.floor(resendRemaining / 60)).padStart(2, '۰') +
    ':' +
    number(resendRemaining % 60).padStart(2, '۰');
  function updatePhone(input: HTMLInputElement) {
    setPhoneNumber(input.value);
    setFieldError({});
  }
  function trackSelection(input: HTMLInputElement) {
    const start = input.selectionStart ?? input.value.length;
    setSelection({ start, end: input.selectionEnd ?? start });
  }
  function updateCode(input: HTMLInputElement) {
    setCodeInput(input.value);
    trackSelection(input);
    setFieldError({});
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || now < rateUntil || (challenge && remaining <= 0)) return;
    const phone = normalizeMobile(phoneNumber);
    const code = normalizeCode(codeInput);
    if (!mobilePattern.test(phone)) {
      setFieldError({ phone: mobileError });
      return;
    }
    if (challenge && !codePattern.test(code)) {
      setFieldError({ code: codeError });
      return;
    }
    setFieldError({});
    setBusy(true);
    setError(null);
    try {
      if (!challenge) {
        const result = await request<components['schemas']['RequestOtpResult']>(
          '/api/auth/challenge',
          { method: 'POST', body: JSON.stringify({ phoneNumber: phone }) },
          undefined,
          { allowAccepted: true },
        );
        setChallenge(result);
        setNow(Date.now());
      } else {
        const result = await request<{ authenticated: true }>('/api/auth/verify', {
          method: 'POST',
          body: JSON.stringify({
            challengeId: challenge.challengeId,
            phoneNumber: phone,
            code,
            deviceName: 'Makan Management Web',
          }),
        });
        if (result?.authenticated !== true) throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
        router.replace('/admin');
      }
    } catch (e) {
      const err = asApiError(e);
      setError(err);
      const delay = retryDelay(err);
      if (delay !== undefined) {
        const at = Date.now();
        setNow(at);
        setRateUntil(at + delay * 1000);
      }
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    if (!challenge || now < resendAt || busy) return;
    setBusy(true);
    setError(null);
    try {
      setChallenge(
        await request(
          '/api/auth/challenge',
          {
            method: 'POST',
            body: JSON.stringify({
              phoneNumber: normalizeMobile(phoneNumber),
            }),
          },
          undefined,
          { allowAccepted: true },
        ),
      );
      setCodeInput('');
      setSelection({ start: 0, end: 0 });
      setFieldError({});
      setNow(Date.now());
    } catch (e) {
      const err = asApiError(e);
      setError(err);
      const delay = retryDelay(err);
      if (delay !== undefined) {
        const at = Date.now();
        setNow(at);
        setRateUntil(at + delay * 1000);
      }
    } finally {
      setBusy(false);
    }
  }
  const visibleCode = latinDigits(codeInput).replace(/\d/g, (digit) => number(Number(digit)));
  return (
    <div
      className="login-page"
      dir="rtl"
      data-application="makan-management-panel"
      data-screen="owner-login"
    >
      <header className="login-header">
        <span className="login-brand-mark" aria-hidden="true">
          <span>
            <img src="/design/admin/login-brand-mark.svg" alt="" />
          </span>
        </span>
        <span>ماکان</span>
      </header>
      <main className="login-main">
        <div className="login-form-wrap">
          <div className="login-heading">
            <h1>{challenge ? 'کد ورود را وارد کنید' : 'ورود به پنل مدیریت'}</h1>
            <p id="login-intro">
              {challenge
                ? 'کد شش‌رقمی ارسال‌شده به شمارهٔ زیر را وارد کنید.'
                : 'با شماره همراه حساب مالک پلتفرم وارد شوید.'}
            </p>
          </div>
          {accessTesting && (
            <div className="form-message" role="status">
              آزمون کد ورود روی سرور واقعی فعال است. نقش مالک هنوز پیکربندی نشده؛ تأیید کد به‌تنهایی
              اجازه ورود به پنل نمی‌دهد.
            </div>
          )}
          {accessNotice && (
            <div className="form-message error" role="alert">
              {accessNotice}
            </div>
          )}
          <form className="login-form" onSubmit={submit} noValidate>
            {!challenge ? (
              <div className="login-phone">
                <label htmlFor="phone-number">شماره همراه</label>
                <input
                  id="phone-number"
                  ref={phoneField}
                  dir="ltr"
                  type="tel"
                  autoComplete="tel"
                  inputMode="numeric"
                  maxLength={11}
                  placeholder="0912 000 0000"
                  name="phoneNumber"
                  aria-describedby={fieldError.phone ? 'phone-error phone-help' : 'phone-help'}
                  aria-invalid={!!fieldError.phone}
                  value={phoneNumber}
                  onChange={(event) => updatePhone(event.currentTarget)}
                  onPaste={(event) => pasteFormatted(event, normalizeMobile, updatePhone)}
                />
                <span id="phone-help" className="sr-only">
                  {mobileError}
                </span>
                {fieldError.phone && (
                  <p id="phone-error" className="field-error" role="alert">
                    {fieldError.phone}
                  </p>
                )}
              </div>
            ) : (
              <div className="login-code-fields">
                <bdi className="login-destination" id="login-destination" dir="ltr">
                  {normalizeMobile(phoneNumber).replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3')}
                </bdi>
                <label htmlFor="otp-code">کد ورود</label>
                <div className="login-otp" dir="ltr">
                  <div className="login-otp-slots" aria-hidden="true">
                    {Array.from({ length: 6 }, (_, index) => (
                      <span
                        key={index}
                        className="login-otp-slot"
                        data-active={index === Math.min(selection.start, 5)}
                        data-selected={index >= selection.start && index < selection.end}
                      >
                        {visibleCode[index]}
                      </span>
                    ))}
                  </div>
                  <input
                    id="otp-code"
                    ref={codeField}
                    className="login-otp-input"
                    dir="ltr"
                    type="text"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    spellCheck={false}
                    maxLength={6}
                    name="code"
                    aria-describedby={
                      'login-intro login-destination' + (fieldError.code ? ' otp-error' : '')
                    }
                    aria-invalid={!!fieldError.code}
                    value={codeInput}
                    onChange={(event) => updateCode(event.currentTarget)}
                    onPaste={(event) => pasteFormatted(event, normalizeCode, updateCode)}
                    onSelect={(event) => trackSelection(event.currentTarget)}
                    onClick={(event) => {
                      const input = event.currentTarget;
                      if (event.detail !== 1 || input.selectionStart !== input.selectionEnd) return;
                      const bounds = input.getBoundingClientRect();
                      const slot = Math.max(
                        0,
                        Math.min(5, Math.floor(((event.clientX - bounds.left) * 6) / bounds.width)),
                      );
                      input.setSelectionRange(slot, slot);
                      trackSelection(input);
                    }}
                  />
                </div>
                {fieldError.code && (
                  <p id="otp-error" className="field-error" role="alert">
                    {fieldError.code}
                  </p>
                )}
                <div className="login-resend">
                  {remaining <= 0 && <span role="status">اعتبار کد تمام شده است</span>}
                  {resendRemaining > 0 ? (
                    <span>
                      ارسال مجدد تا <bdi dir="ltr">{resendTime}</bdi>
                    </span>
                  ) : (
                    <button
                      className="login-resend-button"
                      type="button"
                      disabled={busy}
                      onClick={() => void resend()}
                    >
                      ارسال دوباره کد
                    </button>
                  )}
                </div>
              </div>
            )}
            {error && (
              <div className="form-message error" role="alert">
                {error.message}
                <ErrorDetails error={error} />
              </div>
            )}
            <Button
              className="login-submit"
              type="submit"
              disabled={busy || now < rateUntil || (!!challenge && remaining <= 0)}
            >
              {busy ? 'لطفاً صبر کنید…' : challenge ? 'تأیید و ورود' : 'دریافت کد ورود'}
            </Button>
            {challenge && (
              <Button
                variant="ghost"
                className="login-change-number"
                type="button"
                disabled={busy}
                onClick={() => {
                  focusPhone.current = true;
                  setChallenge(null);
                  setError(null);
                  setCodeInput('');
                  setSelection({ start: 0, end: 0 });
                  setFieldError({});
                }}
              >
                تغییر شماره همراه
              </Button>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}
