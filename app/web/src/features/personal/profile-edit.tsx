'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { FieldGroup, Input as NativeInput, Textarea } from '@/components/ui/input';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from '@/components/ui/icons';
import { NotificationLink } from '@/components/navigation/notification-link';
import { Button } from '@/components/ui/button';
import { JalaliDateInput } from '@/components/ui/jalali-date-input';
import { ErrorState } from '@/components/ui/states';
import { ProductPage } from '@/components/layout/product-page';
import { DataField } from '@/components/ui/data-list';
import { useUnsavedChanges } from '@/components/hooks/use-unsaved-changes';
import { usePersonal } from './provider';
import { ProfilePhotoEditor } from './profile-photo';
import { localToday, profilePatch } from './profile-model';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForPersonalProfileEdit = {
  text_173fec6019a6: defaultInterfaceCopy.text_173fec6019a6,
  text_3fe7ba4a2131: defaultInterfaceCopy.text_3fe7ba4a2131,
  text_5903c1c121cb: defaultInterfaceCopy.text_5903c1c121cb,
  text_69c1e5b1fe20: defaultInterfaceCopy.text_69c1e5b1fe20,
  text_79778d4644fa: defaultInterfaceCopy.text_79778d4644fa,
  text_7bc42d578dfb: defaultInterfaceCopy.text_7bc42d578dfb,
  text_7f941e8233a2: defaultInterfaceCopy.text_7f941e8233a2,
  text_9329e1335db1: defaultInterfaceCopy.text_9329e1335db1,
  text_a2af9c4ab7db: defaultInterfaceCopy.text_a2af9c4ab7db,
  text_b5ef00b1806f: defaultInterfaceCopy.text_b5ef00b1806f,
  v101Ui: defaultInterfaceCopy.v101Ui,
  v6Ui: defaultInterfaceCopy.v6Ui,
};

export function PersonalProfileEdit() {
  const uiText = useInterfaceCopy(interfaceCopyForPersonalProfileEdit);

  const { session, call, reload } = usePersonal(),
    router = useRouter();
  const [values, setValues] = useState({
    firstName: session.user.firstName ?? '',
    lastName: session.user.lastName ?? '',
    displayName: session.user.displayName ?? '',
    username: session.user.username ?? '',
    dateOfBirth: session.user.dateOfBirth ?? '',
    bio: session.user.bio ?? '',
  });
  const [busy, setBusy] = useState(false),
    [photoBusy, setPhotoBusy] = useState(false),
    [error, setError] = useState<unknown>();
  const dirty = Object.entries(values).some(
    ([key, value]) => value !== (session.user[key as keyof typeof values] ?? ''),
  );
  useUnsavedChanges(dirty);
  return (
    <ProductPage
      id="MK-335"
      title={uiText.text_7f941e8233a2}
      subtitle={uiText.v6Ui.personalIdentity}
      headerTools={<NotificationLink />}
      contentWidth={780}
      back="/personal/profile"
      actions={
        <Button form="profile-edit" type="submit" disabled={busy || photoBusy} loading={busy}>
          {!busy && <Check size={18} />}
          {uiText.text_a2af9c4ab7db}
        </Button>
      }
    >
      <ProfilePhotoEditor compact disabled={busy || dirty} onBusyChange={setPhotoBusy} />
      <form
        id="profile-edit"
        data-profile-form
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy || photoBusy) return;
          setBusy(true);
          setError(undefined);
          try {
            await call('/api/v1/me/profile', {
              method: 'PATCH',
              body: JSON.stringify(profilePatch(values)),
            });
            await reload();
            router.replace('/personal/profile');
          } catch (e) {
            setError(e);
          } finally {
            setBusy(false);
          }
        }}
      >
        <FieldGroup>
          {(
            [
              { key: 'firstName', label: uiText.text_69c1e5b1fe20, autoComplete: 'given-name' },
              { key: 'lastName', label: uiText.text_3fe7ba4a2131, autoComplete: 'family-name' },
            ] as const
          ).map((field) => (
            <DataField key={field.key} label={field.label}>
              <NativeInput
                disabled={busy || photoBusy}
                autoComplete={field.autoComplete}
                value={values[field.key]}
                onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
              />
            </DataField>
          ))}
        </FieldGroup>
        <DataField label={uiText.text_5903c1c121cb}>
          <NativeInput
            disabled={busy || photoBusy}
            autoComplete="nickname"
            value={values.displayName}
            onChange={(event) => setValues((old) => ({ ...old, displayName: event.target.value }))}
          />
        </DataField>
        <DataField label={uiText.text_173fec6019a6}>
          <NativeInput
            disabled={busy || photoBusy}
            dir="ltr"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={values.username}
            onChange={(e) => setValues((v) => ({ ...v, username: e.target.value }))}
          />
        </DataField>
        <DataField
          label={uiText.text_7bc42d578dfb}
          hint={
            uiText.text_9329e1335db1 +
            (session.user.dateOfBirth && !values.dateOfBirth ? uiText.text_79778d4644fa : '')
          }
        >
          <JalaliDateInput
            value={values.dateOfBirth}
            max={localToday()}
            disabled={busy || photoBusy}
            onValueChange={(dateOfBirth) => setValues((v) => ({ ...v, dateOfBirth }))}
          />
        </DataField>
        <DataField label={uiText.v101Ui.bio} hint={uiText.v101Ui.bioHint}>
          <Textarea
            maxLength={500}
            disabled={busy || photoBusy}
            value={values.bio}
            onChange={(event) => setValues((old) => ({ ...old, bio: event.target.value }))}
          />
        </DataField>
        {!!error && <ErrorState error={error} />}
      </form>
    </ProductPage>
  );
}
