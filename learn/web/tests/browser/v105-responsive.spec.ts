import type { Page } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { test, expect, login, fixture } from './test';
import { v103Ui } from '../../src/content/fa';

const widths = [320, 360, 390, 430, 768, 834, 1024, 1280, 1440, 1920];
const destinations = ['education', 'extracurricular', 'messages', 'assistant', 'profile'];
const evidence = 'test-results/makan-v10/v10_5/responsive';
const box = async (page: Page, selector: string) => (await page.locator(selector).boundingBox())!;
const near = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThan(1);

for (const theme of ['light', 'dark']) {
  for (const width of widths)
    test(`V10.5 five destinations retain one framed shell: ${width} ${theme}`, async ({
      page,
      context,
      request,
    }) => {
      await login(context, 'Student');
      await request.post(fixture + '/__test__/ai-integration', {
        data: { usageMode: 'Unmetered' },
      });
      await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const rows = [];
      await page.setViewportSize({ width, height: width === 834 ? 1112 : 844 });
      for (const destination of destinations) {
        await page.goto('/personal/' + destination);
        const header = page.getByRole('banner').filter({ visible: true }).first();
        await expect(header).toBeVisible();
        await page
          .locator('.bootstrap:visible,.skeleton-wrap:visible')
          .first()
          .waitFor({ state: 'hidden' });
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1),
        ).toBe(true);
        const workspace = await box(page, '[data-reference-shell] > div:last-child');
        const headerBox = (await header.boundingBox())!;
        // The MSG-01 list owns a native44px toolbar inside its padded card.
        near(
          headerBox.height,
          destination === 'messages' ? 44 : destination === 'assistant' ? 60 : 64,
        );
        if (width >= 600) {
          const gutter = 20;
          const navigation = await box(page, '#personal-main-navigation');
          near(navigation.width, width >= 1100 ? 232 : 76);
          near(navigation.y, gutter);
          near(width - navigation.x - navigation.width, gutter);
          near(workspace.x, gutter);
          near(workspace.y, gutter);
          near(navigation.x - workspace.x - workspace.width, gutter);
          near(workspace.height, page.viewportSize()!.height - 2 * gutter);
        } else {
          near(workspace.x, 12);
          near(workspace.width, width - 24);
          await expect(page.locator('[data-navigation-presentation="dock"]')).toBeVisible();
        }
        expect(
          await page.evaluate(() =>
            [...document.fonts].some(
              (face) =>
                /vazirmatn/i.test(face.family) &&
                !/fallback/i.test(face.family) &&
                face.status === 'loaded',
            ),
          ),
        ).toBe(true);
        const image = `${evidence}/${destination}-${width}-${theme}.png`;
        await mkdir(evidence, { recursive: true });
        await page.screenshot({ path: image, animations: 'disabled' });
        rows.push({
          destination,
          width,
          theme,
          workspace,
          header: headerBox,
          image,
          build: (await readFile('.next/BUILD_ID', 'utf8')).trim(),
        });
      }
      await writeFile(
        `${evidence}/${width}-${theme}.json`,
        JSON.stringify({ fixtureOnly: true, errors, rows }, null, 2),
      );
      expect(errors).toEqual([]);
    });

  test(`V10.5 source dialog centers on the viewport and restores focus in narrow and framed layouts: ${theme}`, async ({
    page,
    context,
  }) => {
    await login(context, 'Student', false);
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.goto('/personal/assistant');
    for (const width of [320, 768, 834, 1440]) {
      await page.setViewportSize({ width, height: 620 });
      const root = page.locator('[data-assistant-workspace-root]');
      if (width >= 820) await expect(root).toHaveAttribute('data-inline-context', 'true');
      else await expect(root).not.toHaveAttribute('data-inline-context');
      const pane = page.locator('[data-assistant-context-pane]');
      const inline = await pane.isVisible();
      if (!inline)
        await page.getByRole('button', { name: v103Ui.openContext, exact: true }).click();
      const add = page
        .getByRole('region', { name: 'منابع', exact: true })
        .getByRole('button', { name: v103Ui.addSource, exact: true });
      await add.click();
      const dialog = page.getByRole('dialog', { name: v103Ui.addSource, exact: true });
      await expect(dialog).toBeVisible();
      // Compare the settled geometry; the real entrance animation starts 8px away.
      await expect
        .poll(async () => {
          const r = (await dialog.boundingBox())!;
          return Math.abs(r.y + r.height / 2 - 310);
        })
        .toBeLessThan(1);
      const rect = (await dialog.boundingBox())!;
      near(rect.x + rect.width / 2, width / 2);
      near(rect.y + rect.height / 2, 310);
      expect(rect.width).toBeLessThanOrEqual(width - 32);
      expect(rect.y).toBeGreaterThanOrEqual(16);
      expect(rect.y + rect.height).toBeLessThanOrEqual(604);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(add).toBeFocused();
      if (!inline) await page.keyboard.press('Escape');
    }
  });
}
