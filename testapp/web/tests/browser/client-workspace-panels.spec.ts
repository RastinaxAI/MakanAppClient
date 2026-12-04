import { test, expect, fixture, ids, login } from './test';
import type { Locator, Page } from '@playwright/test';

async function fillsPane(page: Page, panel: Locator) {
  await expect(panel).toBeVisible();
  const viewport = page.viewportSize()!;
  await expect.poll(async () => (await panel.boundingBox())?.y).toBeCloseTo(0, 0);
  const bounds = await panel.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.y).toBeCloseTo(0, 0);
  expect(bounds!.height).toBeCloseTo(viewport.height, 0);
  expect(bounds!.width).toBeGreaterThanOrEqual(Math.min(390, viewport.width));
  expect(bounds!.width).toBeLessThanOrEqual(viewport.width);
  if (viewport.width === 390) expect(bounds!.width).toBe(390);
  await expect(page.locator('[data-app-render-error]')).toHaveCount(0);
}

for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  for (const theme of ['light', 'dark']) {
    test(`scoped search, message actions and contact editing fill their own pane at ${width} in ${theme}`, async ({
      page,
      context,
      request,
    }) => {
      await context.addInitScript((theme) => localStorage.setItem('makan-theme', theme), theme);
      expect((await request.post(fixture + '/__test__/design')).ok()).toBeTruthy();
      await login(context, 'Student');
      await page.setViewportSize({ width, height });
      await page.goto('/personal/education');
      const search = page.locator('[data-scoped-search-trigger="school"]:visible').first();
      await search.click();
      const panel = page.getByRole('dialog');
      await fillsPane(page, panel);
      await panel.getByRole('textbox').fill('ریاضی');
      await expect(panel.getByRole('link', { name: 'مشاهدهٔ کلاس', exact: true })).toHaveAttribute(
        'href',
        '/personal/education/classes/' + ids.class,
      );
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(page).toHaveURL(/q=/);

      await page.goto('/personal/messages/' + ids.chat);
      const composer = page.getByRole('textbox', { name: 'متن پیام', exact: true });
      await composer.fill('پیش‌نویس\nاین گفتگو');
      await page.locator('[data-message-direction=incoming]').first().click({ button: 'right' });
      await fillsPane(page, panel);
      await panel.getByRole('button', { name: 'بازگشت به گفتگو', exact: true }).click();
      await expect(panel).toHaveCount(0);
      await expect(composer).toHaveValue('پیش‌نویس\nاین گفتگو');

      expect(
        (
          await request.post(fixture + '/__test__/messaging-repair', { data: { contactCount: 3 } })
        ).ok(),
      ).toBeTruthy();
      await login(context, 'Teacher');
      await page.goto('/personal/contacts');
      await page.locator('[data-contacts-directory] article button').first().click();
      await page.getByRole('button', { name: 'مدیریت مخاطب', exact: true }).click();
      const edit = page.getByRole('dialog', { name: 'مدیریت مخاطب', exact: true });
      await fillsPane(page, edit);
      if (width >= 768) {
        const list = await page.locator('[data-recipient-pane]').boundingBox();
        const form = await edit.boundingBox();
        expect(list).not.toBeNull();
        expect(form!.x + form!.width).toBeCloseTo(list!.x, 0);
      }
      await expect(edit.getByRole('textbox')).toBeEnabled();
      await expect(
        edit.getByRole('button', { name: 'ثبت تغییرات مخاطب', exact: true }),
      ).toBeInViewport();
      await page.keyboard.press('Escape');
      await expect(edit).toHaveCount(0);
      await expect(page).toHaveURL(/\/personal\/contacts/);
    });
  }
}
