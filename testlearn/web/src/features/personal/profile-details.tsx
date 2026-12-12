'use client';
import { useInterfaceCopy } from '@/content/i18n';

import { uiClass } from '@/components/ui/classes';

import { ProductPage } from '@/components/layout/product-page';

import { DataList, DataRow } from '@/components/ui/data-list';

import { Button, buttonClass } from '@/components/ui/button';

import { ErrorState, LoadingSkeleton, label } from '@/components/ui/states';

import type { components } from '@/generated/api/schema';

import { LogOut } from '@/components/ui/icons';

import Link from 'next/link';

import { useState } from 'react';

import { displayDateOnly } from './profile-model';

import { ProfileAvatar } from './profile-photo';

import { usePersonal, usePersonalApi } from './provider';

import { ageCategoryLabels, ageVerificationLabels, messagingNextLabels } from './status-labels';

import * as defaultInterfaceCopy from '@/content/fa';

const interfaceCopyForProfileDetails1 = {
  account_logout: defaultInterfaceCopy.account_logout,
  text_2690bee9ac93: defaultInterfaceCopy.text_2690bee9ac93,
  text_3fe7ba4a2131: defaultInterfaceCopy.text_3fe7ba4a2131,
  text_5749a86140fa: defaultInterfaceCopy.text_5749a86140fa,
  text_5903c1c121cb: defaultInterfaceCopy.text_5903c1c121cb,
  text_61d235c5d463: defaultInterfaceCopy.text_61d235c5d463,
  text_69c1e5b1fe20: defaultInterfaceCopy.text_69c1e5b1fe20,
  text_7511feb9767e: defaultInterfaceCopy.text_7511feb9767e,
  text_7f941e8233a2: defaultInterfaceCopy.text_7f941e8233a2,
  text_8aa6893911d9: defaultInterfaceCopy.text_8aa6893911d9,
  text_96b3a0fde540: defaultInterfaceCopy.text_96b3a0fde540,
  text_becb77371bdf: defaultInterfaceCopy.text_becb77371bdf,
  text_c97a6f291fe6: defaultInterfaceCopy.text_c97a6f291fe6,
  text_d34d90474c92: defaultInterfaceCopy.text_d34d90474c92,
  text_d7429b08c9cf: defaultInterfaceCopy.text_d7429b08c9cf,
  text_f56cfcd67f9c: defaultInterfaceCopy.text_f56cfcd67f9c,
  v5Product: defaultInterfaceCopy.v5Product,
};

const interfaceCopyForAccountIdentifier2 = {
  text_59a007742acf: defaultInterfaceCopy.text_59a007742acf,
  text_72c0b5c79c22: defaultInterfaceCopy.text_72c0b5c79c22,
  text_89b515f684ce: defaultInterfaceCopy.text_89b515f684ce,
  text_a0a416aef2e7: defaultInterfaceCopy.text_a0a416aef2e7,
};

export function ProfileDetails() {
  const uiText = useInterfaceCopy(interfaceCopyForProfileDetails1);

  const { session, logout } = usePersonal();
  const status = usePersonalApi<components['schemas']['MessagingStatusResult']>(
    '/api/v1/me/messaging-status',
  );
  const user = session.user;
  const name =
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    uiText.text_d34d90474c92;
  return (
    <ProductPage
      id="MK-47"
      title={uiText.v5Product.account}
      back="/personal/profile"
      menu={
        <Link
          className={uiClass(buttonClass('button button-outline'))}
          href="/personal/profile/preferences"
        >
          {uiText.text_8aa6893911d9}
        </Link>
      }
      actions={
        <Button asChild>
          <Link href="/personal/profile/edit">{uiText.text_7f941e8233a2}</Link>
        </Button>
      }
    >
      <div className={uiClass('v5-user-summary card')} data-profile-overview>
        <ProfileAvatar photo={user.profilePhoto} name={name} className={uiClass('avatar')} />
        <div className={uiClass('grow')}>
          <h2>
            <bdi>{name}</bdi>
          </h2>
          <p>{user.username ? <bdi dir="ltr">@{user.username}</bdi> : uiText.text_becb77371bdf}</p>
          <span className={uiClass('badge')}>
            {label(session.context.activeRole ?? 'Personal')}
          </span>
        </div>
      </div>
      <section aria-label={uiText.text_61d235c5d463}>
        <DataList>
          {[
            [uiText.text_69c1e5b1fe20, user.firstName],
            [uiText.text_3fe7ba4a2131, user.lastName],
            [uiText.text_5903c1c121cb, user.displayName],
            [uiText.text_2690bee9ac93, displayDateOnly(user.dateOfBirth)],
            [uiText.text_d7429b08c9cf, user.phoneNumber],
          ].map(([title, value]) => (
            <DataRow
              key={title}
              title={title!}
              description={
                <bdi dir={value && title === uiText.text_d7429b08c9cf ? 'ltr' : 'auto'}>
                  {value || uiText.text_5749a86140fa}
                </bdi>
              }
            />
          ))}
        </DataList>
      </section>
      <AccountIdentifier id={user.id} />
      <section className={uiClass('card')} aria-label={uiText.text_7511feb9767e}>
        <h2>{uiText.text_7511feb9767e}</h2>
        {status.isPending ? (
          <LoadingSkeleton count={2} />
        ) : status.isError ? (
          <ErrorState error={status.error} onRetry={() => void status.refetch()} />
        ) : (
          <DataList>
            <DataRow
              title={uiText.text_f56cfcd67f9c}
              description={ageVerificationLabels[status.data.verificationStatus]}
            />
            <DataRow
              title={uiText.text_c97a6f291fe6}
              description={ageCategoryLabels[status.data.effectiveAgeCategory]}
            />
            <DataRow
              title={uiText.text_96b3a0fde540}
              description={messagingNextLabels[status.data.nextAction]}
            />
          </DataList>
        )}
      </section>
      <Button variant="destructive" onClick={() => void logout()}>
        <LogOut size={18} />
        {uiText.account_logout}
      </Button>
    </ProductPage>
  );
}

function AccountIdentifier({ id }: { id: string }) {
  const uiText = useInterfaceCopy(interfaceCopyForAccountIdentifier2);

  const [copied, setCopied] = useState(false),
    [failed, setFailed] = useState(false);
  return (
    <section className={uiClass('card')} aria-label={uiText.text_89b515f684ce}>
      <h2>{uiText.text_89b515f684ce}</h2>
      <p>
        <bdi dir="ltr">{id}</bdi>
      </p>
      <Button
        variant="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(id);
            setCopied(true);
            setFailed(false);
          } catch {
            setFailed(true);
          }
        }}
      >
        {uiText.text_72c0b5c79c22}
      </Button>
      {copied && <p role="status">{uiText.text_a0a416aef2e7}</p>}
      {failed && <p role="status">{uiText.text_59a007742acf}</p>}
    </section>
  );
}
