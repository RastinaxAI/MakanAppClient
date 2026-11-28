'use client';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { locales, resolveLocale, translate, type CopyKey, type Locale } from './translate';
import type { InterfaceCopy } from './catalog';
const Context = createContext<{
  locale: Locale;
  changeLocale: (locale: Locale) => void;
  copy?: InterfaceCopy;
}>({
  locale: 'fa',
  changeLocale: () => {},
});
export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocale] = useState(initialLocale);
  const [copy, setCopy] = useState<InterfaceCopy>();
  useEffect(() => {
    let active = true;
    if (locale === 'fa') {
      setCopy(undefined);
      return;
    }
    void import('./catalog')
      .then((module) => {
        if (active) setCopy(module.getInterfaceCopy(locale));
      })
      .catch(() => {
        if (active) setCopy(undefined);
      });
    return () => {
      active = false;
    };
  }, [locale]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locales[locale].direction;
  }, [locale]);
  return (
    <Context.Provider
      value={{
        locale,
        copy,
        changeLocale: (value) => {
          const next = resolveLocale(value);
          document.cookie = `makan-locale=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
          setLocale(next);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useI18n() {
  const { locale, changeLocale } = useContext(Context);
  return {
    locale,
    direction: locales[locale].direction,
    changeLocale,
    t: (key: CopyKey, values?: Readonly<Record<string, string | number>>) =>
      translate(locale, key, values),
  };
}
/** Locale belongs to the provider; cached catalogs are immutable and safe across SSR requests. */
export function useInterfaceCopy<T extends Partial<InterfaceCopy>>(fallback: T): T {
  const { locale, copy } = useContext(Context);
  return useMemo(() => {
    if (locale === 'fa' || !copy) return fallback;
    return Object.fromEntries(
      Object.keys(fallback).map((key) => [
        key,
        copy[key as keyof InterfaceCopy] ?? fallback[key as keyof T],
      ]),
    ) as T;
  }, [locale, copy, fallback]);
}
