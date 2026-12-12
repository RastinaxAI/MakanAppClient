import { test, expect, login, ids, fixture, settleLayout } from './test';

for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 834, 1440])
    test(`profile refresh ${theme} ${width} keeps identity, original photo path and red logout usable`, async ({
      page,
      context,
    }, info) => {
      await context.addInitScript((t) => localStorage.setItem('makan-theme', t), theme);
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
      await login(context);
      const pageErrors: string[] = [];
      page.on('pageerror', (e) => pageErrors.push(e.message));
      await page.goto('/personal/profile');
      const hero = page.locator(width < 768 ? '[data-profile-lead]' : '[data-profile-summary]');
      const avatar = hero.locator('[data-profile-avatar]');
      await expect(hero).toBeVisible();
      await settleLayout(hero);
      const avatarSize = width < 768 ? 60 : 56;
      expect(await avatar.boundingBox()).toMatchObject({ width: avatarSize, height: avatarSize });
      const logout = page.locator('[data-profile-logout]');
      await logout.scrollIntoViewIfNeeded();
      await expect(logout).toBeVisible();
      expect(await logout.evaluate((e) => getComputedStyle(e).color)).toBe(
        theme === 'light' ? 'rgb(161, 57, 66)' : 'rgb(255, 181, 188)',
      );
      await logout.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(logout).toBeFocused();
      const edit = width < 768 ? hero.locator('a[href="/personal/profile/edit"]') : hero;
      await expect(edit).toHaveAttribute('href', '/personal/profile/edit');
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(
        false,
      );
      await expect(page.locator('body')).toHaveCSS('font-size', '15px');
      expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain(
        'Vazirmatn',
      );
      expect(pageErrors).toEqual([]);
      if (width < 600) {
        for (const link of await page.locator('[data-app-navigation]:visible a').all()) {
          const glyph = (await link.locator('[data-icon-name]').boundingBox())!;
          const label = (await link.locator(':scope > span').last().boundingBox())!;
          expect(glyph.y + glyph.height).toBeLessThanOrEqual(label.y);
        }
      }
      await hero.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: info.outputPath(`profile-${theme}-${width}.png`),
        fullPage: true,
      });
    });

  test(`compact conversation ${theme} hides primary navigation and preserves multiline draft across breakpoints`, async ({
    page,
    context,
    request,
  }) => {
    await context.addInitScript((t) => localStorage.setItem('makan-theme', t), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await login(context);
    await page.goto('/personal/messages');
    await expect(page.locator('[data-app-navigation]:visible')).toHaveCount(1);
    await page.goto('/personal/messages/' + ids.chat);
    const draft = page.locator('[data-ui="composer"] textarea');
    await draft.fill('پیش‌نویس چندخطی\nبدون ارسال');
    await draft.press('End');
    await draft.press('Enter');
    // The original composer glyph keeps the action foreground in both themes.
    await expect(page.locator('[data-ui="composer"] [data-icon-name="composer-send"]')).toHaveCSS(
      'color',
      theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(14, 23, 34)',
    );
    for (const width of [320, 390, 600, 834, 1024, 1440, 390]) {
      await page.setViewportSize({ width, height: width < 600 ? 640 : 1000 });
      await expect(page.locator('[data-app-navigation]:visible')).toHaveCount(width < 1100 ? 0 : 1);
      await expect(draft).toHaveValue('پیش‌نویس چندخطی\nبدون ارسال\n');
      await settleLayout(draft);
      const rect = (await draft.boundingBox())!;
      expect(rect.y + rect.height).toBeLessThanOrEqual(width < 600 ? 640 : 1000);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(
        false,
      );
    }
    await page.goto('/personal/messages');
    await expect(page.locator('[data-app-navigation]:visible')).toHaveCount(1);
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { path: string; method: string }) =>
          r.path === `/api/v1/conversations/${ids.chat}/messages` && r.method === 'POST',
      ),
    ).toHaveLength(0);
  });
}

test('Figma 530:1143 flat navigation icons retain native geometry on hover without changing route or account', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await login(context);
  await page.goto('/personal/profile');
  const link = page.locator(
    '[data-navigation-presentation="sidebar"] a[href="/personal/assistant"]',
  );
  const icon = link.locator('[data-icon-name]');
  await expect(icon).toBeVisible();
  await expect(icon).toHaveCSS('transform', 'none');
  await link.hover();
  await expect(icon).toHaveCSS('transform', 'none');
  await expect(icon).not.toHaveAttribute('data-icon-depth', 'relief');
  await page.mouse.move(2, 2);
  await expect(icon).toHaveCSS('transform', 'none');
  await expect(page).toHaveURL(/\/personal\/profile$/);
});

test('Figma 530:1150 glyph mark and original32px PWA asset coexist; reduced motion keeps native icons still', async ({
  page,
  context,
}) => {
  await context.addInitScript(() => localStorage.setItem('makan-motion', 'reduce'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await login(context);
  const missing: string[] = [];
  page.on('response', (r) => {
    if (r.url().includes('/icons/figma-live/') && r.status() >= 400) missing.push(r.url());
  });
  await page.goto('/personal/profile');
  const mark = page.locator('aside .brand-mark:visible');
  await expect(mark).toHaveCount(1);
  await expect(mark).toHaveText('م');
  expect((await mark.boundingBox())!.width).toBe(40);
  const png = await context.request.get('/icons/makan-32.png');
  expect(png.status()).toBe(200);
  const bytes = await png.body();
  expect(bytes.readUInt32BE(16)).toBe(32);
  expect(bytes.readUInt32BE(20)).toBe(32);
  const icon = page.locator('[data-navigation-presentation="sidebar"] [data-icon-name]').first();
  await expect(icon).toBeVisible();
  const button = page.locator('[data-app-navigation]:visible a').first();
  await button.hover();
  expect(await icon.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  const image = icon.locator('img:visible');
  await expect(image).toHaveCount(1);
  expect(
    await image.evaluate(
      (e: HTMLImageElement) => e.complete && e.naturalWidth === 24 && e.naturalHeight === 24,
    ),
  ).toBe(true);
  expect((await image.boundingBox())!.width).toBe(24);
  expect(missing).toEqual([]);
});
