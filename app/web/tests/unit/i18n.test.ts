import { afterEach, expect, it, vi } from 'vitest';
import { translate, locales, formatCount, type CopyKey } from '@/content/translate';
afterEach(() => vi.unstubAllEnvs());
it('uses real locale plural selection and text interpolation', () => {
  expect(translate('en', 'extra.members', { count: 1 })).toBe('1 member');
  expect(translate('en', 'extra.members', { count: 2 })).toBe('2 members');
  expect(translate('fa', 'extra.members', { count: 2 })).toContain('۲');
  expect(translate('fa', 'auth.resendIn', { count: 20 })).toContain('۲۰');
  expect(formatCount('en', 1234)).toBe('1,234');
  expect(locales.fa.direction).toBe('rtl');
  expect(locales.en.direction).toBe('ltr');
});
it('exposes missing parameters and keys during development and defines production fallback', () => {
  vi.stubEnv('NODE_ENV', 'development');
  expect(() => translate('en', 'auth.resendIn')).toThrow('Missing UI parameter');
  expect(() => translate('en', 'missing.path' as CopyKey)).toThrow('Missing UI copy');
  vi.stubEnv('NODE_ENV', 'production');
  expect(translate('en', 'missing.path' as CopyKey)).toBe(translate('fa', 'common.unknown'));
});
