'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { useRef, useState } from 'react';
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

import { ProductPage } from '@/components/layout/product-page';
import { Button } from '@/components/ui/button';
import { Input, PhoneField } from '@/components/ui/input';
import { ErrorState } from '@/components/ui/states';
import { NotificationLink } from '@/components/navigation/notification-link';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { useUnsavedChanges } from '@/components/hooks/use-unsaved-changes';
import { latinDigits } from '@/lib/formatting';
import { iranPhoneInput } from '@/lib/auth-identifiers';
import { ApiError } from '@/lib/api/errors';
import { usePersonal } from '../provider';
import type { components } from '@/generated/api/schema';
import s from './directory.module.css';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForContactPhoneForm = {
  text_c068733f39cf: defaultInterfaceCopy.text_c068733f39cf,
  v101Ui: defaultInterfaceCopy.v101Ui,
  v6Ui: defaultInterfaceCopy.v6Ui,
};

type S = components['schemas'];
export function ContactPhoneForm({
  onBack,
  onSaved,
}: {
  onBack: () => void;
  onSaved: () => Promise<void>;
}) {
  const { v6Ui: t, text_c068733f39cf, v101Ui } = useInterfaceCopy(interfaceCopyForContactPhoneForm);

  const { session, call } = usePersonal();
  const submitting = useRef(false);
  const [name, setName] = useState(''),
    [callingCode, setCallingCode] = useState('98'),
    [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(),
    [invalid, setInvalid] = useState(''),
    [saved, setSaved] = useState(false);
  useUnsavedChanges(!saved && !!(name || phone));
  return (
    <ProductPage
      id="CON-02"
      title={t.addContact}
      subtitle={t.personalIdentity}
      back="/personal/contacts"
      onBack={onBack}
      backWithinPage
      deep
      kind="form"
      headerTools={<NotificationLink />}
      actions={
        <Button
          form="phone-contact"
          type="submit"
          disabled={busy || !name.trim() || !phone.trim()}
          aria-busy={busy}
        >
          <FigmaIcon name="check" />
          {t.saveContact}
        </Button>
      }
    >
      <form
        className={s.phoneForm}
        id="phone-contact"
        data-contact-phone-form
        data-layout-owned
        onSubmit={async (event) => {
          event.preventDefault();
          if (submitting.current) return;
          const normalized = parsePhoneNumberFromString(
            '+' + callingCode + latinDigits(phone).trim(),
          );
          if (!name.trim() || !normalized?.isValid()) {
            setInvalid(t.invalidPhone);
            return;
          }
          submitting.current = true;
          setBusy(true);
          setError(undefined);
          setInvalid('');
          try {
            const resolved = await call<S['PeopleResolveResult']>('/api/v1/people/resolve', {
              method: 'POST',
              body: JSON.stringify({
                phoneNumber: normalized.number,
                username: null,
              } satisfies S['ResolvePersonCommand']),
            });
            const person = resolved.isDiscoverable ? resolved.profile : null;
            if (!person) {
              setInvalid(t.contactNotFound);
              return;
            }
            if (person.userId === session.user.id) {
              setInvalid(text_c068733f39cf);
              return;
            }
            const result = await call<S['UserContactResult']>('/api/v1/contacts', {
              method: 'POST',
              body: JSON.stringify({
                contactUserId: person.userId,
                savedName: name.trim(),
              } satisfies S['SaveUserContactCommand']),
            });
            if (result.contactUserId !== person.userId)
              throw new ApiError(502, { code: 'CONTRACT_MISMATCH' });
            setSaved(true);
            await onSaved();
          } catch (e) {
            setError(e);
          } finally {
            submitting.current = false;
            setBusy(false);
          }
        }}
      >
        <div className={s.phoneLead}>
          <h2>{t.contactLead}</h2>
          <p>{t.contactHint}</p>
        </div>
        <label className={s.phoneField}>
          <span>
            {t.contactName}{' '}
            <span className={s.required} aria-hidden="true">
              *
            </span>
          </span>
          <Input
            aria-label={t.contactName}
            autoComplete="name"
            required
            maxLength={200}
            value={name}
            disabled={busy}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className={s.phoneField}>
          <span>
            {t.contactPhone}{' '}
            <span className={s.required} aria-hidden="true">
              *
            </span>
          </span>
          <PhoneField
            aria-label={t.contactPhone}
            prefix={'+' + callingCode}
            type="tel"
            dir="ltr"
            inputMode="tel"
            autoComplete="tel-national"
            required
            value={phone}
            placeholder={callingCode === '98' ? v101Ui.phonePlaceholder : undefined}
            disabled={busy}
            aria-invalid={!!invalid}
            aria-describedby="contact-phone-help"
            onChange={(e) => {
              const raw = latinDigits(e.target.value).trim();
              const international = /^(\+|00)/.test(raw)
                ? parsePhoneNumberFromString(raw.replace(/^00/, '+'))
                : undefined;
              // Explicit international entry remains supported by the existing
              // contact API; the default Iranian state matches the inline field.
              if (international) {
                setCallingCode(international.countryCallingCode);
                setPhone(international.nationalNumber);
              } else if (!raw) {
                setCallingCode('98');
                setPhone('');
              } else setPhone(callingCode === '98' ? iranPhoneInput(raw) : raw);
              setInvalid('');
            }}
          />
          <small id="contact-phone-help" role={invalid ? 'alert' : undefined}>
            {invalid || (callingCode === '98' ? v101Ui.phoneExample : t.contactExample)}
          </small>
        </label>
        <div className={s.phoneNotice}>
          <FigmaIcon name="info" size={18} />
          <p>{t.contactPrivacy}</p>
        </div>
        {!!error && <ErrorState error={error} />}
      </form>
    </ProductPage>
  );
}
