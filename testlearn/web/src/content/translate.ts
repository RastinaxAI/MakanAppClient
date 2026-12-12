import { coreCopy as fa } from './fa';
import en from './locales/en.json';

export const locales = { fa: { direction: 'rtl' }, en: { direction: 'ltr' } } as const;
export type Locale = keyof typeof locales;
export function resolveLocale(value: unknown): Locale {
  return value === 'en' ? 'en' : 'fa';
}
type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`;
}[keyof T & string];
type PluralBase<T extends string> = T extends `${infer Base}_one` | `${infer Base}_other`
  ? Base
  : never;
export type CopyKey = Paths<typeof fa> | PluralBase<Paths<typeof fa>>;
type Values = Readonly<Record<string, string | number>>;
function lookup(catalog: unknown, path: string): string | undefined {
  let value: unknown = catalog;
  for (const key of path.split('.')) {
    if (!value || typeof value !== 'object' || !Object.hasOwn(value, key)) return;
    value = (value as Record<string, unknown>)[key];
  }
  return typeof value === 'string' ? value : undefined;
}
/** Text interpolation only. It never interprets HTML, code, URLs or server settings. */
export function translate(locale: Locale, key: CopyKey, values: Values = {}): string {
  return translateFrom(locale, key, values, locale === 'fa' ? fa : en, fa);
}

export function translateFrom(
  locale: Locale,
  key: string,
  values: Values,
  catalog: unknown,
  fallback: unknown,
): string {
  const plural =
    typeof values.count === 'number' ? new Intl.PluralRules(locale).select(values.count) : null;
  const text =
    (plural && lookup(catalog, `${key}_${plural}`)) ||
    lookup(catalog, key) ||
    (plural && lookup(catalog, `${key}_other`)) ||
    lookup(fallback, key) ||
    (plural && lookup(fallback, `${key}_${plural}`)) ||
    (plural && lookup(fallback, `${key}_other`));
  if (typeof text !== 'string') {
    if (process.env.NODE_ENV !== 'production') throw Error(`Missing UI copy: ${locale}.${key}`);
    return fa.common.unknown;
  }
  return text.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    if (!Object.hasOwn(values, name)) {
      if (process.env.NODE_ENV !== 'production')
        throw Error(`Missing UI parameter: ${key}.${name}`);
      return '';
    }
    return typeof values[name] === 'number'
      ? formatCount(locale, values[name])
      : String(values[name]);
  });
}
export function formatCount(locale: Locale, count: number) {
  return new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en-GB').format(count);
}
