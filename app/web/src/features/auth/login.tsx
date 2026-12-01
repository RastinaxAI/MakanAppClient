'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { OtpField, PhoneField } from '@/components/ui/input';

import type { components } from '@/generated/api/schema';
import { request } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { loginFailureMessage } from '@/lib/auth-feedback';
import {
  normalizeAuthDigits,
  iranPhoneInput,
  iranPhoneForAuth,
  validLoginPhone,
  validLoginOtp,
  phoneInputMessage,
  otpInputMessage,
} from '@/lib/auth-identifiers';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ClipboardEvent } from 'react';
import { useForm } from 'react-hook-form';
import dynamic from 'next/dynamic';
const LoginHelp = dynamic(() => import('./login-help'));
const LoginResume = dynamic(() => import('./login-resume'));
import {
  takeBrowserAuthReturn,
  peekBrowserAuthReturn,
  safeAuthReturnPath,
} from '@/lib/auth-return';
import { AuthLayout } from './auth-layout';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/ui/brand';
import { FigmaIcon } from '@/components/ui/figma-icon';
import s from './login.module.css';
import { useI18n } from '@/content/i18n';
import { useRuntimeConfig } from '@/components/runtime-bootstrap';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForLoginForm = { text_324357b2beef: defaultInterfaceCopy.text_324357b2beef };

