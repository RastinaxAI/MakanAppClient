import { reviewPath } from './review-output';
import { test, expect, login, ids, fixture } from './test';
import { mkdir } from 'node:fs/promises';

for (const width of [320, 390, 834, 1440])
  for (const theme of ['light', 'dark'])
    test(`V1 headers preserve identity, root destinations without back arrows and contextual return: ${width} ${theme}`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/design');
      const session = await login(context, 'Student', false);
      await context.addInitScript(
        ({ theme, accountId }) => {
          localStorage.setItem('makan-theme', theme);
          localStorage.setItem(
            'makan:layout:sidebars:' + accountId,
            JSON.stringify({
              mainExpanded: true,
              assistantContextExpanded: true,
              messengerListExpanded: false,
            }),
          );
        },
        { theme, accountId: session.user.id },
      );
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto('/personal/profile');
      const banners = page.getByRole('banner').filter({ visible: true });
      const back = () =>
        banners.locator(
          ':is(a,button)[aria-label="بازگشت"], :is(a,button)[aria-label="بازگشت به پروفایل"]',
        );
      const verifyHeaders = async () => {
        await expect(banners.first()).toBeVisible();
        for (const header of await banners.all()) {
          const logo = header.locator('img[src="/brand/makan-logo-v2.webp"]');
          await expect(logo).toHaveCount(0);
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        ).toBeLessThanOrEqual(1);
      };
      for (const name of ['فوق‌برنامه', 'آموزشگاه', 'دستیار', 'پیام‌ها', 'پروفایل', 'پیام‌ها']) {
        const destination = page
          .locator('[data-app-navigation]:visible')
          .getByRole('link', { name, exact: true });
        const target = await destination.getAttribute('href');
        await destination.click();
        await expect(page).toHaveURL(new URL(target!, page.url()).href);
        await expect(banners.getByRole('heading').first()).toBeVisible();
        await verifyHeaders();
        await expect(back()).toHaveCount(0);
      }
      await expect(banners.getByRole('heading', { name: 'پیام‌ها', exact: true })).toBeVisible();
      await expect(page.locator('[data-sidebar-toggle="messages"]')).toHaveCount(0);
      await expect(page.locator('[data-chat-list]')).toBeVisible();
      await page
        .locator('[data-conversation-folders]')
        .getByRole('button', { name: 'نخوانده', exact: true })
        .click();
      await expect(page).toHaveURL(/filter=Unread/);
      const inbox = page.url();
      await page.getByRole('link', { name: 'پیام جدید', exact: true }).click();
      await expect(back()).toHaveAttribute('href', new URL(inbox).pathname + new URL(inbox).search);
      await verifyHeaders();
      const picker = page.url();
      await page.reload();
      await back().click();
      await expect(page).toHaveURL(inbox);
      await expect(
        page
          .locator('[data-conversation-folders]')
          .getByRole('button', { name: 'نخوانده', exact: true }),
      ).toHaveAttribute('aria-pressed', 'true');
      await page.goForward();
      await expect(page).toHaveURL(picker);
      await back().click();
      await expect(page).toHaveURL(inbox);
      for (const path of [
        '/personal/messages/new',
        `/personal/messages/${ids.chat}`,
        `/personal/messages/${ids.chat}/info`,
        `/personal/messages/${ids.chat}/media`,
        '/personal/profile/edit',
        '/personal/settings/privacy',
        '/personal/education/search',
      ]) {
        await page.goto(path);
        if (path.endsWith(ids.chat)) await expect(page.locator('[data-chat-header]')).toBeVisible();
        else await expect(banners.getByRole('heading').first()).toBeVisible();
        await verifyHeaders();
        await expect(back()).toHaveCount(1);
      }
      await mkdir('test-results/header-navigation/screenshots', { recursive: true });
      for (const [label, path] of [
        ['messages', '/personal/messages'],
        ['assistant', '/personal/assistant'],
        ['extracurricular', '/personal/extracurricular'],
        ['conversation', `/personal/messages/${ids.chat}`],
      ]) {
        await page.goto(path);
        if (label === 'conversation')
          await expect(page.locator('[data-chat-header]')).toBeVisible();
        else await expect(banners.getByRole('heading').first()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: `test-results/header-navigation/screenshots/${width}-${theme}-${label}.png`,
        });
      }
      expect(errors).toEqual([]);
    });

