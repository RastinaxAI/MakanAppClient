import { test, expect, login } from './test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const widths = [320, 360, 390, 430, 768, 834, 1024, 1280, 1440, 1920];
const routes = [
  '/enter',
  '/personal/education',
  '/personal/classes',
  '/personal/messages',
  '/personal/assistant',
  '/personal/profile',
  '/personal/education/invitations',
];

for (const theme of ['light', 'dark']) {
  for (const width of widths) {
    test(`Premium foundations ${theme} ${width}: local typography and module bounds`, async ({
      page,
      context,
    }, info) => {
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      const height = width === 834 ? 1112 : width <= 430 ? 844 : 1000;
      await page.setViewportSize({ width, height });
      let loggedIn = false;
      for (const route of routes) {
        if (route !== '/enter' && !loggedIn) {
          await login(context);
          loggedIn = true;
        }
        await page.goto(route);
        await expect(page.locator('body')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const geometry = await page.evaluate(() => ({
          font: getComputedStyle(document.body).fontFamily,
          loaded: [...document.fonts].some(
            (f) =>
              /vazirmatn/i.test(f.family) && !/fallback/i.test(f.family) && f.status === 'loaded',
          ),
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          direction: getComputedStyle(document.documentElement).direction,
        }));
        expect(geometry.font).toMatch(/vazirmatn/i);
        expect(geometry.loaded).toBe(true);
        expect(geometry.direction).toBe('rtl');
        expect(geometry.overflow, route).toBe(false);
        if ([390, 834, 1440].includes(width)) {
          const folder = join(info.project.outputDir, 'premium-foundations');
          await mkdir(folder, { recursive: true });
          await page.screenshot({
            path: join(folder, `${route.replaceAll('/', '_')}__${width}__${theme}.png`),
          });
        }
      }
    });
  }
}

test('search micro-interaction honors both reduced-motion preferences', async ({
  page,
  context,
}) => {
  await login(context);
  await page.goto('/personal/contacts');
  const field = page.locator('[data-ui="search"] input').first();
  const icon = page.locator('[data-ui="search"] [data-product-icon]').first();
  await field.focus();
  await expect(icon).toBeVisible();
  {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(icon).toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => {
      document.documentElement.dataset.motion = 'reduce';
    });
    await expect(icon).toHaveCSS('animation-name', 'none');
  }
});
