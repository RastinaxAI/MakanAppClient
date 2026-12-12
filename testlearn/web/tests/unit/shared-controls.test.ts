import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

describe('shared control state preserves the consumer contract', () => {
  it('keeps the action label and disables native submission during a pending operation', () => {
    const html = renderToStaticMarkup(
      createElement(Button, { loading: true, type: 'submit', form: 'school' }, 'درخواست آموزشگاه'),
    );
    expect(html).toContain('درخواست آموزشگاه');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('form="school"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('aria-label=');
  });

  it('keeps a slotted link as the actual focusable navigation element', () => {
    const html = renderToStaticMarkup(
      createElement(
        Button,
        { asChild: true, variant: 'secondary' },
        createElement('a', { href: '/personal/profile', 'aria-current': 'page' }, 'پروفایل'),
      ),
    );
    expect(html).toMatch(/^<a /);
    expect(html).toContain('href="/personal/profile"');
    expect(html).toContain('aria-current="page"');
    expect(html).not.toContain('<button');
    expect(html).not.toContain('data-loading');
  });

  for (const disabled of [false, true]) {
    it(`retains entered text, the label/error association and native form properties when disabled=${disabled}`, () => {
      const html = renderToStaticMarkup(
        createElement(Input, {
          id: 'class-name',
          name: 'className',
          value: 'گفتگوی فارسی / mixed 123',
          placeholder: 'نام کلاس',
          'aria-invalid': true,
          'aria-describedby': 'class-hint class-error',
          disabled,
          readOnly: true,
          required: true,
        }),
      );
      expect(html).toContain('value="گفتگوی فارسی / mixed 123"');
      expect(html).toContain('aria-describedby="class-hint class-error"');
      expect(html).toContain('aria-invalid="true"');
      expect(html).toContain('name="className"');
      expect(html).toContain('required=""');
      expect(html.includes('disabled=""')).toBe(disabled);
    });
  }
});
