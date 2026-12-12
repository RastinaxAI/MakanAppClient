import type { Locator, Page, TestInfo } from '@playwright/test';
import { expect, fixture, login, settleLayout, test } from './test';

const school = '/personal/education';
const extra = '/personal/extracurricular';
const profile = '/personal/profile';
const trigger = (page: Page, area: 'school' | 'extra') =>
  page.locator(`[data-section-trigger="${area}"]:visible`);
const dock = (page: Page) => page.locator('[data-navigation-presentation="dock"]:visible');

async function openDrawer(button: Locator, page: Page) {
  await button.click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await settleLayout(drawer);
  return drawer;
}

async function capture(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(1, 150);
  await settleLayout(page.locator('body'));
  await page.screenshot({ path: info.outputPath(name + '.png'), animations: 'disabled' });
}

async function checkDrawerHeader(drawer: Locator, section: string, theme: string) {
  const header = drawer.locator('[data-section-drawer-heading]');
  const brand = header.getByText('ماکان اپ', { exact: true });
  const title = header.getByRole('heading', { name: section, exact: true });
  const logo = header.locator('img[src="/brand/makan-mark.svg"]');
  const close = header.getByRole('button', { name: 'بستن', exact: true });
  const bounds = (await drawer.boundingBox())!;
  const fill = theme === 'dark' ? 'rgb(39, 47, 57)' : 'rgb(17, 56, 101)';
  await expect(header).toHaveCSS('background-color', fill);
  await expect(brand).toHaveCSS('font-size', '24px');
  await expect(title).toHaveCSS('font-size', '14px');
  await expect
    .poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(close).toHaveCSS(
    'background-image',
    new RegExp(`section-drawer-close-${theme}\\.svg`),
  );
  expect(await header.boundingBox()).toEqual({
    x: bounds.x,
    y: 0,
    width: bounds.width,
    height: 96,
  });
  expect(await logo.boundingBox()).toEqual({
    x: bounds.x + bounds.width - 68,
    y: 24,
    width: 48,
    height: 48,
  });
  expect(await close.boundingBox()).toEqual({ x: bounds.x + 12, y: 26, width: 44, height: 44 });
  expect((await brand.boundingBox())!.y).toBeLessThan((await title.boundingBox())!.y);
}

