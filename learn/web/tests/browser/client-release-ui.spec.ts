import axe from 'axe-core';
import type { Page } from '@playwright/test';
import { expect, fixture, login, settleLayout, test } from './test';

const screens = [
  { area: 'education', ready: '[data-school-agenda]' },
  { area: 'extracurricular', ready: '[class*="classCard"]' },
  { area: 'assistant', ready: '[data-assistant-start-hint]' },
  { area: 'messages', ready: '[data-inbox-row]' },
  { area: 'profile', ready: '[data-profile-lead] h2' },
] as const;
const widths = [320, 360, 390, 768, 1024, 1440, 1920];
const shellNav = '[data-navigation-presentation]';

async function openSection(page: Page, screen: (typeof screens)[number]) {
  const path = '/personal/' + screen.area;
  const target = page.locator(`${shellNav}:visible a[href="${path}"]`);
  const navigation = page.waitForURL((u) => u.pathname === path);
  await target.click();
  await navigation;
  await expect(page.locator(screen.ready).first()).toBeVisible();
  await expect(target).toHaveAttribute('aria-current', 'page');
  await settleLayout(page.locator(screen.ready).first());
}

test.describe('responsive client and accessibility', { tag: '@client-release' }, () => {
  test.beforeEach(async ({ request, context, page }) => {
    await request.post(fixture + '/__test__/design');
    await request.post(fixture + '/__test__/personal-class', { data: {} });
    await request.post(fixture + '/__test__/ai-integration', { data: {} });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await login(context);
  });

  for (const theme of ['light', 'dark']) {
    for (const width of widths) {
      test(`five root destinations remain reachable and within RTL viewport at ${width}px / ${theme}`, async ({
        page,
      }, info) => {
        test.setTimeout(120_000);
        const height = width < 768 ? 844 : 960;
        await page.setViewportSize({ width, height });
        await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.name));
        await page.goto('/personal/education');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
        for (const screen of screens) {
          await test.step(screen.area, async () => {
            await openSection(page, screen);
            const nav = page.locator(
              `[data-navigation-presentation="${width < 768 ? 'dock' : 'sidebar'}"]`,
            );
            await expect(nav.getByRole('link')).toHaveCount(screens.length);
            const overflow = await page.evaluate(
              () => document.documentElement.scrollWidth - innerWidth,
            );
            expect.soft(overflow, screen.area).toBeLessThanOrEqual(1);
            if (process.env.MAKAN_CLIENT_QA_CAPTURE === '1') {
              await page.screenshot({
                path: info.outputPath(`${screen.area}-${width}-${theme}.png`),
                animations: 'disabled',
                mask: [page.locator('input, time, bdi[dir="ltr"]')],
                maskColor: '#7b8797',
              });
            }
          });
        }
        expect(errors).toEqual([]);
      });
    }

    test(`axe WCAG 2.2 AA rules on five authenticated roots / ${theme}`, async ({ page }, info) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.goto('/personal/education');
      const results = [];
      for (const screen of screens) {
        await openSection(page, screen);
        await page.addScriptTag({ content: axe.source });
        const scan = await page.evaluate(async () => {
          const engine = (globalThis as typeof globalThis & { axe: Pick<typeof axe, 'run'> }).axe;
          const result = await engine.run({
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
          });
          return {
            passedRules: result.passes.length,
            needsManualReview: result.incomplete.map(({ id }) => id),
            violations: result.violations.map(({ id, impact, nodes }) => ({
              id,
              impact,
              targets: nodes.map(({ target }) => target),
            })),
          };
        });
        await info.attach(`axe-${screen.area}-${theme}`, {
          body: JSON.stringify(scan, null, 2),
          contentType: 'application/json',
        });
        results.push(
          ...scan.violations.map(({ id, impact }) => ({ area: screen.area, id, impact })),
        );
      }
      expect(results).toEqual([]);
    });
  }
});
