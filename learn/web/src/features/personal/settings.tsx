'use client';
import { useInterfaceCopy } from '@/content/i18n';
import { Input as NativeInput, Select } from '@/components/ui/input';
import { SceneLead } from '@/components/ui/page-lead';
import { FigmaIcon } from '@/components/ui/figma-icon';
import { useI18n } from '@/content/i18n';
import { Dialog, DialogContent } from '@/components/ui/dialog';

import { uiClass } from '@/components/ui/classes';

import * as uiText from '@/content/fa';
import appearance from './appearance.module.css';
import { ContactRound, Phone, Download, UserRoundX } from '@/components/ui/icons';
import { Headphones } from '@/components/ui/icons';
import Link from 'next/link';
import { ProductPage } from '@/components/layout/product-page';
import { DataList, DataNote, DataRow } from '@/components/ui/data-list';
import { useThemePreference } from './theme';
import { applyReadingPreference } from '@/lib/reading-preference';
import { NotificationLink } from '@/components/navigation/notification-link';
import { useState, useEffect } from 'react';
import * as defaultInterfaceCopy from '@/content/fa';
const interfaceCopyForPersonalSettings = {
  navigation_settings: defaultInterfaceCopy.navigation_settings,
  text_9f2a436a61f3: defaultInterfaceCopy.text_9f2a436a61f3,
  v4Text: defaultInterfaceCopy.v4Text,
  v5Product: defaultInterfaceCopy.v5Product,
  v6Ui: defaultInterfaceCopy.v6Ui,
};
const interfaceCopyForAppearanceSettings1 = {
  text_09ac966bd1cb: defaultInterfaceCopy.text_09ac966bd1cb,
  text_11a1d93d127f: defaultInterfaceCopy.text_11a1d93d127f,
  text_88619bd1891f: defaultInterfaceCopy.text_88619bd1891f,
  text_9a0be82749f7: defaultInterfaceCopy.text_9a0be82749f7,
  text_be9fd3bd1ba1: defaultInterfaceCopy.text_be9fd3bd1ba1,
  v10Ui: defaultInterfaceCopy.v10Ui,
  v4Text: defaultInterfaceCopy.v4Text,
  v5Product: defaultInterfaceCopy.v5Product,
  v6Ui: defaultInterfaceCopy.v6Ui,
};

