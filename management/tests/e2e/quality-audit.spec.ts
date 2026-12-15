import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { signInAsFixtureOwner } from '../fixtures/admin-browser';

test.use({
  contextOptions: { reducedMotion: 'reduce' },
  locale: 'fa-IR',
  timezoneId: 'Asia/Tehran',
});

const cases = [
  { name: 'login-mobile', route: '/login', width: 390, height: 844 },
  { name: 'dashboard-desktop', route: '/admin', width: 1440, height: 960 },
  { name: 'school-queue-tablet', route: '/admin/requests?kind=school', width: 820, height: 1024 },
  { name: 'library-desktop', route: '/admin/library', width: 1440, height: 960 },
  { name: 'support-mobile', route: '/admin/support', width: 390, height: 844 },
  { name: 'operations-desktop', route: '/admin/operations', width: 1440, height: 960 },
  { name: 'dashboard-dark', route: '/admin', width: 1440, height: 960, dark: true },
  {
    name: 'school-review-dialog',
    route: '/admin/school-applications/00000000-0000-4000-8000-000000000001',
    width: 390,
    height: 844,
    review: true,
  },
];

for (const scene of cases) {
  test(`WCAG automated checks for ${scene.name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: scene.width, height: scene.height });
    if (scene.dark) await page.addInitScript(() => localStorage.setItem('makan-theme', 'dark'));
    if (scene.route.startsWith('/admin')) await signInAsFixtureOwner(page);
    await page.goto(scene.route);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('main .skeleton-wrap')).toHaveCount(0);
    if (scene.review) {
      await page.getByLabel('دلیل', { exact: true }).fill('دلیل شروع بررسی آزمایشی');
      await page.getByRole('button', { name: 'بازبینی تصمیم', exact: true }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
    }
    await page.evaluate(() => document.fonts.ready);
    const picture = testInfo.outputPath(`${scene.name}.png`);
    await page.screenshot({ path: picture, animations: 'disabled' });
    await testInfo.attach('fixture screenshot', { path: picture, contentType: 'image/png' });
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const violations = result.violations.map(({ id, impact, nodes, tags }) => ({
      id,
      impact,
      targets: nodes.map(({ target }) => target),
      criteria: tags.filter((tag) => /^wcag\d{3,}$/.test(tag)),
    }));
    await testInfo.attach('axe results', {
      body: JSON.stringify(violations),
      contentType: 'application/json',
    });
    expect(violations).toEqual([]);
  });
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 960 },
]) {
  test(`login visual regression at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/login');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`management-login-${viewport.width}.png`, {
      animations: 'disabled',
      maxDiffPixelRatio: 0.001,
    });
  });
}
