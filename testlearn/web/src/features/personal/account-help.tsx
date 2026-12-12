'use client';
import { useInterfaceCopy, useI18n } from '@/content/i18n';

import {
  BookOpen,
  ShieldCheck,
  Smartphone,
  Phone,
  CircleHelp,
  Trash2,
} from '@/components/ui/icons';
import { ProductPage } from '@/components/layout/product-page';
import { DataHero, DataList, DataRow, DataNote } from '@/components/ui/data-list';
import { ErrorState, LoadingSkeleton } from '@/components/ui/states';
import { InstallPanel } from '@/features/pwa/install';
import { usePersonalApi } from './provider';
import { NotificationLink } from '@/components/navigation/notification-link';
import { PageLead, SceneLead } from '@/components/ui/page-lead';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { ageCategoryLabels, ageVerificationLabels, messagingNextLabels } from './status-labels';
import type { components } from '@/generated/api/schema';
import { useEffect, useState } from 'react';
import { usePersonal } from './provider';
import { useResourceCommand } from './use-resource-command';
import { useViewState } from '@/components/hooks/use-view-state';
import { PhoneField, Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  iranPhoneInput,
  iranPhoneForAuth,
  validLoginPhone,
  normalizeAuthDigits,
  validLoginOtp,
} from '@/lib/auth-identifiers';
import { clientValidator } from '@/lib/api/client-contract';
import { uiClass } from '@/components/ui/classes';
import dynamic from 'next/dynamic';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForPhoneChange = {
  auth_codeLabel: defaultInterfaceCopy.auth_codeLabel,
  auth_verify: defaultInterfaceCopy.auth_verify,
  text_8ec609305663: defaultInterfaceCopy.text_8ec609305663,
  text_cbe0e1ea7c4c: defaultInterfaceCopy.text_cbe0e1ea7c4c,
  v101Ui: defaultInterfaceCopy.v101Ui,
};
const interfaceCopyForPhoneChange1 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForAccountHelpContent2 = { v4Text: defaultInterfaceCopy.v4Text };
const interfaceCopyForMessengerSettings3 = {
  liveFigmaMessaging: defaultInterfaceCopy.liveFigmaMessaging,
  v6Ui: defaultInterfaceCopy.v6Ui,
  v71Ui: defaultInterfaceCopy.v71Ui,
};
const interfaceCopyForCommunicationStatus4 = {
  text_96b3a0fde540: defaultInterfaceCopy.text_96b3a0fde540,
  text_c97a6f291fe6: defaultInterfaceCopy.text_c97a6f291fe6,
  text_f56cfcd67f9c: defaultInterfaceCopy.text_f56cfcd67f9c,
};

const SupportTickets = dynamic(() => import('./support').then((module) => module.SupportTickets), {
  loading: () => <LoadingSkeleton />,
});
export type AccountHelpSection =
  | 'help'
  | 'phone'
  | 'delete-account'
  | 'communication'
  | 'install'
  | 'support'
  | 'messaging';
export function AccountHelp({ section }: { section: AccountHelpSection }) {
  if (section === 'messaging') return <MessengerSettings />;
  if (section === 'phone') return <PhoneChange />;
  if (section === 'help' || section === 'support')
    return (
      <SupportTickets back={section === 'support' ? '/personal/profile' : '/personal/settings'} />
    );
  return <AccountHelpContent section={section} />;
}

