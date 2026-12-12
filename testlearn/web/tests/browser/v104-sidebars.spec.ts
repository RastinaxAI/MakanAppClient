import type { Page, APIRequestContext } from '@playwright/test';
import { test, expect, fixture, login, ids } from './test';
import {
  v103Ui,
  v104Ui,
  v6Ui,
  navigation_messages,
  liveFigmaMessaging,
} from '../../src/content/fa';

const main = (page: Page) => page.locator('[data-sidebar-toggle="main-header"]');
const assistant = (page: Page) => page.locator('[data-sidebar-toggle="assistant"]');
const messages = (page: Page) => page.locator('[data-sidebar-toggle="messages"]');
const nav = (page: Page) => page.locator('[data-navigation-presentation="sidebar"]');
const question = (page: Page) => page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
const source = (page: Page) =>
  page.getByRole('checkbox', { name: /^منبع شخصی آزمایشی، sample.pdf$/, includeHidden: true });
const panel = (page: Page) => page.locator('[data-assistant-context-pane]');
const sourceId = '00000000-0000-4000-8000-000000001500';

async function width(page: Page, selector: string, expected: number) {
  await expect
    .poll(async () => Math.round((await page.locator(selector).boundingBox())!.width))
    .toBe(expected);
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
async function calls(request: APIRequestContext) {
  return (await (await request.get(fixture + '/__test__/state')).json()).requests as {
    method: string;
    path: string;
  }[];
}

for (const theme of ['light', 'dark']) {
  test(`main preference persists across all five destinations and reload, with keyboard tooltips: ${theme}`, async ({
    page,
    context,
  }) => {
    await login(context, 'Student', true);
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/personal/education');
    await width(page, '#personal-main-navigation', 232);
    await nav(page).evaluate((node) => node.setAttribute('data-preserved-nav', 'true'));
    await expect(main(page)).toHaveAttribute('aria-controls', 'personal-main-navigation');
    expect((await main(page).boundingBox())!.height).toBe(44);
    await main(page).click();
    await width(page, '#personal-main-navigation', 76);
    await expect(main(page)).toHaveAccessibleName(v104Ui.expandMain);
    await expect(nav(page).getByRole('link')).toHaveCount(5);
    const messageLink = nav(page).getByRole('link', { name: navigation_messages, exact: true });
    await messageLink.focus();
    await expect(page.getByRole('tooltip')).toHaveText(navigation_messages);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toHaveCount(0);
    for (const path of [
      '/personal/assistant',
      '/personal/messages',
      '/personal/profile',
      '/personal/extracurricular',
      '/personal/education',
    ]) {
      await nav(page).locator(`a[href="${path}"]`).click();
      await expect(page).toHaveURL(new RegExp(path));
      await expect(nav(page)).toHaveAttribute('data-preserved-nav', 'true');
      await width(page, '#personal-main-navigation', 76);
      await expect(main(page)).toHaveAttribute('aria-expanded', 'false');
      await noOverflow(page);
    }
    await page.reload();
    await width(page, '#personal-main-navigation', 76);
    await main(page).focus();
    await page.keyboard.press('Enter');
    await width(page, '#personal-main-navigation', 232);
  });

  test(`assistant toggles preserve the same response, source DOM, draft and reading position: ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await login(context, 'Student', false);
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/personal/assistant');
    await expect(source(page)).toBeAttached();
    await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId } });
    await page.reload();
    await expect(source(page)).toBeEnabled();
    await request.post(fixture + '/__test__/fault', {
      data: {
        path: '/api/v1/ai/chat/stream',
        method: 'POST',
        status: 200,
        testResponseBody: {
          requestId: 'sidebar-fixture',
          correlationId: 'isolated-v104',
          conversationId: ids.chat,
          answer: {
            text: Array(50)
              .fill('این پاسخ بلند فقط برای آزمون ایزولهٔ حفظ موقعیت خواندن است.')
              .join('\n\n'),
            language: 'fa',
          },
          insights: [],
          risks: [],
          recommendations: [],
          sources: [],
        },
      },
    });
    await question(page).fill('پرسش ایزوله برای حفظ چت');
    await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
    await expect(page.locator('[data-assistant-result]')).toBeVisible();
    await source(page).check();
    await question(page).fill('پیش‌نویس فارسی / mixed 123');
    const body = page.locator('[data-assistant-workspace]');
    await body.evaluate((node) => {
      node.scrollTop = 150;
      node.setAttribute('data-preserved-reader', 'true');
    });
    await panel(page).evaluate((node) => node.setAttribute('data-preserved-panel', 'true'));
    await page
      .locator('[data-assistant-result]')
      .evaluate((node) => node.setAttribute('data-preserved-answer', 'true'));
    const route = page.url(),
      before = await calls(request);
    await source(page).focus();
    // Programmatic activation leaves focus in the pane until the shared control transfers it.
    await assistant(page).evaluate((node) => (node as HTMLButtonElement).click());
    await expect(assistant(page)).toBeFocused();
    await expect(panel(page)).toBeHidden();
    await width(page, '[data-assistant-workspace]', 1148);
    for (const [control, expectedWidth] of [
      [main(page), 1304],
      [assistant(page), 992],
      [main(page), 836],
    ] as const) {
      await control.click();
      await width(page, '[data-assistant-workspace]', expectedWidth);
      await expect(question(page)).toHaveValue('پیش‌نویس فارسی / mixed 123');
      await expect(source(page)).toBeChecked();
      await expect(panel(page)).toHaveAttribute('data-preserved-panel', 'true');
      await expect(page.locator('[data-assistant-result]')).toHaveAttribute(
        'data-preserved-answer',
        'true',
      );
      await expect(body).toHaveAttribute('data-preserved-reader', 'true');
      await expect
        .poll(async () => Math.abs((await body.evaluate((node) => node.scrollTop)) - 150))
        .toBeLessThan(2);
      await expect(page).toHaveURL(route);
      expect((await page.locator('[data-ui="composer"]').boundingBox())!.width).toBeCloseTo(
        (await body.boundingBox())!.width,
        0,
      );
      await noOverflow(page);
    }
    const after = await calls(request);
    expect(
      after.filter((r) => /^\/api\/v1\/sources/.test(r.path) && r.method === 'GET'),
    ).toHaveLength(
      before.filter((r) => /^\/api\/v1\/sources/.test(r.path) && r.method === 'GET').length,
    );
    expect(
      after.filter(
        (r) =>
          r.method === 'POST' &&
          /\/api\/v1\/ai\/(chat(?:\/stream)?|knowledge\/rag\/answer)/.test(r.path),
      ),
    ).toHaveLength(1);
  });

  test(`messenger list stays visible and preserves room, reply, filter, search and draft through main sidebar changes: ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await login(context, 'Student', false);
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/personal/messages/' + ids.chat + '?filter=All');
    const composer = page.getByRole('textbox', { name: 'متن پیام', exact: true });
    await composer.fill('پیش‌نویس ثابت پیام');
    await page
      .locator('[data-message-direction="incoming"]')
      .first()
      .getByRole('button', { name: /گزینه‌های پیام/ })
      .click();
    await page
      .locator('[data-design-scenario="MSG-07"]')
      .getByRole('button', { name: 'پاسخ به پیام', exact: true })
      .click();
    await page
      .locator('[data-conversation-folders]')
      .getByRole('button', { name: 'نخوانده', exact: true })
      .click();
    const search = page
      .locator('[data-chat-list]')
      .getByRole('textbox', { name: liveFigmaMessaging.conversationSearch, exact: true });
    await search.fill('متن جستجوی ارسال‌نشده');
    const room = page.locator('[data-message-room]'),
      list = page.locator('[data-chat-list]');
    await room.evaluate((node) => node.setAttribute('data-preserved-room', 'true'));
    await list.evaluate((node) => node.setAttribute('data-preserved-list', 'true'));
    const history = await page.getByLabel('پیام‌های گفتگو', { exact: true }).textContent();
    const path = page.url();
    await expect(messages(page)).toHaveCount(0);
    await expect(list).toBeVisible();
    await width(page, '[data-message-room]', 792);
    await main(page).click();
    await width(page, '[data-message-room]', 948);
    await expect(list).toBeVisible();
    await main(page).click();
    await width(page, '[data-message-room]', 792);
    await expect(list).toHaveAttribute('data-preserved-list', 'true');
    await expect(room).toHaveAttribute('data-preserved-room', 'true');
    await expect(composer).toHaveValue('پیش‌نویس ثابت پیام');
    await expect(search).toHaveValue('متن جستجوی ارسال‌نشده');
    await expect(page.getByRole('button', { name: 'لغو پاسخ', exact: true })).toBeVisible();
    await expect(page.getByLabel('پیام‌های گفتگو', { exact: true })).toHaveText(history!);
    await expect(page).toHaveURL(path);
    expect(new URL(path).searchParams.get('filter')).toBe('Unread');
    expect(
      (await calls(request)).filter(
        (r) => r.method === 'POST' && r.path === `/api/v1/conversations/${ids.chat}/messages`,
      ),
    ).toHaveLength(0);
    await noOverflow(page);
  });
}