export function ProfilePreferences() {
  return <PersonalSettings />;
}
export function PersonalSettings() {
  const uiText = useInterfaceCopy(interfaceCopyForPersonalSettings);

  const t = uiText.v5Product;
  const { locale, changeLocale, t: copy } = useI18n();
  const [languageOpen, setLanguageOpen] = useState(false);
  return (
    <ProductPage
      id="MK-338"
      headerTools={<NotificationLink />}
      title={uiText.navigation_settings}
      back="/personal/profile"
      kind="list"
      subtitle={uiText.v6Ui.personalIdentity}
      deep={false}
    >
      <SceneLead scene="PRO02" />
      <DataList variant="separated">
        <DataRow
          title={copy('profile.language')}
          description={copy(locale === 'fa' ? 'profile.persian' : 'profile.english')}
          icon={<FigmaIcon name="profile-circle-user-round" size={24} />}
          onClick={() => setLanguageOpen(true)}
        />
        {[
          {
            href: '/personal/settings/appearance',
            title: uiText.v6Ui.settingsAppearance,
            description: uiText.v6Ui.settingsAppearanceHint,
            icon: <FigmaIcon name="profile-settings" size={24} />,
          },
          {
            href: '/personal/settings/devices',
            title: uiText.v6Ui.settingsDevices,
            description: t.devicesDescription,
            icon: <FigmaIcon name="profile-shield" size={24} />,
          },
          {
            href: '/personal/settings/privacy',
            title: uiText.v6Ui.settingsPrivacy,
            description: uiText.v6Ui.settingsPrivacyHint,
            icon: <FigmaIcon name="profile-shield" size={24} />,
          },
          {
            href: '/personal/settings/notifications',
            title: uiText.text_9f2a436a61f3,
            description: t.notificationsDescription,
            icon: <FigmaIcon name="bell" size={22} monochrome tone="brand" />,
          },
        ].map((item) => (
          <DataRow key={item.href} {...item} />
        ))}
      </DataList>
      <DataList variant="separated">
        <DataRow
          href="/personal/settings/terms"
          title={copy('release.terms')}
          icon={<FigmaIcon name="profile-shield" size={24} />}
        />
        <DataRow
          href="/personal/contacts?view=sync"
          title={uiText.v6Ui.syncContacts}
          description={uiText.v6Ui.syncHint}
          icon={<ContactRound />}
        />
        <DataRow
          href="/personal/settings/phone"
          title={uiText.v4Text.phoneChange}
          description={copy('profile.phoneChangeDetail')}
          icon={<Phone />}
        />
        <DataRow
          href="/personal/settings/support"
          title={uiText.v4Text.support}
          description={copy('profile.supportDetail')}
          icon={<Headphones />}
        />
        <DataRow
          href="/personal/settings/install"
          title={uiText.v6Ui.installApp}
          description={copy('profile.installDetail')}
          icon={<Download />}
        />
        <DataRow
          href="/personal/settings/delete-account"
          title={uiText.v4Text.deleteAccount}
          description={copy('profile.deleteAccountDetail')}
          icon={<UserRoundX />}
        />
      </DataList>
      <Dialog open={languageOpen} onOpenChange={setLanguageOpen}>
        <DialogContent title={copy('profile.language')}>
          <label htmlFor="interface-language">{copy('profile.language')}</label>
          <Select
            id="interface-language"
            value={locale}
            onChange={(event) => changeLocale(event.target.value === 'en' ? 'en' : 'fa')}
          >
            <option value="fa">{copy('profile.persian')}</option>
            <option value="en">{copy('profile.english')}</option>
          </Select>
        </DialogContent>
      </Dialog>
    </ProductPage>
  );
}
export function AppearanceSettings() {
  const uiText = useInterfaceCopy(interfaceCopyForAppearanceSettings1);
  const { t: copy } = useI18n();

  const { theme, changeTheme, error } = useThemePreference();
  const [draft, setDraft] = useState(theme);
  const [reduce, setReduce] = useState(false);
  const [readingError, setReadingError] = useState('');
  function changeMotion(value: string) {
    try {
      localStorage.setItem('makan-motion', value);
      applyReadingPreference();
      setReduce(document.documentElement.dataset.motion === 'reduce');
      setReadingError('');
    } catch {
      setReadingError(uiText.v5Product.readingStorageError);
    }
  }
  useEffect(() => setReduce(document.documentElement.dataset.motion === 'reduce'), []);
  useEffect(() => setDraft(theme), [theme]);
  const t = uiText.v5Product;
  return (
    <ProductPage
      id="MK-339"
      headerTools={<NotificationLink />}
      subtitle={uiText.v6Ui.personalIdentity}
      title={t.appearance}
      back="/personal/settings"
      kind="form"
      deep
    >
      <div className={appearance.page}>
        <section className={uiClass('card')}>
          <h3>{uiText.text_11a1d93d127f}</h3>
          <fieldset className={appearance.themeChoices}>
            <legend className={uiClass('sr-only')}>{uiText.text_88619bd1891f}</legend>
            {(
              [
                { value: 'light', title: uiText.text_be9fd3bd1ba1 },
                { value: 'dark', title: uiText.text_9a0be82749f7 },
                { value: 'system', title: uiText.text_09ac966bd1cb },
              ] as const
            ).map(({ value, title }) => (
              <label key={value}>
                <NativeInput
                  type="radio"
                  name="appearance"
                  aria-label={title}
                  value={value}
                  checked={draft === value}
                  onChange={() => {
                    setDraft(value);
                    changeTheme(value);
                  }}
                />
                <span>
                  <b>{title}</b>
                  <small>{uiText.v6Ui.themeHints[value]}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="sr-only">{t.appearancePolicy}</p>
        </section>
        <section className={uiClass('card')}>
          <h3>
            <Link href="/personal/settings/reading" className={appearance.readingLink}>
              {uiText.v4Text.reading}
            </Link>
          </h3>
          <DataRow
            title={uiText.v6Ui.textSize}
            description={copy('profile.textSizeHint')}
            href="/personal/settings/reading"
          />
          <label className={appearance.motion}>
            <NativeInput
              type="checkbox"
              role="switch"
              aria-label={uiText.v4Text.reduceMotion}
              checked={reduce}
              onChange={(event) => changeMotion(event.target.checked ? 'reduce' : 'system')}
            />
            <span>
              <b>{uiText.v4Text.reduceMotion}</b>
              <small>{uiText.v5Product.readingMotionHint}</small>
            </span>
          </label>
        </section>
        <DataNote>{uiText.v6Ui.preferenceKeepsDraft}</DataNote>
        {readingError && (
          <p role="alert" className={uiClass('field-error')}>
            {readingError}
          </p>
        )}
        {error && (
          <p role="alert" className={uiClass('field-error')}>
            {error}
          </p>
        )}
      </div>
    </ProductPage>
  );
}
