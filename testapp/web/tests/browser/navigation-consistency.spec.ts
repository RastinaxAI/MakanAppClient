import { test, expect, login, fixture, ids } from './test';
import { mkdir } from 'node:fs/promises';
import type { Locator } from '@playwright/test';

async function textEntryHasNoFocusFrame(field: Locator) {
  await expect(field).toBeEnabled();
  await field.evaluate((el) => (el as HTMLElement).blur());
  const idle = await field.evaluate((el) => getComputedStyle(el).borderColor);
  await field.focus();
  const styles = await field.evaluate((el) => {
    const frames: string[] = [];
    let current: Element | null = el;
    for (let depth = 0; current && depth < 4; depth++, current = current.parentElement)
      frames.push(getComputedStyle(current).outlineStyle);
    return { frames, border: getComputedStyle(el).borderColor };
  });
  expect(styles.frames).toEqual(['none', 'none', 'none', 'none']);
  expect(styles.border).toBe(idle);
  await expect(field).toBeFocused();
}

for (const width of [320, 390, 834, 1440])
  for (const theme of ['light', 'dark'])
    test(`text entry has no blue frame; Makan App login keeps real OTP and form behavior: ${width} ${theme}`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/design');
      await request.post(fixture + '/__test__/ai-integration', {
        data: { usageMode: 'Unmetered' },
      });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/enter');
      await expect(page).toHaveTitle('ورود | ماکان اپ');
      await expect(
        page.getByRole('heading', { name: 'سلام، خوش آمدی', exact: true }),
      ).toBeVisible();
      const phone = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
      await phone.fill('۰۹۱۲۰۰۰۰۱۰۱');
      await textEntryHasNoFocusFrame(phone);
      await page.evaluate(() => document.fonts.ready);
      await mkdir('test-results/input-login-motion/screenshots', { recursive: true });
      await page.waitForTimeout(380);
      await page.screenshot({
        path: `test-results/input-login-motion/screenshots/${width}-${theme}-phone.png`,
      });
      await page.getByRole('button', { name: 'دریافت کد تأیید', exact: true }).click();
      const code = page.getByRole('textbox', { name: 'کد شش‌رقمی', exact: true });
      await code.fill('۱۲۳۴۵۶');
      await expect(code).toHaveValue('123456');
      await expect(code).toHaveCSS('text-align', 'center');
      await textEntryHasNoFocusFrame(code);
      await page.waitForTimeout(260);
      await page.screenshot({
        path: `test-results/input-login-motion/screenshots/${width}-${theme}-code.png`,
      });
      await page.getByRole('button', { name: 'تأیید و ادامه', exact: true }).click();
      await expect(page).toHaveURL(/\/personal\/workspaces$/);
      await page.goto('/personal/assistant');
      const assistant = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
      await expect(assistant).toBeEnabled();
      await assistant.fill('پیش‌نویس فارسی Latin 2026');
      await textEntryHasNoFocusFrame(assistant);
      await assistant.press('Shift+Enter');
      await assistant.pressSequentially('line 2');
      await expect(assistant).toHaveValue('پیش‌نویس فارسی Latin 2026\nline 2');
      await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).focus();
      await expect(page.getByRole('button', { name: 'ارسال سؤال', exact: true })).not.toHaveCSS(
        'outline-style',
        'none',
      );
      await page.goto('/personal/profile/edit');
      await textEntryHasNoFocusFrame(
        page.getByRole('textbox', { name: 'نام نمایشی', exact: true }),
      );
      await page.goto('/personal/messages?search=1');
      await textEntryHasNoFocusFrame(
        page.getByRole('textbox', { name: 'جستجوی گفتگوها', exact: true }),
      );
      await page.goto('/personal/messages/' + ids.chat);
      await textEntryHasNoFocusFrame(page.getByRole('textbox', { name: 'متن پیام', exact: true }));
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(1);
      await login(context, 'Teacher');
      await page.goto(`/personal/education/classes/${ids.class}/exams/new?step=rules`);
      const number = page.locator('[data-v5-number-value]');
      await textEntryHasNoFocusFrame(number);
      await number.fill('۲۵');
      await expect(number).toHaveValue('۲۵');
      const state = await (await request.get(fixture + '/__test__/state')).json();
      expect(
        state.requests.filter(
          (r: { method: string; path: string }) =>
            r.method === 'POST' &&
            (/\/ai\/(chat|knowledge)/.test(r.path) ||
              /\/conversations\/[^/]+\/messages$/.test(r.path) ||
              r.path.endsWith('/exams')),
        ),
      ).toHaveLength(0);
    });

for (const reduced of [false, true])
  test(`navigation and dialog motion preserve focus and respect reduced motion: ${reduced}`, async ({
    page,
    context,
  }) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.goto('/enter');
    const policy = page.locator('[data-auth-policy]');
    await policy.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    if (!reduced)
      expect(await dialog.evaluate((el) => el.getAnimations().length)).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(policy).toBeFocused();
    await login(context, 'Student', false);
    await page.goto('/personal/profile');
    const next = reduced
      ? null
      : page.waitForFunction(() =>
          document
            .getElementById('personal-content')
            ?.getAnimations()
            .some((a) => a.playState === 'running'),
        );
    await page
      .locator('[data-app-navigation]:visible')
      .getByRole('link', { name: 'پیام‌ها', exact: true })
      .click();
    if (next) await next;
    else
      expect(
        await page.locator('#personal-content').evaluate((el) => el.getAnimations().length),
      ).toBe(0);
    await expect(page.locator('[data-inbox-header]')).toContainText('گفتگوها');
  });