test('all desktop preferences stay independent of tablet/mobile layout and preserve selections across resizing', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/personal/assistant');
  await expect(source(page)).toBeAttached();
  await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId } });
  await page.reload();
  await source(page).check();
  await question(page).fill('پیش‌نویس بدون تغییر در همهٔ عرض‌ها');
  await assistant(page).click();
  await main(page).click();
  for (const [w, h] of [
    [320, 620],
    [390, 844],
    [768, 1024],
    [834, 1112],
    [1024, 768],
    [1199, 900],
    [1200, 900],
    [1440, 900],
    [1920, 900],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await expect(question(page)).toHaveValue('پیش‌نویس بدون تغییر در همهٔ عرض‌ها');
    await width(page, '[data-assistant-workspace-root]', w - (w >= 600 ? 136 : 24));
    if (w >= 1100) {
      await expect(assistant(page)).toHaveAttribute('aria-expanded', 'false');
      await expect(panel(page)).toBeHidden();
      await expect(main(page)).toBeVisible();
    } else {
      await expect(main(page)).toBeHidden();
      await expect(assistant(page)).toBeHidden();
      if (w >= 820) {
        await width(page, '[data-assistant-context-pane]', 252);
        await expect(source(page)).toBeChecked();
      } else {
        await page.getByRole('button', { name: v103Ui.openContext, exact: true }).click();
        await expect(source(page)).toBeChecked();
        await page.keyboard.press('Escape');
      }
    }
    await expect(page.getByRole('button', { name: 'ارسال سؤال', exact: true })).toBeInViewport();
    await noOverflow(page);
  }
  await page.goto('/personal/messages/' + ids.chat);
  await expect(messages(page)).toHaveCount(0);
  const composer = page.getByRole('textbox', { name: 'متن پیام', exact: true });
  await composer.fill('پیش‌نویس پیام در تغییر اندازه');
  for (const w of [834, 390, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    await expect(composer).toHaveValue('پیش‌نویس پیام در تغییر اندازه');
    if (w < 820) await expect(page.locator('[data-chat-list]')).toBeHidden();
    else await expect(page.locator('[data-chat-list]')).toBeVisible();
    await noOverflow(page);
  }
  await page.goto('/personal/messages?list=1');
  await expect(messages(page)).toHaveCount(0);
  await expect(page.locator('[data-no-conversation-selected]')).toBeVisible();
  await expect(page.locator('[data-chat-list]')).toBeVisible();
  expect(
    (await calls(request)).filter(
      (r) =>
        r.method === 'POST' &&
        /\/api\/v1\/ai\/(chat(?:\/stream)?|knowledge\/rag\/answer)/.test(r.path),
    ),
  ).toHaveLength(0);
});

