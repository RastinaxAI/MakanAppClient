import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/personal/settings/privacy' }));
import { ContextBackLink } from '../../src/components/navigation/page-back';

describe('the back-link fallback boundary', () => {
  for (const href of ['https://untrusted.example/path', '//untrusted.example', '/enter', '']) {
    it(`uses the safe area parent instead of ${href || 'an empty fallback'}`, () => {
      const markup = renderToStaticMarkup(createElement(ContextBackLink, { href }, 'بازگشت'));
      expect(markup).toContain('href="/personal/settings"');
      expect(markup).not.toContain('untrusted.example');
    });
  }
  it('keeps an internal fallback including its folder and search state', () => {
    const markup = renderToStaticMarkup(
      createElement(ContextBackLink, { href: '/personal/messages?filter=Direct&list=1' }, 'بازگشت'),
    );
    expect(markup).toContain('href="/personal/messages?filter=Direct&amp;list=1"');
  });
});
