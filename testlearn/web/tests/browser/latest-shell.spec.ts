import { test, expect, login, fixture, ids, settleLayout } from './test';
import type { Page } from '@playwright/test';
import { v103Ui, v104Ui } from '../../src/content/fa';

const headerFor = (page: Page) => page.getByRole('banner').first();

for (const theme of ['light', 'dark']) {
  test(`latest shell ${theme}: framed web headers preserve the approved mobile layout and real chat avatar`, async ({
    page,
    context,
  }, info) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Student');
    for (const route of [
      '/personal/education',
      '/personal/settings',
      '/personal/profile',
      '/personal/extracurricular',
      '/personal/messages/new',
      '/personal/assistant?view=chat',
    ]) {
      await page.goto(route);
      const header = headerFor(page);
      await expect(header).toBeVisible();
      for (const [width, height] of [
        [834, 1112],
        [1440, 1000],
        [390, 844],
        [767, 1000],
        [768, 1000],
        [1023, 1112],
        [1024, 1112],
      ]) {
        await page.setViewportSize({ width, height });
        await settleLayout(header);
        if (width >= 768) {
          const rect = (await header.boundingBox())!;
          expect(rect.height).toBeGreaterThanOrEqual(88);
          await expect(header).toHaveCSS('border-top-width', '1px');
          await expect(header).toHaveCSS('border-radius', '20px');
          await expect(header).toHaveCSS('padding', '16px 20px');
          await expect(header).toHaveCSS('gap', '16px');
          await expect(header).toHaveCSS(
            'background-color',
            theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(24, 36, 49)',
          );
          const title = header.getByRole('heading').first();
          await expect(title).toHaveCSS('font-size', '18px');
          await expect(title).toHaveCSS('line-height', '30px');
          await expect(title).toHaveCSS('font-weight', '600');
          await expect(
            header
              .getByRole('link', { name: 'بازگشت', exact: true })
              .or(header.getByRole('button', { name: 'بازگشت', exact: true })),
          ).toBeVisible();
          for (const control of await header.locator('a,button').all()) {
            if (!(await control.isVisible())) continue;
            const box = (await control.boundingBox())!;
            expect(box.width).toBeGreaterThanOrEqual(44);
            expect(box.height).toBeGreaterThanOrEqual(44);
            expect(box.x).toBeGreaterThanOrEqual(rect.x);
            expect(box.x + box.width).toBeLessThanOrEqual(rect.x + rect.width + 1);
          }
        } else {
          await expect(header).toHaveCSS('border-top-width', '0px');
          expect((await header.boundingBox())!.height).toBeLessThan(88);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        if ([390, 834, 1440].includes(width))
          await page.screenshot({
            path: info.outputPath(`${route.split('/').at(-1)?.split('?')[0]}-${width}.png`),
          });
      }
    }
    await page.goto('/personal/messages/' + ids.chat);
    for (const width of [390, 834, 1440]) {
      await page.setViewportSize({ width, height: width === 834 ? 1112 : 844 });
      const identity = page.locator('[data-chat-identity]');
      await expect(identity).toBeVisible();
      expect((await identity.locator(':scope > :first-child').boundingBox())!.width).toBe(48);
      await expect(identity.getByRole('heading')).toBeVisible();
      await expect(identity.locator('[data-presence-state]')).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'گزینه‌های گفتگو', exact: true }),
      ).toBeVisible();
      await expect(page.locator('[data-message-room] [data-web-page-header]')).toHaveCount(0);
    }
  });

  test(`latest shell ${theme}: the lower sidebar row is absent and the upper control preserves account preference`, async ({
    page,
    context,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Student');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/personal/profile');
    const nav = page.locator('#personal-main-navigation');
    await expect(nav).toBeVisible();
    await expect(nav.locator('[data-sidebar-toggle="main"]')).toHaveCount(0);
    const upper = nav.locator('[data-sidebar-toggle="main-header"]');
    await expect(upper).toHaveCount(1);
    await expect(upper).toHaveAccessibleName(v104Ui.collapseMain);
    await upper.click();
    await expect(upper).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(async () => Math.round((await nav.boundingBox())!.width)).toBe(76);
    await expect(upper.locator('.brand-mark')).toBeVisible();
    await expect(nav.getByRole('link', { name: 'حساب شخصی', exact: true })).toBeVisible();
    for (const destination of [
      '/personal/extracurricular',
      '/personal/messages',
      '/personal/assistant?view=chat',
    ]) {
      await page.goto(destination);
      await expect(upper).toHaveAttribute('aria-expanded', 'false');
      await expect.poll(async () => Math.round((await nav.boundingBox())!.width)).toBe(76);
      await expect(nav.locator('[data-sidebar-toggle="main"]')).toHaveCount(0);
    }
    await page.reload();
    await expect(upper).toHaveAttribute('aria-expanded', 'false');
    await upper.click();
    await expect.poll(async () => Math.round((await nav.boundingBox())!.width)).toBe(232);
  });

  test(`latest shell ${theme}: internal back restores the inbox query and scroll while its controls stay fixed`, async ({
    page,
    context,
    request,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await request.post(fixture + '/__test__/inbox-pages', {
      data: { personal: 100, organization: 0 },
    });
    await login(context, 'Student', false);
    await page.setViewportSize({ width: 390, height: 844 });
    const listUrl = '/personal/messages?filter=Direct&list=1';
    await page.goto(listUrl);
    await expect(page.locator('[data-inbox-row]')).toHaveCount(30);
    const scroller = page.locator('[data-inbox-scroll]');
    const header = page.locator('[data-inbox-header]');
    const controls = page.locator('[data-inbox-controls]');
    await settleLayout(header);
    const originalHeader = (await header.boundingBox())!;
    const originalControls = (await controls.boundingBox())!;
    await scroller.evaluate((node) => {
      node.scrollTop = 420;
    });
    await expect.poll(() => scroller.evaluate((node) => node.scrollTop)).toBe(420);
    expect((await header.boundingBox())!.y).toBe(originalHeader.y);
    expect((await controls.boundingBox())!.y).toBe(originalControls.y);
    await page.getByRole('link', { name: 'پیام جدید', exact: true }).click();
    await expect(page.locator('[data-recipient-picker]')).toBeVisible();
    const back = headerFor(page).getByRole('link', { name: 'بازگشت', exact: true });
    await expect(back).toHaveAttribute('href', listUrl);
    await back.click();
    await expect(page).toHaveURL(new RegExp(listUrl.replace('?', '\\?') + '$'));
    await expect.poll(() => scroller.evaluate((node) => node.scrollTop)).toBe(420);
    await expect(page.locator('[data-inbox-row]')).toHaveCount(30);
  });

  test(`latest shell ${theme}: a direct entry and refresh ignore foreign history and stay within the settings area`, async ({
    page,
    context,
  }) => {
    await context.addInitScript((value) => {
      localStorage.setItem('makan-theme', value);
      history.replaceState(
        { __makanNavigation: { scope: 'another-account', id: 'untrusted-entry' } },
        '',
        location.href,
      );
    }, theme);
    await login(context, 'Student', false);
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.goto('/personal/settings/privacy');
    const back = headerFor(page).getByRole('link', { name: 'بازگشت', exact: true });
    await expect(back).toHaveAttribute('href', '/personal/settings');
    await page.reload();
    await expect(back).toHaveAttribute('href', '/personal/settings');
    await back.click();
    await expect(page).toHaveURL(/\/personal\/settings$/);
  });

  test(`latest shell ${theme}: school context selection stays available while Back returns to the actual origin`, async ({
    page,
    context,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Teacher');
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.goto('/personal/profile');
    await page
      .locator('[data-navigation-presentation="sidebar"]')
      .getByRole('link', { name: 'آموزشگاه', exact: true })
      .click();
    const header = headerFor(page);
    const picker = header.getByRole('button', { name: /ماکان؛ انتخاب نقش و فضای کار$/ });
    await expect(picker).toHaveAccessibleName(/فضای معلم/);
    await picker.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(picker).toBeFocused();
    const back = header.getByRole('link', { name: 'بازگشت', exact: true });
    await expect(back).toHaveAttribute('href', '/personal/profile');
    await back.click();
    await expect(page).toHaveURL(/\/personal\/profile$/);
  });

  test(`latest shell ${theme}: the assistant's new Back action preserves the editable draft and selected source`, async ({
    page,
    context,
    request,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await request.post(fixture + '/__test__/source-ai-ready', {
      data: { sourceId: '00000000-0000-4000-8000-000000001500' },
    });
    await login(context, 'Student', false);
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.goto('/personal/assistant');
    const selected = page.getByRole('checkbox', { name: /^منبع شخصی آزمایشی، sample.pdf$/ });
    await expect(selected).toBeEnabled();
    await selected.check();
    const draft = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
    await draft.fill('متن قابل ویرایش؛ بازگشت نباید آن را ارسال یا پاک کند');
    await page.getByRole('button', { name: v103Ui.prompts, exact: true }).click();
    await headerFor(page).getByRole('button', { name: 'بازگشت', exact: true }).click();
    await expect(draft).toHaveValue('متن قابل ویرایش؛ بازگشت نباید آن را ارسال یا پاک کند');
    await expect(selected).toBeChecked();
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { method: string; path: string }) =>
          r.method === 'POST' && r.path.startsWith('/api/v1/ai/chat'),
      ),
    ).toHaveLength(0);
  });

  test(`long web header ${theme}: a returned school name wraps without hiding its title or actions`, async ({
    page,
    context,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Teacher');
    const name =
      'آموزشگاه بین‌المللی ماکان · Makan International School · نام بلند برای بررسی خوانایی هدر';
    await page.route('**/api/client/backend/api/v1/workspaces/snapshot', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      expect(Array.isArray(data.workspaces)).toBe(true);
      await route.fulfill({
        response,
        json: {
          ...data,
          workspaces: data.workspaces.map((row: { organizationName: string }) => ({
            ...row,
            organizationName: name,
          })),
        },
      });
    });
    await page.setViewportSize({ width: 768, height: 1112 });
    await page.goto('/personal/education');
    const header = headerFor(page);
    await expect(header).toContainText(name);
    await settleLayout(header);
    const box = (await header.boundingBox())!;
    expect(box.height).toBeGreaterThan(88);
    for (const target of await header.locator('h1,[data-web-header-context],a,button').all()) {
      if (!(await target.isVisible())) continue;
      const rect = (await target.boundingBox())!;
      expect(rect.x).toBeGreaterThanOrEqual(box.x);
      expect(rect.x + rect.width).toBeLessThanOrEqual(box.x + box.width + 1);
      expect(rect.y).toBeGreaterThanOrEqual(box.y);
      expect(rect.y + rect.height).toBeLessThanOrEqual(box.y + box.height + 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}