for (const width of [320, 390]) {
  for (const theme of ['light', 'dark']) {
    test(`full-height section drawers and account back at ${width}px in ${theme}`, async ({
      page,
      context,
      request,
    }, info) => {
      await page.setViewportSize({ width, height: 844 });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await request.post(fixture + '/__test__/design');
      await login(context, 'Student');
      await page.goto(school);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(dock(page).getByRole('link')).toHaveCount(5);
      await expect(page.locator('main [data-section-navigation="school"]')).toHaveCount(0);

      const schoolButton = trigger(page, 'school');
      let drawer = await openDrawer(schoolButton, page);
      const close = drawer.getByRole('button', { name: 'بستن', exact: true });
      const menu = drawer.getByRole('navigation', { name: 'بخش‌های آموزشگاه' });
      await expect(drawer).toHaveAccessibleName('آموزشگاه');
      await checkDrawerHeader(drawer, 'آموزشگاه', theme);
      const drawerWidth = width === 390 ? 328 : 288;
      expect(await drawer.boundingBox()).toEqual({
        x: width - drawerWidth,
        y: 0,
        width: drawerWidth,
        height: 844,
      });
      await expect(menu.locator('[aria-current="page"]')).toHaveText('خانهٔ آموزشگاه');
      await expect(
        menu.getByRole('link', { name: 'کلاس‌های آموزشگاه', exact: true }),
      ).toBeVisible();
      await capture(page, info, 'school-drawer');
      await expect(close).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(menu.getByRole('link').last()).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(close).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(drawer).toHaveCount(0);
      await expect(schoolButton).toBeFocused();

      drawer = await openDrawer(schoolButton, page);
      await page.mouse.click(10, 250);
      await expect(drawer).toHaveCount(0);
      await expect(schoolButton).toBeFocused();

      await page.setViewportSize({ width, height: 440 });
      drawer = await openDrawer(schoolButton, page);
      const schoolTitle = drawer.getByRole('heading', { name: 'آموزشگاه' });
      const headingPosition = await schoolTitle.boundingBox();
      await menu.getByRole('link').last().scrollIntoViewIfNeeded();
      await expect(menu.getByRole('link').last()).toBeInViewport({ ratio: 0.99 });
      await expect.poll(() => menu.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
      expect(await schoolTitle.boundingBox()).toEqual(headingPosition);
      await drawer.getByRole('button', { name: 'بستن', exact: true }).click();
      await expect(schoolButton).toBeFocused();

      await page.setViewportSize({ width, height: 844 });
      await page.goto(extra);
      const extraButton = trigger(page, 'extra');
      drawer = await openDrawer(extraButton, page);
      await expect(drawer).toHaveAccessibleName('فوق‌برنامه');
      await checkDrawerHeader(drawer, 'فوق‌برنامه', theme);
      expect(await drawer.boundingBox()).toEqual({
        x: width - drawerWidth,
        y: 0,
        width: drawerWidth,
        height: 844,
      });
      await expect(page.locator('main [data-section-navigation="extra"]')).toHaveCount(0);
      const extraMenu = drawer.getByRole('navigation', { name: 'گزینه‌های این بخش', exact: true });
      const track = extraMenu.getByRole('link', { name: 'پیگیری درخواست‌ها', exact: true });
      const archive = extraMenu.getByRole('link', { name: 'کلاس‌های بایگانی‌شده', exact: true });
      const actions = drawer.locator('[data-panel-actions]');
      const create = actions.getByRole('link', { name: 'درخواست تشکیل کلاس', exact: true });
      await expect(track).toBeVisible();
      await expect(archive).toBeVisible();
      await expect(actions.getByRole('link')).toHaveCount(1);
      await expect(
        drawer.getByRole('link', { name: 'درخواست تشکیل کلاس', exact: true }),
      ).toHaveCount(1);
      await expect
        .poll(() =>
          create.locator('img:visible').evaluate((image: HTMLImageElement) => image.naturalWidth),
        )
        .toBe(24);
      expect(await create.boundingBox()).toEqual({
        x: width - drawerWidth + 16,
        y: 784,
        width: 52,
        height: 52,
      });
      await expect(create).toHaveCSS('border-radius', '50%');
      await capture(page, info, 'extra-drawer');
      await page.keyboard.press('Shift+Tab');
      await expect(create).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(drawer.getByRole('button', { name: 'بستن', exact: true })).toBeFocused();
      await page.setViewportSize({ width, height: 320 });
      const shortActionBox = { x: width - drawerWidth + 16, y: 260, width: 52, height: 52 };
      expect(await create.boundingBox()).toEqual(shortActionBox);
      await archive.scrollIntoViewIfNeeded();
      await expect(archive).toBeInViewport({ ratio: 0.99 });
      await expect.poll(() => extraMenu.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
      expect(await create.boundingBox()).toEqual(shortActionBox);
      await drawer.getByRole('button', { name: 'بستن', exact: true }).click();
      await expect(extraButton).toBeFocused();
      await page.setViewportSize({ width, height: 844 });
      await openDrawer(extraButton, page);
      await page.mouse.click(10, 250);
      await expect(drawer).toHaveCount(0);
      await expect(extraButton).toBeFocused();
      await openDrawer(extraButton, page);
      await page.keyboard.press('Escape');
      await expect(extraButton).toBeFocused();
      await openDrawer(extraButton, page);
      await track.click();
      await expect(page).toHaveURL(extra + '?tab=requests');
      await expect(drawer).toHaveCount(0);
      await openDrawer(extraButton, page);
      await expect(track).toHaveAttribute('aria-current', 'page');
      await archive.click();
      await expect(page).toHaveURL(extra + '?tab=classes&filter=archived');
      await expect(drawer).toHaveCount(0);

      await page.goto(profile);
      await expect(page.locator('[data-section-trigger]:visible')).toHaveCount(0);
      await expect(page.locator('[data-client-context-panel="account"]')).toBeHidden();
      const account = page.getByRole('navigation', { name: 'حساب و ارتباطات', exact: true });
      const edit = page.getByRole('link', { name: 'ویرایش', exact: true });
      await expect(edit).toHaveCount(1);
      await capture(page, info, 'profile');
      await edit.click();
      await expect(page).toHaveURL(profile + '/edit');
      await expect(account).toHaveCount(0);
      await expect(page.locator('[data-section-trigger]:visible')).toHaveCount(0);
      await expect(dock(page).getByRole('link')).toHaveCount(5);
      const back = page
        .getByRole('banner')
        .getByRole('link', { name: 'بازگشت به پروفایل', exact: true });
      await expect(back).toBeInViewport();
      await expect(back).toHaveText('');
      expect(await back.boundingBox()).toMatchObject({ width: 44, height: 44 });
      await expect(page.getByRole('banner').getByRole('link', { name: /بازگشت/ })).toHaveCount(1);
      await capture(page, info, 'profile-edit');
      await back.click();
      await expect(page).toHaveURL(profile);
      await page.getByRole('link', { name: 'تنظیمات حساب', exact: true }).click();
      await expect(page).toHaveURL('/personal/settings');
      await page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true }).click();
      await expect(page).toHaveURL(profile);
    });
  }
}

test('the class manager invite stays on the left and opens the permitted class route', async ({
  page,
  context,
  request,
}, info) => {
  const { classId } = await (
    await request.post(fixture + '/__test__/personal-class', { data: {} })
  ).json();
  await login(context, 'Personal');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(extra + '/classes/' + classId);
  await expect(page.getByRole('heading', { name: 'مدیریت کارگاه', exact: true })).toBeVisible();
  const drawer = await openDrawer(page.locator('main [data-section-trigger="extra"]'), page);
  const invitations = drawer
    .locator('[data-panel-actions]')
    .getByRole('link', { name: 'دعوت عضو' });
  await expect(invitations).toHaveAttribute('href', extra + '/classes/' + classId + '/invite');
  expect(await invitations.boundingBox()).toEqual({ x: 78, y: 784, width: 52, height: 52 });
  await capture(page, info, 'manager-invite');
  await invitations.click();
  await expect(page).toHaveURL(extra + '/classes/' + classId + '/invite');
  await expect(drawer).toHaveCount(0);
});