test('legacy account preferences migrate only to their desktop namespace and tablet cannot change them', async ({
  page,
  context,
}) => {
  const student = await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/personal/profile');
  const legacy = 'makan:layout:sidebars:' + student.user.id;
  await page.evaluate((key) => {
    localStorage.removeItem(key + ':desktop');
    localStorage.setItem(
      key,
      JSON.stringify({ mainExpanded: false, assistantContextExpanded: false }),
    );
  }, legacy);
  await page.reload();
  await width(page, '#personal-main-navigation', 76);
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key + ':desktop'), legacy))
    .toBe(JSON.stringify({ mainExpanded: false, assistantContextExpanded: false }));
  await page.setViewportSize({ width: 834, height: 1112 });
  await expect(main(page)).toBeHidden();
  await expect(page.locator('[data-sidebar-toggle="main-header"]')).toBeHidden();
  // Programmatic activation is also constrained by the tablet layout policy.
  await main(page).evaluate((node) => (node as HTMLButtonElement).click());
  await page.setViewportSize({ width: 1440, height: 900 });
  await width(page, '#personal-main-navigation', 76);
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key + ':desktop')!).mainExpanded,
      legacy,
    ),
  ).toBe(false);
  await main(page).click();
  await width(page, '#personal-main-navigation', 232);
  // The retired208px footer action is gone; AppNavigation's surviving upper icon is44px.
  expect((await main(page).boundingBox())!.width).toBe(44);
  expect((await main(page).boundingBox())!.height).toBe(44);
});