test('V4 class row opens the class and lesson direct entry has one contextual back arrow in the header', async ({
  page,
  context,
}) => {
  await login(context, 'Teacher');
  await mkdir(reviewPath('output/review/header-back'), { recursive: true });
  for (const [width, height] of [
    [390, 844],
    [834, 1194],
    [1440, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/personal/education/classes');
    const enter = page.getByRole('link', {
      name: 'ورود به کلاس کلاس آزمایشی ریاضی با نام بلند برای بررسی واکنش‌گرایی',
      exact: true,
    });
    await expect(enter).toBeVisible();
    await expect(enter).toHaveClass(/v5-row/);
    await expect(enter).toHaveAttribute('href', `/personal/education/classes/${ids.class}`);
    expect((await enter.boundingBox())!.height).toBeGreaterThanOrEqual(70);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: reviewPath(`output/review/header-back/classes-${width}.png`) });
    await page.goto(`/personal/education/lessons/${ids.lesson}`);
    await expect(
      page.getByRole('heading', { name: 'درس منتشرشدهٔ آزمایشی', exact: true }),
    ).toBeVisible();
    await expect(page.getByText('بازگشت به محتوای کلاس', { exact: true })).toHaveCount(0);
    const back = page.getByRole('banner').locator(':is(a,button)[aria-label="بازگشت"]:visible');
    if (width < 1200) {
      await expect(back.locator('svg')).toBeVisible();
      expect((await back.innerText()).trim()).toBe('');
    }
    await page.screenshot({ path: reviewPath(`output/review/header-back/lesson-${width}.png`) });
    await back.click();
    await expect(page).toHaveURL(new RegExp(`/classes/${ids.class}\\?tab=lessons$`));
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true }),
    ).toHaveAttribute('href', '/personal/education/classes');
    await page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true }).click();
    await expect(page).toHaveURL(/\/personal\/education\/classes$/);
  }
});
test('the header arrow respects unsaved edits and each settings page keeps its own parent destination', async ({
  page,
  context,
}) => {
  await login(context, 'Student');
  await page.goto('/personal/profile/edit');
  const name = page.getByLabel('نام نمایشی', { exact: true });
  await name.fill('پیش‌نویس حفظ‌شده');
  const back = page
    .getByRole('banner')
    .getByRole('link', { name: 'بازگشت به پروفایل', exact: true });
  await expect(back).toHaveAttribute('href', '/personal/profile');
  await back.click();
  await page.getByRole('dialog').getByRole('button', { name: 'ادامه ویرایش', exact: true }).click();
  await expect(page).toHaveURL(/\/profile\/edit$/);
  await expect(name).toHaveValue('پیش‌نویس حفظ‌شده');
  await back.click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'خروج بدون ذخیره', exact: true })
    .click();
  await expect(page).toHaveURL(/\/personal\/profile$/);
  await page.goto('/personal/settings/privacy');
  await expect(page.getByRole('main').getByText('بازگشت به تنظیمات', { exact: true })).toHaveCount(
    0,
  );
  await page.getByRole('banner').locator(':is(a,button)[aria-label="بازگشت"]:visible').click();
  await expect(page).toHaveURL(/\/personal\/settings$/);
  await page.goto('/personal/settings/notifications/Messages');
  await expect(page.getByLabel('اعلان دستگاه', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true }),
  ).toHaveAttribute('href', /\/settings\/notifications/);
});