test('short mobile login keeps validation visible and the primary action reachable by scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/enter');
  const phone = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
  await phone.fill('1');
  const next = page.getByRole('button', { name: 'دریافت کد تأیید', exact: true });
  await next.click();
  await expect(phone).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#identifier-error')).toBeVisible();
  await textEntryHasNoFocusFrame(phone);
  await next.scrollIntoViewIfNeeded();
  const rect = (await next.boundingBox())!;
  expect(rect.y).toBeGreaterThanOrEqual(0);
  expect(rect.y + rect.height).toBeLessThanOrEqual(480);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
});

for (const theme of ['light', 'dark']) {
  test(`${theme}: messages keep all five destinations and icons through scoped PDF styling and live transitions`, async ({
    page,
    context,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    const initial = await login(context, 'Personal', false);
    for (const width of [320, 390, 834, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/personal/messages');
      const nav = page.getByRole('navigation', { name: 'ناوبری حساب شخصی', exact: true });
      await expect(nav).toHaveCount(1);
      await expect(nav.getByRole('link')).toHaveCount(5);
      const baseline = await nav.evaluate((el) => ({
        rect: el.getBoundingClientRect().toJSON(),
        railWidth: el.closest('aside')?.getBoundingClientRect().width,
        background: getComputedStyle(el).backgroundColor,
        icons: [...el.querySelectorAll('img')]
          .filter((glyph) => glyph.getBoundingClientRect().width > 0)
          .map((glyph) => glyph.getAttribute('src')!.replace(/-(selected|muted)-/, '-state-')),
      }));
      await nav.getByRole('link', { name: 'دستیار', exact: true }).click();
      await expect(page).toHaveURL(/\/personal\/assistant$/);
      await expect(nav).toHaveCount(1);
      await expect(nav.locator('[aria-current="page"]')).toHaveAccessibleName('دستیار');
      const assistant = await nav.evaluate((el) => ({
        rect: el.getBoundingClientRect().toJSON(),
        railWidth: el.closest('aside')?.getBoundingClientRect().width,
        background: getComputedStyle(el).backgroundColor,
        icons: [...el.querySelectorAll('img')]
          .filter((glyph) => glyph.getBoundingClientRect().width > 0)
          .map((glyph) => glyph.getAttribute('src')!.replace(/-(selected|muted)-/, '-state-')),
      }));
      expect(baseline.icons).toHaveLength(5);
      expect(assistant.icons).toEqual(baseline.icons);
      // V10.2 removes the route-driven desktop messenger exception.
      expect(assistant.rect).toEqual(baseline.rect);
      if (width >= 1100) {
        expect(baseline.railWidth).toBe(232);
        expect(assistant.railWidth).toBe(232);
      }
      if (width < 600) {
        expect(baseline.rect.width).toBe(width - 24);
        expect(baseline.rect.height).toBeGreaterThanOrEqual(66);
      }
      for (const link of await nav.getByRole('link').all()) {
        const box = (await link.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        await expect(link).toBeInViewport();
        await link.evaluate(async (el) => {
          await Promise.all(
            el
              .getAnimations({ subtree: true })
              .map((animation) => animation.finished.catch(() => {})),
          );
        });
        const glyph = await link.locator('img:visible').first().boundingBox();
        expect(glyph?.width).toBe(width < 600 ? 22 : 24);
        expect(glyph?.height).toBe(width < 600 ? 22 : 24);
      }
      await nav.getByRole('link', { name: 'پیام‌ها', exact: true }).click();
      await expect(page).toHaveURL(/\/personal\/messages$/);
      await expect(nav.locator('[aria-current="page"]')).toHaveAccessibleName('پیام‌ها');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    const after = await (await context.request.get('/api/client/session')).json();
    expect(after.context).toEqual(initial.context);
  });
}

test('bottom navigation stays readable with enlarged text, a safe area and a short viewport', async ({
  page,
  context,
}) => {
  await login(context, 'Personal', false);
  await page.setViewportSize({ width: 320, height: 500 });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 34 } });
  for (const path of ['/personal/messages', '/personal/assistant']) {
    await page.goto(path);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '32px';
    });
    const nav = page.getByRole('navigation', { name: 'ناوبری حساب شخصی', exact: true });
    await expect(nav).toBeVisible();
    for (const link of await nav.getByRole('link').all()) {
      const box = (await link.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.y + box.height).toBeLessThanOrEqual(500 - 34);
      await expect(link).toBeInViewport();
      await link.focus();
      expect(
        await link.evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth)),
      ).toBeGreaterThanOrEqual(2);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (path.endsWith('assistant')) {
      const input = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
      await input.focus();
      const box = (await input.boundingBox())!;
      // V10.3 keeps the primary dock below the assistant workspace.
      await expect(nav).toBeVisible();
      expect(box.y + box.height).toBeLessThanOrEqual(500 - 34);
    }
  }
  await cdp.detach();
});