test('account preferences are isolated and corrupt or unavailable local storage never blocks toggles', async ({
  page,
  context,
}) => {
  const student = await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/personal/assistant');
  await main(page).click();
  await assistant(page).click();
  await width(page, '#personal-main-navigation', 76);
  await login(context, 'Teacher', false);
  await page.reload();
  await width(page, '#personal-main-navigation', 232);
  await expect(assistant(page)).toHaveAttribute('aria-expanded', 'true');
  await login(context, 'Student', false);
  await page.reload();
  await width(page, '#personal-main-navigation', 76);
  await expect(assistant(page)).toHaveAttribute('aria-expanded', 'false');
  await page.evaluate(
    (id) => localStorage.setItem('makan:layout:sidebars:' + id + ':desktop', '{invalid'),
    student.user.id,
  );
  await page.reload();
  await width(page, '#personal-main-navigation', 232);
  await page.addInitScript(() => {
    const read = Storage.prototype.getItem,
      write = Storage.prototype.setItem;
    Storage.prototype.getItem = function (key) {
      if (key.startsWith('makan:layout:sidebars:'))
        throw new DOMException('Denied', 'SecurityError');
      return read.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('makan:layout:sidebars:'))
        throw new DOMException('Denied', 'SecurityError');
      return write.call(this, key, value);
    };
  });
  await page.reload();
  await main(page).click();
  await width(page, '#personal-main-navigation', 76);
  await assistant(page).click();
  await expect(panel(page)).toBeHidden();
});

test('desktop width transitions honor reduced motion and the room consumes released space at 1920', async ({
  page,
  context,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/personal/messages/' + ids.chat);
  for (const selector of ['#personal-main-navigation', '[data-chat-list]'])
    expect(
      await page.locator(selector).evaluate((el) => getComputedStyle(el).transitionDuration),
    ).toBe('0s');
  await expect(messages(page)).toHaveCount(0);
  await main(page).click();
  await width(page, '[data-message-room]', 1428);
  await expect(page.getByRole('textbox', { name: 'متن پیام', exact: true })).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(
    await page
      .locator('#personal-main-navigation')
      .evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe('0.24s');
  await main(page).click();
  await width(page, '[data-message-room]', 1272);
  await noOverflow(page);
  await page.setViewportSize({ width: 1440, height: 320 });
  await page
    .locator('#personal-main-navigation')
    .getByRole('link', { name: v6Ui.personalIdentity, exact: true })
    .focus();
  const toggle = (await main(page).boundingBox())!;
  expect(toggle.y).toBeGreaterThanOrEqual(0);
  expect(toggle.y + toggle.height).toBeLessThanOrEqual(320);
  await main(page).click();
  await width(page, '#personal-main-navigation', 76);
});