function PhoneChange() {
  const uiText = useInterfaceCopy(interfaceCopyForPhoneChange);
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForPhoneChange1);

  const { session, reload } = usePersonal();
  const command = useResourceCommand('phone-change', 'account');
  const [phone, setPhone] = useState(''),
    [code, setCode] = useState(''),
    [done, setDone] = useState(false);
  const [now, setNow] = useState(Date.now());
  type Pending = { phone: string; receipt: components['schemas']['PhoneChangeResult'] };
  const [pending, setPending, restored] = useViewState<Pending | null>(
    `makan:draft:phone-change:${session.user.id}:account`,
    null,
    (value): value is Pending | null =>
      value === null ||
      (!!value &&
        typeof value === 'object' &&
        typeof (value as Pending).phone === 'string' &&
        validLoginPhone((value as Pending).phone) &&
        clientValidator({ $ref: '#/components/schemas/PhoneChangeResult' }).safeParse(
          (value as Pending).receipt,
        ).success),
  );
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [pending]);
  const expired = !!pending && Date.parse(pending.receipt.expiresAtUtc) <= now;
  const resendReady = !!pending && Date.parse(pending.receipt.resendAvailableAtUtc) <= now;
  async function requestCode() {
    const newPhoneNumber = pending?.phone ?? iranPhoneForAuth(phone);
    if (!validLoginPhone(newPhoneNumber)) return;
    const result = await command.run<components['schemas']['PhoneChangeResult']>(
      '/api/v1/me/phone-change/requests',
      { newPhoneNumber },
      {
        idempotent: true,
        expectedStatus: 200,
        acceptResult: (result) =>
          !result.completedAtUtc && Date.parse(result.expiresAtUtc) > Date.now(),
      },
    );
    if (result) {
      setPending({ phone: newPhoneNumber, receipt: result.value });
      setCode('');
      setNow(Date.now());
    }
  }
  return (
    <ProductPage
      id="MK-440"
      title={t.phoneChange}
      back="/personal/settings"
      kind="form"
      contentWidth={680}
      headerTools={<NotificationLink />}
      actions={
        !done ? (
          <Button
            form="phone-change-form"
            type="submit"
            disabled={
              command.busy ||
              !restored ||
              (pending
                ? expired || !validLoginOtp(code)
                : !validLoginPhone(iranPhoneForAuth(phone)))
            }
          >
            <FigmaIcon name="arrow-left" />
            {pending ? uiText.auth_verify : uiText.v101Ui.phoneChangeAction}
          </Button>
        ) : undefined
      }
    >
      {done ? (
        <p role="status">{uiText.v101Ui.phoneChanged}</p>
      ) : (
        <form
          id="phone-change-form"
          className={uiClass('v5-native-form')}
          onSubmit={async (event) => {
            event.preventDefault();
            if (command.busy || !restored) return;
            if (!pending) {
              await requestCode();
              return;
            }
            if (!validLoginOtp(code) || expired) return;
            const result = await command.run<components['schemas']['PhoneChangeResult']>(
              `/api/v1/me/phone-change/requests/${pending.receipt.requestId}/verify`,
              { code: normalizeAuthDigits(code) },
              {
                expectedStatus: 200,
                acceptResult: (result) =>
                  result.requestId === pending.receipt.requestId && !!result.completedAtUtc,
              },
            );
            if (result) {
              setPending(null);
              setCode('');
              setDone(true);
              await reload();
            }
          }}
        >
          <PageLead
            title={uiText.v101Ui.phoneChangeLead}
            description={uiText.v101Ui.phoneIdentityHint}
            descriptionVariant="body"
          />
          {!pending ? (
            <label className={uiClass('field')}>
              <span>
                {uiText.v101Ui.newPhone} <span aria-hidden="true">*</span>
              </span>
              <PhoneField
                aria-label={uiText.v101Ui.newPhone}
                required
                value={phone}
                placeholder={uiText.v101Ui.phonePlaceholder}
                disabled={command.busy || !restored}
                onChange={(event) => setPhone(iranPhoneInput(event.target.value))}
              />
              <small>{uiText.v101Ui.phoneVerifyHint}</small>
            </label>
          ) : (
            <>
              <p role="status">{uiText.v101Ui.codeSent}</p>
              <label className={uiClass('field')}>
                {uiText.auth_codeLabel}
                <Input
                  aria-label={uiText.auth_codeLabel}
                  data-ui="otp-input"
                  required
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  maxLength={6}
                  minLength={6}
                  pattern="[0-9]{6}"
                  disabled={command.busy || expired}
                  onChange={(event) =>
                    setCode(normalizeAuthDigits(event.target.value).replace(/[^0-9]/g, ''))
                  }
                />
                {expired && <small role="alert">{uiText.v101Ui.codeExpired}</small>}
              </label>
              <div className={uiClass('confirm-actions')}>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={command.busy}
                  onClick={() => {
                    setPhone(iranPhoneInput(pending.phone));
                    setPending(null);
                    setCode('');
                    command.clearFeedback();
                  }}
                >
                  {uiText.text_8ec609305663}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={command.busy || !resendReady}
                  onClick={() => void requestCode()}
                >
                  {uiText.text_cbe0e1ea7c4c}
                </Button>
              </div>
            </>
          )}
          <DataNote tone="warning">{uiText.v101Ui.phoneTransferPolicy}</DataNote>
          {pending && <p className={uiClass('policy')}>{uiText.v101Ui.phoneChangeHint}</p>}
        </form>
      )}
      {command.feedback}
    </ProductPage>
  );
}
function AccountHelpContent({ section }: { section: Exclude<AccountHelpSection, 'messaging'> }) {
  const { v4Text: t } = useInterfaceCopy(interfaceCopyForAccountHelpContent2);

  const ids = {
    help: 'MK-355',
    phone: 'MK-440',
    'delete-account': 'MK-441',
    communication: 'MK-353',
    install: 'MK-354',
    support: 'MK-442',
  };
  const titles = {
    help: t.support,
    phone: t.phoneChange,
    'delete-account': t.deleteAccount,
    communication: t.communication,
    install: t.install,
    support: t.supportTicket,
  };
  const proposal = ['phone', 'delete-account', 'support'].includes(section);
  return (
    <ProductPage id={ids[section]} title={titles[section]} back="/personal/settings">
      {proposal ? (
        <>
          <DataNote>{t.proposalHint}</DataNote>
          <DataList>
            <DataRow
              title={t.helpArticle}
              description={t.helpDescription}
              icon={<BookOpen />}
              href="/personal/settings/help"
            />
          </DataList>
        </>
      ) : section === 'communication' ? (
        <CommunicationStatus />
      ) : section === 'install' ? (
        <>
          <DataHero title={t.install}>{t.helpDescription}</DataHero>
          <InstallPanel />
        </>
      ) : (
        <>
          <DataHero title={t.helpIntro}>{t.helpBody}</DataHero>
          <DataList>
            <DataRow
              title={t.communication}
              icon={<ShieldCheck />}
              href="/personal/settings/communication"
            />
            <DataRow title={t.install} icon={<Smartphone />} href="/personal/settings/install" />
            <DataRow title={t.phoneChange} icon={<Phone />} href="/personal/settings/phone" />
            <DataRow
              title={t.supportTicket}
              icon={<CircleHelp />}
              href="/personal/settings/support"
            />
            <DataRow
              title={t.deleteAccount}
              icon={<Trash2 />}
              href="/personal/settings/delete-account"
            />
          </DataList>
          <DataHero title={t.helpPrivacy}>{t.helpPrivacyBody}</DataHero>
        </>
      )}
    </ProductPage>
  );
}
function MessengerSettings() {
  const uiText = useInterfaceCopy(interfaceCopyForMessengerSettings3);
  const { t: copy } = useI18n();

  const text = uiText.liveFigmaMessaging;
  return (
    <ProductPage
      id="UPD71-MSG-SETTINGS"
      contentGap={16}
      title={text.settings}
      subtitle={text.personalMessenger}
      back="/personal/messages?list=1"
      kind="list"
      headerTools={<NotificationLink />}
    >
      <SceneLead scene="MSG06" />
      <DataList variant="separated">
        <DataRow
          title={uiText.v71Ui.folders}
          description={text.foldersHint}
          icon={<FigmaIcon name="system-folder" size={24} monochrome tone="brand" />}
          href="/personal/messages/folders"
        />
        <DataRow
          title={text.notificationSettings}
          description={text.notificationHint}
          icon={<FigmaIcon name="bell" size={22} monochrome tone="brand" />}
          href="/personal/settings/notifications/Messages"
        />
        <DataRow
          title={text.privacySettings}
          description={text.privacyHint}
          icon={<FigmaIcon name="profile-shield" size={24} />}
          href="/personal/settings/privacy"
        />
        <DataRow
          title={copy('messages.archive')}
          description={text.archiveHint}
          icon={<FigmaIcon name="system-folder" size={24} monochrome tone="brand" />}
          href="/personal/messages?filter=Archived&list=1"
        />
      </DataList>
    </ProductPage>
  );
}

function CommunicationStatus() {
  const uiText = useInterfaceCopy(interfaceCopyForCommunicationStatus4);

  const data = usePersonalApi<components['schemas']['MessagingStatusResult']>(
    '/api/v1/me/messaging-status',
  );
  return data.isPending ? (
    <LoadingSkeleton />
  ) : data.isError ? (
    <ErrorState error={data.error} onRetry={() => void data.refetch()} />
  ) : (
    <DataList>
      <DataRow
        title={uiText.text_c97a6f291fe6}
        description={ageCategoryLabels[data.data.effectiveAgeCategory]}
      />
      <DataRow
        title={uiText.text_f56cfcd67f9c}
        description={ageVerificationLabels[data.data.verificationStatus]}
      />
      <DataRow
        title={uiText.text_96b3a0fde540}
        description={messagingNextLabels[data.data.nextAction]}
      />
    </DataList>
  );
}