type LoginValues = { phoneNumber: string; code: string };
export function LoginForm({ returnPath = null }: { returnPath?: string | null } = {}) {
  const uiText = useInterfaceCopy(interfaceCopyForLoginForm);

  const { t } = useI18n();
  const authBase = useRuntimeConfig().apiBaseUrl + '/auth';
  const router = useRouter();
  const [challenge, setChallenge] = useState<components['schemas']['RequestOtpResult'] | null>(
      null,
    ),
    [now, setNow] = useState(Date.now()),
    [error, setError] = useState<ApiError | null>(null),
    [rateUntil, setRateUntil] = useState(0),
    [busy, setBusy] = useState(false);
  const operation = useRef(false);
  const [help, setHelp] = useState(false);
  const [resume, setResume] = useState(false);
  const helpTrigger = useRef<HTMLButtonElement | null>(null);
  const editPhoneAfterHelp = useRef(false);
  const form = useForm<LoginValues>({
    defaultValues: { phoneNumber: '', code: '' },
  });
  useEffect(() => {
    if (peekBrowserAuthReturn()) setResume(true);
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
  function pasteIdentifier(
    event: ClipboardEvent<HTMLInputElement>,
    field: keyof LoginValues,
    limit: number,
  ) {
    const input = event.currentTarget;
    const pasted = normalizeAuthDigits(event.clipboardData.getData('text')).replace(/[^0-9]/g, '');
    const combined =
      input.value.slice(0, input.selectionStart ?? 0) +
      pasted +
      input.value.slice(input.selectionEnd ?? input.value.length);
    const candidate = field === 'phoneNumber' ? iranPhoneInput(combined) : combined;
    event.preventDefault();
    if (candidate.length > limit) {
      form.setError(field, { message: field === 'code' ? otpInputMessage : phoneInputMessage });
      return;
    }
    form.setValue(field, candidate, {
      shouldDirty: true,
      shouldValidate: field !== 'code' || candidate.length === 6,
    });
    if (field === 'code' && candidate.length < 6) form.clearErrors(field);
  }
  async function submit(values: LoginValues) {
    if (operation.current) return;
    const phoneNumber = iranPhoneForAuth(values.phoneNumber);
    if (!validLoginPhone(phoneNumber)) {
      form.setError('phoneNumber', { message: phoneInputMessage });
      return;
    }
    operation.current = true;
    setBusy(true);
    setError(null);
    try {
      if (!challenge) {
        const result = await request<components['schemas']['RequestOtpResult']>(
          `${authBase}/challenge`,
          { method: 'POST', body: JSON.stringify({ phoneNumber }) },
        );
        setChallenge(result);
        setNow(Date.now());
      } else {
        const code = normalizeAuthDigits(values.code ?? '');
        if (!validLoginOtp(code)) {
          form.setError('code', { message: otpInputMessage });
          return;
        }
        await request<{ authenticated: true }>(`${authBase}/verify`, {
          method: 'POST',
          body: JSON.stringify({
            challengeId: challenge.challengeId,
            phoneNumber,
            code,
            deviceName: 'Makan Client Web',
          }),
        });
        const channel = new BroadcastChannel('makan-client-session');
        channel.postMessage('changed');
        channel.close();
        // Cross the session boundary through the server guard with the exact safe
        // URL, including its fragment, rather than reusing the prior route cache.
        window.location.replace(
          takeBrowserAuthReturn() ?? safeAuthReturnPath(returnPath) ?? '/personal/workspaces',
        );
      }
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError(503);
      setError(err);
      if (err.status === 429) setRateUntil(Date.now() + (err.problem.retryAfter ?? 60) * 1000);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }
  async function resend() {
    if (now < resendAt || busy || operation.current) return;
    operation.current = true;
    setBusy(true);
    setError(null);
    try {
      setChallenge(
        await request(`${authBase}/challenge`, {
          method: 'POST',
          body: JSON.stringify({
            phoneNumber: iranPhoneForAuth(form.getValues('phoneNumber')),
          }),
        }),
      );
      form.setValue('code', '');
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError(503);
      setError(err);
      if (err.status === 429) setRateUntil(Date.now() + (err.problem.retryAfter ?? 60) * 1000);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }
  const phone = form.watch('phoneNumber'),
    code = form.watch('code');
  const activeField = challenge ? 'code' : 'phoneNumber';
  const phoneRegistration = form.register('phoneNumber', {
    validate: (value) => validLoginPhone(iranPhoneForAuth(value)) || phoneInputMessage,
  });
  const codeRegistration = form.register('code', {
    validate: (value) => !challenge || validLoginOtp(value) || otpInputMessage,
  });
  const registration = challenge ? codeRegistration : phoneRegistration;
  const issue = form.formState.errors[activeField]?.message;
  const unavailable =
    busy ||
    form.formState.isSubmitting ||
    now < rateUntil ||
    (!!challenge && (remaining <= 0 || !validLoginOtp(code)));
  function back() {
    if (challenge) {
      setChallenge(null);
      setError(null);
      form.setValue('code', '');
    } else router.push('/welcome');
  }
  function identifierInput(value: string) {
    const digits =
      activeField === 'phoneNumber'
        ? iranPhoneInput(value)
        : normalizeAuthDigits(value).replace(/[^0-9]/g, '');
    form.setValue(activeField, digits, {
      shouldDirty: true,
      shouldValidate: activeField !== 'code' || digits.length === 6,
    });
    if (activeField === 'code' && digits.length < 6) form.clearErrors(activeField);
  }
  const IdentifierInput = challenge ? OtpField : PhoneField;
  return (
    <>
      <AuthLayout>
        <form
          className={s.form}
          onSubmit={form.handleSubmit(submit)}
          noValidate
          data-auth-step={challenge ? 'code' : 'phone'}
          aria-label={t(challenge ? 'auth.otpLabel' : 'auth.formLabel')}
        >
          <div className={s.card}>
            <div className={s.authMark} data-auth-mark>
              <BrandMark size={72} letter={t('auth.mark')} appearance="glyph" />
            </div>
            <div className={s.identity} data-auth-identity>
              <h1>{t(challenge ? 'auth.codeTitle' : 'auth.welcome')}</h1>
              <p>{t(challenge ? 'auth.codeIntro' : 'auth.intro')}</p>
            </div>
            <div className={s.controls} data-auth-controls>
              <div className={s.field}>
                <label htmlFor={challenge ? 'otp-code' : 'phone-number'}>
                  {t(challenge ? 'auth.otp' : 'auth.phone')}
                </label>
                <IdentifierInput
                  {...registration}
                  id={challenge ? 'otp-code' : 'phone-number'}
                  data-ui={challenge ? 'otp-input' : undefined}
                  aria-label={t(
                    challenge ? 'auth.otpAccessibleLabel' : 'auth.phoneAccessibleLabel',
                  )}
                  type={challenge ? 'text' : 'tel'}
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete={challenge ? 'one-time-code' : 'tel-national'}
                  value={challenge ? code : phone}
                  maxLength={challenge ? 6 : 11}
                  minLength={challenge ? 6 : 10}
                  pattern={challenge ? '[0-9]{6}' : '9[0-9]{9}'}
                  placeholder={challenge ? undefined : t('auth.phonePlaceholder')}
                  aria-required="true"
                  autoFocus
                  key={activeField}
                  disabled={busy}
                  aria-invalid={!!issue}
                  aria-describedby={issue ? 'identifier-error' : undefined}
                  onKeyDown={(event) => {
                    if (
                      event.key.length === 1 &&
                      !event.ctrlKey &&
                      !event.metaKey &&
                      !event.altKey &&
                      !/^[0-9۰-۹٠-٩]$/.test(event.key)
                    )
                      event.preventDefault();
                  }}
                  onChange={(event) => identifierInput(event.target.value)}
                  onPaste={(event) => pasteIdentifier(event, activeField, challenge ? 6 : 10)}
                />
                {issue && (
                  <p id="identifier-error" role="alert" className={s.error}>
                    {issue}
                  </p>
                )}
              </div>
              <button
                ref={helpTrigger}
                type="button"
                data-auth-policy
                aria-haspopup="dialog"
                aria-describedby="auth-help-description"
                className={s.privacyNotice}
                onClick={(event) => {
                  helpTrigger.current = event.currentTarget;
                  setHelp(true);
                }}
              >
                <span id="auth-help-title" className={s.noticeTitle}>
                  <FigmaIcon name="check" size={22} monochrome />
                  {t(challenge ? 'auth.resendTitle' : 'auth.privacyTitle')}
                </span>
                <span id="auth-help-description">
                  {t(challenge ? 'auth.resendBody' : 'auth.privacyBody')}
                </span>
                {!challenge && (
                  <span id="auth-policy-purpose" className={s.srOnly}>
                    {t('auth.policyLabel')}
                  </span>
                )}
              </button>
              {error && (
                <div className={s.error} role="alert">
                  {loginFailureMessage(error, !!challenge)}
                  {error.problem.traceId && (
                    <small>
                      {uiText.text_324357b2beef}
                      <bdi dir="ltr">{error.problem.traceId}</bdi>
                    </small>
                  )}
                </div>
              )}
              <footer className={s.actions}>
                <Button type="submit" disabled={unavailable} loading={busy}>
                  {t(challenge ? 'auth.verify' : 'auth.sendCode')}
                </Button>
              </footer>
            </div>
            <button
              type="button"
              className={s.terms}
              onClick={(event) => {
                helpTrigger.current = event.currentTarget;
                setHelp(true);
              }}
            >
              {t('auth.terms')}
            </button>
          </div>
        </form>
      </AuthLayout>
      {help && (
        <LoginHelp
          onClose={() => setHelp(false)}
          returnFocus={() => {
            if (editPhoneAfterHelp.current) {
              editPhoneAfterHelp.current = false;
              form.setFocus('phoneNumber');
            } else helpTrigger.current?.focus();
          }}
        >
          {challenge && (
            <div className={s.codeActions}>
              <Button
                variant="ghost"
                type="button"
                disabled={busy}
                onClick={() => {
                  editPhoneAfterHelp.current = true;
                  setHelp(false);
                  back();
                }}
              >
                {t('auth.editPhone')}
              </Button>
              <Button
                variant="secondary"
                type="button"
                disabled={busy || now < resendAt}
                onClick={() => void resend()}
              >
                {now >= resendAt
                  ? t('auth.resend')
                  : t('auth.resendIn', { count: Math.max(0, Math.ceil((resendAt - now) / 1000)) })}
              </Button>
            </div>
          )}
        </LoginHelp>
      )}
      {resume && <LoginResume onClose={() => setResume(false)} />}
    </>
  );
}
