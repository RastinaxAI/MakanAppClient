import { test, expect } from './test';
import { captureExactState } from './exact-state-capture';

test('V1 supports the saved large-text preference and safely ignores legacy numeric scale values', async ({
  page,
}) => {
  await page.goto('/enter');
  for (const saved of ['comfortable', 'large', '0.5', '50', '90', '110', '150', '200']) {
    await page.evaluate((value) => localStorage.setItem('makan-reading', value), saved);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute(
      'data-reading',
      saved === 'large' ? 'large' : 'standard',
    );
    expect(
      await page
        .locator('html')
        .evaluate((el) => getComputedStyle(el).getPropertyValue('--text-scale').trim()),
    ).toBe(saved === 'large' ? '2' : '1');
    expect(await page.locator('body').evaluate((el) => getComputedStyle(el).fontSize)).toBe(
      saved === 'large' ? '30px' : '15px',
    );
    expect(await page.evaluate(() => localStorage.getItem('makan-reading'))).toBe(saved);
  }
  const viewport = await page.locator('meta[name="viewport"]').getAttribute('content');
  expect(viewport).toContain('initial-scale=1');
  expect(viewport).toContain('width=device-width');
  expect(viewport).not.toContain('maximum-scale=1');
  expect(viewport).not.toContain('user-scalable=no');
});

test('blocked legacy preference removal preserves the supported large size and saved theme', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('makan-reading', 'large');
    localStorage.setItem('makan-theme', 'dark');
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (key) {
      if (key === 'makan-reading')
        throw new DOMException('Fixture storage denial', 'SecurityError');
      return remove.call(this, key);
    };
  });
  await page.goto('/enter');
  await expect(page.locator('html')).toHaveAttribute('data-reading', 'large');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(
    await page
      .locator('html')
      .evaluate((el) => getComputedStyle(el).getPropertyValue('--text-scale').trim()),
  ).toBe('2');
});

test('the public introduction keeps its approved logo, all reading content and the login action reachable at narrow widths, large text and reduced height', async ({
  page,
}) => {
  await page.goto('/welcome');
  const action = page.getByRole('link', { name: 'ورود با شماره همراه', exact: true });
  await expect(action).toHaveAttribute('href', '/enter');
  await expect(page.locator('.brand-mark')).toHaveAttribute('src', '/brand/makan-mark.svg');
  await captureExactState(
    page,
    ['MK-01'],
    'Public introduction; the approved product logo is retained and no authenticated-account caption is fabricated.',
  );
  for (const theme of ['light', 'dark']) {
    for (const reading of ['standard', 'large']) {
      await page.evaluate(
        ({ theme, reading }) => {
          localStorage.setItem('makan-theme', theme);
          localStorage.setItem('makan-reading', reading);
        },
        { theme, reading },
      );
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-reading', reading);
      for (const width of [320, 360, 390, 430, 768, 834, 1024, 1194, 1280, 1440, 1920]) {
        await page.setViewportSize({
          width,
          height: width < 768 ? 844 : width < 1200 ? 1112 : 1000,
        });
        await action.scrollIntoViewIfNeeded();
        await expect(action).toBeInViewport();
        const bounds = await page.locator('[data-welcome-content]').evaluate((element) => {
          element.scrollTop = 0;
          const region = element.getBoundingClientRect();
          const first = element.querySelector('h1')!.getBoundingClientRect();
          element.scrollTop = element.scrollHeight;
          const last = element.querySelector('button')!.getBoundingClientRect();
          return {
            first: first.top,
            last: last.bottom,
            start: region.top,
            end: region.bottom,
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
          };
        });
        expect(bounds.overflow).toBe(false);
        expect(bounds.first).toBeGreaterThanOrEqual(bounds.start - 1);
        expect(bounds.last).toBeLessThanOrEqual(bounds.end + 1);
      }
      await page.setViewportSize({ width: 390, height: 500 });
      await action.scrollIntoViewIfNeeded();
      await expect(action).toBeInViewport();
      await page.locator('[data-welcome-content]').evaluate((element) => {
        element.scrollTop = 0;
      });
      await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    }
  }
});
