'use client';
import { Input as NativeInput, PhoneField } from '@/components/ui/input';

import { uiClass } from '@/components/v5/classes';

import * as uiText from '@/content/fa';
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
import { persianDigits } from '@/lib/formatting';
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
import { CircleHelp, LoaderCircle } from 'lucide-react';
import { FigmaIcon } from '@/components/ui/figma-icon';
import s from './login.module.css';
import { network } from '@/config/network';
type LoginValues = { phoneNumber: string; code: string };
export function LoginForm({ returnPath = null }: { returnPath?: string | null } = {}) {
  const authBase = network.clientApiPrefix + '/auth';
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
        setTimeout(() => document.getElementById('otp-code')?.focus(), 50);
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
  const IdentifierInput = challenge ? NativeInput : PhoneField;
  const canonicalPhone = iranPhoneForAuth(phone);
  return (
    <>
      <AuthLayout>
        <form
          className={uiClass('rx-main ' + s.form)}
          onSubmit={form.handleSubmit(submit)}
          noValidate
          data-auth-step={challenge ? 'code' : 'phone'}
          aria-label={challenge ? uiText.text_7f02906d0bda : uiText.text_a307da4d1ec4}
        >
          <header className={uiClass('rx-head ' + s.header)}>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={uiClass('rx-icon-button rx-back')}
              onClick={back}
              disabled={busy}
              aria-label={uiText.common_back}
            >
              <FigmaIcon name="chevron-right" />
            </Button>
            <span className={s.headerHint}>{uiText.loginPresentation.headerHint}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={s.helpButton}
              onClick={(event) => {
                helpTrigger.current = event.currentTarget;
                setHelp(true);
              }}
            >
              <CircleHelp size={18} />
              {uiText.text_a0f446ea0a11}
            </Button>
          </header>
          <div className={uiClass('rx-content')}>
            <div className={uiClass('rx-workspace')}>
              <div className={uiClass('rx-body-grid')}>
                <div className={s.column}>
                  <div className={s.identity}>
                    <div className={s.brandLockup}>
                      <div className={s.authMark} data-auth-mark>
                        <BrandMark size={80} />
                      </div>
                      <div>
                        <p className={s.wordmark}>{uiText.loginPresentation.name}</p>
                        <p className={s.brandCaption}>{uiText.loginPresentation.brandCaption}</p>
                      </div>
                    </div>
                    <div className={s.heroDetails}>
                      <h2>{uiText.loginPresentation.heroTitle}</h2>
                      <p>{uiText.loginPresentation.heroDescription}</p>
                      <ul className={s.features}>
                        {(
                          [
                            [
                              'school',
                              uiText.navigation_education,
                              uiText.loginPresentation.educationFeature,
                            ],
                            [
                              'message-circle',
                              uiText.navigation_messages,
                              uiText.loginPresentation.messagesFeature,
                            ],
                            [
                              'sparkles',
                              uiText.navigation_assistant,
                              uiText.loginPresentation.assistantFeature,
                            ],
                          ] as const
                        ).map(([icon, title, description]) => (
                          <li key={icon}>
                            <span className={s.featureIcon}>
                              <FigmaIcon name={icon} size={22} />
                            </span>
                            <div>
                              <strong>{title}</strong>
                              <p>{description}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className={s.controls}>
                    <div className={s.formIntro}>
                      <span>{uiText.loginPresentation.accountLabel}</span>
                      <h1>
                        {challenge
                          ? uiText.loginPresentation.codeTitle
                          : uiText.loginPresentation.phoneTitle}
                      </h1>
                      <p>
                        {challenge ? (
                          <>
                            {uiText.liveFigmaAuth.destinationPrefix}
                            <bdi dir="ltr">
                              {persianDigits(
                                canonicalPhone.slice(0, 4) + '•••••' + canonicalPhone.slice(-2),
                              )}
                            </bdi>
                            {uiText.liveFigmaAuth.destinationSuffix}
                          </>
                        ) : (
                          uiText.loginPresentation.phoneIntro
                        )}
                      </p>
                    </div>
                    <ol className={s.steps} aria-label={uiText.loginPresentation.steps}>
                      <li
                        aria-current={!challenge ? 'step' : undefined}
                        data-complete={!!challenge}
                      >
                        <span aria-hidden="true">{uiText.loginPresentation.phoneStepNumber}</span>
                        {uiText.loginPresentation.phoneStep}
                      </li>
                      <li aria-current={challenge ? 'step' : undefined}>
                        <span aria-hidden="true">{uiText.loginPresentation.codeStepNumber}</span>
                        {uiText.loginPresentation.codeStep}
                      </li>
                    </ol>
                    <section className={s.loginCard}>
                      <div className={uiClass(s.field)}>
                        <label htmlFor={challenge ? 'otp-code' : 'phone-number'}>
                          {challenge ? uiText.auth_codeLabel : uiText.auth_phoneLabel}
                          <span aria-hidden="true" className={s.required}>
                            {' '}
                            *
                          </span>
                        </label>
                        <div>
                          <IdentifierInput
                            {...registration}
                            id={challenge ? 'otp-code' : 'phone-number'}
                            data-ui={challenge ? 'otp-input' : undefined}
                            aria-label={challenge ? uiText.auth_codeLabel : uiText.auth_phoneLabel}
                            type={challenge ? 'text' : 'tel'}
                            className={challenge ? s.codeValue : undefined}
                            dir="ltr"
                            inputMode="numeric"
                            autoComplete={challenge ? 'one-time-code' : 'tel-national'}
                            value={challenge ? code : phone}
                            maxLength={challenge ? 6 : 11}
                            minLength={challenge ? 6 : 10}
                            pattern={challenge ? '[0-9]{6}' : '9[0-9]{9}'}
                            placeholder={challenge ? undefined : uiText.v101Ui.phonePlaceholder}
                            aria-required="true"
                            autoFocus
                            key={activeField}
                            disabled={busy}
                            aria-invalid={!!issue}
                            aria-describedby={issue ? 'identifier-error' : 'identifier-hint'}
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
                            onPaste={(event) =>
                              pasteIdentifier(event, activeField, challenge ? 6 : 10)
                            }
                          />
                        </div>
                        {issue ? (
                          <p id="identifier-error" role="alert" className={uiClass(s.error)}>
                            {issue}
                          </p>
                        ) : (
                          <p id="identifier-hint" className={s.hint}>
                            {challenge ? uiText.liveFigmaAuth.codeHint : uiText.v101Ui.phoneExample}
                          </p>
                        )}
                      </div>
                      {challenge && (
                        <>
                          <div className={uiClass(s.codeActions)}>
                            <Button
                              variant="ghost"
                              type="button"
                              className={uiClass(s.edit)}
                              disabled={busy}
                              onClick={back}
                            >
                              {uiText.text_8ec609305663}
                            </Button>
                            {now >= resendAt && (
                              <Button
                                variant="ghost"
                                type="button"
                                className={uiClass(s.edit)}
                                disabled={busy}
                                onClick={() => void resend()}
                              >
                                {uiText.text_cbe0e1ea7c4c}
                              </Button>
                            )}
                          </div>
                          <div className={s.privacyNotice} role="status">
                            <FigmaIcon name="info" size={18} />
                            <span>{uiText.liveFigmaAuth.resendHint}</span>
                          </div>
                        </>
                      )}
                      {!challenge && (
                        <button
                          ref={helpTrigger}
                          type="button"
                          data-auth-policy
                          aria-haspopup="dialog"
                          aria-label={uiText.text_7982e7b03d4c}
                          className={s.privacyNotice}
                          onClick={(event) => {
                            helpTrigger.current = event.currentTarget;
                            setHelp(true);
                          }}
                        >
                          <FigmaIcon name="info" size={18} />
                          <span>{uiText.v6Ui.authPrivacy}</span>
                        </button>
                      )}
                      {error && (
                        <div className={uiClass('mk-auth-error')} role="alert">
                          {loginFailureMessage(error, !!challenge)}
                          {error.problem.traceId && (
                            <small>
                              {uiText.text_324357b2beef}
                              <bdi dir="ltr">{error.problem.traceId}</bdi>
                            </small>
                          )}
                        </div>
                      )}
                    </section>
                    <footer className={uiClass('rx-bottom-actions ' + s.actions)}>
                      <Button type="submit" disabled={unavailable} aria-busy={busy}>
                        {busy ? (
                          <LoaderCircle className={uiClass(s.spinner)} size={18} />
                        ) : challenge ? (
                          <FigmaIcon name="check" />
                        ) : (
                          <FigmaIcon name="arrow-left" />
                        )}{' '}
                        {busy
                          ? uiText.text_ee2ee0a2117a
                          : challenge
                            ? uiText.auth_verify
                            : uiText.auth_requestCode}
                      </Button>
                    </footer>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </AuthLayout>
      {help && <LoginHelp onClose={() => setHelp(false)} returnFocus={helpTrigger} />}
      {resume && <LoginResume onClose={() => setResume(false)} />}
    </>
  );
}
