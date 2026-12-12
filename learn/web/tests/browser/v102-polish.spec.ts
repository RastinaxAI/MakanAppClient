import { test, expect, fixture, login, ids } from './test';
import { openAssistantContext, closeAssistantContext } from './assistant-controls';
import { v103Ui, v102Ui as t, adaptiveUi } from '../../src/content/fa';

const question = (page: import('@playwright/test').Page) =>
  page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
const send = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: 'ارسال سؤال', exact: true });
async function unmetered(request: import('@playwright/test').APIRequestContext) {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
}
const empty = { items: [], hasMore: false, nextCursor: null };

test('unselected messenger has one caption and no room header, composer or selected row', async ({
  page,
  context,
}) => {
  await login(context, 'Student', false);
  for (const width of [390, 834, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/personal/messages?list=1');
    await expect(page.locator('[data-chat-list] [data-inbox-row]').first()).toBeVisible();
    await expect(page.locator('[data-message-room]')).toHaveCount(0);
    await expect(page.locator('[data-ui="composer"]')).toHaveCount(0);
    const panel = page.locator('[data-no-conversation-selected]');
    if (width < 768) await expect(panel).toBeHidden();
    else {
      await expect(panel).toBeVisible();
      await expect(panel).toHaveText('برای شروع، یک گفتگو را انتخاب کن.');
      await expect(panel.getByRole('button')).toHaveCount(0);
      await expect(panel.locator('header')).toHaveCount(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('an empty folder keeps the open room and draft, and a failed refresh is not an empty state', async ({
  page,
  context,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/personal/messages/${ids.chat}?filter=All`);
  const draft = page.locator('[data-ui="composer"] textarea');
  await draft.fill('پیش‌نویس همین گفتگوی باز');
  await page.route('**/conversations/account?**', async (route) => {
    if (new URL(route.request().url()).searchParams.get('Filter') === 'Unread')
      await route.fulfill({ json: empty });
    else await route.continue();
  });
  await page
    .locator('[data-conversation-folders]')
    .getByRole('button', { name: 'نخوانده', exact: true })
    .click();
  const state = page.locator('[data-inbox-empty]');
  await expect(state).toBeVisible();
  await expect(state.locator('h2,p,button,a')).toHaveCount(0);
  await expect(state).toHaveAccessibleName(t.emptyFolder);
  await expect(page.locator('[data-message-room]')).toBeVisible();
  await expect(page).toHaveURL(new RegExp(ids.chat));
  await expect(draft).toHaveValue('پیش‌نویس همین گفتگوی باز');
  await expect(page.locator('[data-chat-list] a[aria-label="پیام جدید"]')).toBeVisible();
  await page.unroute('**/conversations/account?**');
  await page.route('**/conversations/account?**', (route) =>
    route.fulfill({ status: 503, json: { code: 'FIXTURE_INJECTED_FAILURE' } }),
  );
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.locator('[data-chat-list] [role="alert"]')).toBeVisible({ timeout: 15000 });
  await expect(state).toHaveCount(0);
  await expect(draft).toHaveValue('پیش‌نویس همین گفتگوی باز');
});

test('a custom folder uses the same icon-only state and never uses it for a failed read', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/rich-messaging', { data: {} });
  await login(context, 'Student', false);
  await page.goto('/personal/messages/folders?folder=00000000-0000-4000-8000-000000001900');
  await expect(page.locator('[data-empty-folder]')).toBeVisible();
  const glyph = page.locator('[data-empty-folder] [data-icon-name="empty-folder"]');
  await expect(glyph).toHaveCount(1);
  await expect(glyph).toBeVisible();
  const paint = await glyph.evaluate((element) => {
    const image = [...element.querySelectorAll('img')].find((img) => {
      const rect = img.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && getComputedStyle(img).visibility !== 'hidden';
    });
    const pseudo = getComputedStyle(element, '::after');
    const rect = element.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      asset: image?.currentSrc || pseudo.maskImage,
      painted: image
        ? image.complete && image.naturalWidth > 0
        : pseudo.content !== 'none' &&
          pseudo.maskImage !== 'none' &&
          !['transparent', 'rgba(0, 0, 0, 0)'].includes(pseudo.backgroundColor),
    };
  });
  expect(paint.width).toBe(52);
  expect(paint.height).toBe(52);
  expect(paint.painted).toBe(true);
  expect(paint.asset).toContain('/icons/figma-live/empty-folder-');
  await expect(page.locator('[data-empty-folder]')).toHaveAccessibleName('این پوشه خالی است');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/api/v1/conversations', method: 'GET', repeat: true, status: 503 },
  });
  await page.reload();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(page.locator('[data-empty-folder]')).toHaveCount(0);
});

for (const theme of ['light', 'dark'])
  test(`primary navigation is the same DOM and width across modules in ${theme}`, async ({
    page,
    context,
  }) => {
    await login(context, 'Student', true);
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    for (const width of [834, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/personal/messages?list=1');
      const nav = page.locator('[data-navigation-presentation="sidebar"]');
      await nav.evaluate((el) => el.setAttribute('data-v102-persistent', 'true'));
      for (const [name, path] of [
        ['دستیار', '/personal/assistant'],
        ['آموزشگاه', '/personal/education'],
        ['پیام‌ها', '/personal/messages'],
      ] as const) {
        await nav.getByRole('link', { name, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(path));
        await expect(nav).toHaveAttribute('data-v102-persistent', 'true');
        await expect(nav.getByRole('link')).toHaveCount(5);
        expect(await nav.evaluate((el) => el.closest('aside')!.getBoundingClientRect().width)).toBe(
          width >= 1100 ? 232 : 76,
        );
      }
    }
  });

test('a no-file question sends once and context/prompt pickers preserve the current draft and answer', async ({
  page,
  context,
  request,
}) => {
  await unmetered(request);
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  await expect(send(page)).toBeDisabled();
  await expect(page.locator('[data-assistant-start]')).toHaveCount(0);
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const stream = '**/api/client/backend/api/v1/ai/chat/stream';
  await page.route(stream, async (route) => {
    const response = await route.fetch();
    await held;
    await route.fulfill({ response });
  });
  try {
    await question(page).fill('پرسش بدون فایل');
    await send(page).click();
    await openAssistantContext(page);
    await expect(page.locator('[data-assistant-history-list]')).toBeVisible();
    const close = page.getByRole('button', { name: v103Ui.closeContext, exact: true });
    await close.focus();
    release();
    await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
    await expect(close).toBeFocused();
  } finally {
    release();
    await page.unroute(stream);
  }
  await closeAssistantContext(page);
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  await question(page).fill('پیش‌نویس سؤال بعدی');
  await openAssistantContext(page);
  await expect(page.locator('[data-assistant-history-list]')).toContainText(
    adaptiveUi.historyDevice,
  );
  await expect(page.getByRole('textbox', { name: t.historySearch, exact: true })).toBeEnabled();
  await closeAssistantContext(page);
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  await expect(question(page)).toHaveValue('پیش‌نویس سؤال بعدی');
  await expect(page.getByRole('tablist')).toHaveCount(0);
  await page.getByRole('button', { name: v103Ui.prompts, exact: true }).click();
  await expect(page.locator('[data-assistant-prompts] button')).toHaveCount(6);
  await page.getByRole('button', { name: v103Ui.backToChat, exact: true }).click();
  await expect(question(page)).toHaveValue('پیش‌نویس سؤال بعدی');
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  await page.setViewportSize({ width: 1440, height: 900 });
  const edge = await page.locator('[data-assistant-workspace]').evaluate((body) => {
    const turn = body.querySelector('[data-assistant-turn]')!;
    const question = turn.querySelector('.bubble.mine')!;
    return {
      question: question.getBoundingClientRect().right,
      workspace: turn.getBoundingClientRect().right,
    };
  });
  expect(Math.abs(edge.question - edge.workspace)).toBeLessThan(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(question(page)).toHaveValue('پیش‌نویس سؤال بعدی');
  await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(2);
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(2);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  const calls = state.requests.filter(
    (r: { path: string; method: string }) =>
      r.path === '/api/v1/ai/chat/stream' && r.method === 'POST',
  );
  expect(calls).toHaveLength(2);
  expect(calls[0].body.conversationId).toBeNull();
  expect(calls[0].body).not.toHaveProperty('files');
  expect(calls[1].body.conversationId).toMatch(/^[\da-f-]{36}$/);
  expect(
    state.requests.filter((r: { path: string }) =>
      /\/ai\/(conversations|rooms)|\/messages$/.test(r.path),
    ),
  ).toHaveLength(1);
});

test('long answers keep both real turns and code scrolls without moving a reader away from earlier text', async ({
  page,
  context,
  request,
}) => {
  await unmetered(request);
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 320, height: 420 });
  await page.goto('/personal/assistant?view=chat');
  const text =
    'پاراگراف بلند پاسخ معتبر برای بررسی پیمایش.\n\n'.repeat(35) +
    '\n```js\nconst expression = "' +
    'value'.repeat(80) +
    '";\n```\nآخرین بخش پاسخ';
  await request.post(fixture + '/__test__/fault', {
    data: {
      path: '/api/v1/ai/chat/stream',
      method: 'POST',
      status: 200,
      testResponseBody: {
        requestId: 'v102-long',
        correlationId: null,
        conversationId: ids.chat,
        answer: { text, language: 'fa' },
        insights: [],
        risks: [],
        recommendations: [],
        sources: [],
      },
    },
  });
  await question(page).fill('پاسخ چندبندی');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toContainText('آخرین بخش پاسخ');
  const body = page.locator('[data-assistant-workspace]');
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(0);
  await body.evaluate((el) => {
    el.scrollTop = 0;
    el.dispatchEvent(new Event('scroll'));
  });
  await question(page).fill('پرسش دوم');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(2);
  expect(await body.evaluate((el) => el.scrollTop)).toBeLessThan(20);
  const code = page.locator('[data-assistant-result] pre');
  await expect(code).toHaveAttribute('dir', 'ltr');
  expect(await code.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(send(page)).toBeInViewport();
});

test('a failed later stream keeps the previously acknowledged canonical turn visible', async ({
  page,
  context,
  request,
}) => {
  await unmetered(request);
  await login(context, 'Student', false);
  await page.goto('/personal/assistant?view=chat');
  const valid = {
    requestId: 'no-room-response',
    correlationId: null,
    conversationId: ids.chat,
    answer: { text: 'نام مثال آرش است.', language: 'fa' },
    insights: [],
    risks: [],
    recommendations: [],
    sources: [],
  };
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/api/v1/ai/chat/stream', method: 'POST', status: 200, testResponseBody: valid },
  });
  await question(page).fill('نام دوست مثال آرش است');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toContainText(valid.answer.text);
  await request.post(fixture + '/__test__/fault', {
    data: {
      path: '/api/v1/ai/chat/stream',
      method: 'POST',
      status: 200,
      testResponseBody: { ...valid, answer: { text: '', language: 'fa' } },
    },
  });
  await question(page).fill('نام مثال قبلی چه بود؟');
  await send(page).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  await expect(page.locator('[data-assistant-result]')).toContainText(valid.answer.text);
  await expect(question(page)).toHaveValue('نام مثال قبلی چه بود؟');
  const calls = (await (await request.get(fixture + '/__test__/state')).json()).requests.filter(
    (r: { path: string; method: string }) =>
      r.path === '/api/v1/ai/chat/stream' && r.method === 'POST',
  );
  expect(calls).toHaveLength(2);
  expect(calls[1].body.conversationId).toBe(ids.chat);
});

test('a 200 stream with an empty answer is never accepted or resent after start', async ({
  page,
  context,
  request,
}) => {
  await unmetered(request);
  await login(context, 'Student', false);
  await page.goto('/personal/assistant?view=chat');
  await request.post(fixture + '/__test__/fault', {
    data: {
      path: '/api/v1/ai/chat/stream',
      method: 'POST',
      status: 200,
      testResponseBody: {
        requestId: 'empty',
        correlationId: null,
        conversationId: ids.chat,
        answer: { text: '  ', language: 'fa' },
        insights: [],
        risks: [],
        recommendations: [],
        sources: [],
      },
    },
  });
  await question(page).fill('سؤال حفظ‌شده پس از پاسخ خالی');
  await send(page).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'تلاش دوبارهٔ همین درخواست', exact: true }),
  ).toBeDisabled();
  await expect(question(page)).toHaveValue('سؤال حفظ‌شده پس از پاسخ خالی');
  const state = await (await request.get(fixture + '/__test__/state')).json();
  const calls = state.requests.filter(
    (r: { path: string; method: string }) =>
      r.path === '/api/v1/ai/chat/stream' && r.method === 'POST',
  );
  expect(calls).toHaveLength(1);
});
