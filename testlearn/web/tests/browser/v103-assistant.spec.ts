import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect, fixture, login, ids, origin, settleLayout } from './test';
import { assistantPreparedPrompts, v103Ui as t, aiIntegration } from '../../src/content/fa';
import { openAssistantContext, closeAssistantContext } from './assistant-controls';

const sourceId = '00000000-0000-4000-8000-000000001500';
const question = (page: Page) => page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
const send = (page: Page) => page.getByRole('button', { name: 'ارسال سؤال', exact: true });
const source = (page: Page) =>
  page.getByRole('checkbox', { name: /^منبع شخصی آزمایشی، sample.pdf$/ });
async function writes(request: APIRequestContext) {
  const state = await (await request.get(fixture + '/__test__/state')).json();
  return state.requests.filter(
    (r: { method: string; path: string }) =>
      r.method === 'POST' &&
      /^\/api\/v1\/ai\/(chat(?:\/stream)?|knowledge\/rag\/answer)$/.test(r.path),
  );
}
async function readySource(page: Page, request: APIRequestContext) {
  await expect(page.locator('[data-assistant-source-list]')).toBeAttached();
  await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId } });
  await page.reload();
  await openAssistantContext(page);
  await expect(source(page)).toBeEnabled();
}
test.beforeEach(async ({ request }) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
});

test('a processing source follows server readiness while the assistant draft stays editable', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  expect(
    (await request.post(fixture + '/__test__/source-processing', { data: { sourceId } })).ok(),
  ).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  const draft = question(page);
  await draft.fill('پرسش ذخیره‌شده برای بعد');
  await openAssistantContext(page);
  await page.locator('[data-source-processing]:visible').first().click();
  const status = page.locator('[data-design-scenario="AST-10"]');
  await expect(status).toContainText('در حال آماده‌سازی منبع');
  await settleLayout(status);
  const card = (await status.getByRole('status').boundingBox())!;
  const back = status.getByRole('button', { name: 'بازگشت به گفتگو', exact: true });
  const action = (await back.boundingBox())!;
  expect(Math.abs(card.y - 236)).toBeLessThan(2);
  expect(card.height).toBe(225);
  expect(action.y - card.y - card.height).toBeCloseTo(27, 0);
  expect(
    (await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId } })).ok(),
  ).toBe(true);
  await expect(status.getByRole('heading', { name: t.sourceReady, exact: true })).toBeVisible();
  await back.click();
  await expect(draft).toHaveValue('پرسش ذخیره‌شده برای بعد');
  expect(await writes(request)).toHaveLength(0);
});

for (const theme of ['light', 'dark'])
  test(`V10.3 workspace uses actual available width and keeps the draft in ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    await login(context, 'Student', false);
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.goto('/personal/assistant');
    await question(page).fill('پیش‌نویس mixed Persian / Latin 123');
    for (const width of [320, 360, 390, 600, 768, 834, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 834 ? 1112 : 900 });
      const root = page.locator('[data-assistant-workspace-root]');
      const available = width - (width >= 1100 ? 292 : width >= 600 ? 136 : 24);
      await settleLayout(root);
      await expect.poll(async () => Math.round((await root.boundingBox())!.width)).toBe(available);
      // WebPageHeader760:972 is88px from768; the mobile toolbar retains60px.
      expect((await page.getByRole('banner').boundingBox())!.height).toBe(width >= 768 ? 88 : 60);
      if (width >= 820) {
        await expect(root).toHaveAttribute('data-inline-context', 'true');
        expect((await page.locator('[data-assistant-context-panel]').boundingBox())!.width).toBe(
          width >= 1100 ? 296 : 252,
        );
      } else {
        await expect(root).not.toHaveAttribute('data-inline-context');
        await openAssistantContext(page);
        const drawer = page.getByRole('dialog', { name: t.context, exact: true });
        expect((await drawer.boundingBox())!.width).toBe(Math.min(380, width - 24));
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: t.openContext, exact: true })).toBeFocused();
      }
      await expect(question(page)).toHaveValue('پیش‌نویس mixed Persian / Latin 123');
      await expect(send(page)).toBeInViewport();
      if (width < 600)
        await expect(page.locator('[data-navigation-presentation="dock"]')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    expect(await writes(request)).toHaveLength(0);
  });

test('all six prompts edit the draft only; cancellation, sources and accepted turns survive the picker', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.goto('/personal/assistant');
  await readySource(page, request);
  await source(page).check();
  await question(page).fill('پرسش مستند');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  await question(page).fill('پیش‌نویس با ارزش');
  for (const prompt of assistantPreparedPrompts) {
    await page.getByRole('button', { name: t.prompts, exact: true }).click();
    await page
      .locator('[data-assistant-prompts]')
      .getByRole('button', { name: new RegExp(prompt.title) })
      .click();
    const confirm = page.getByRole('dialog', { name: t.replaceDraft, exact: true });
    await confirm.getByRole('button', { name: 'انصراف', exact: true }).click();
    await expect(question(page)).toHaveValue('پیش‌نویس با ارزش');
    await page
      .locator('[data-assistant-prompts]')
      .getByRole('button', { name: new RegExp(prompt.title) })
      .click();
    await confirm.getByRole('button', { name: t.replaceDraft, exact: true }).click();
    await expect(question(page)).toHaveValue(prompt.text);
    await expect(question(page)).toBeFocused();
    await expect(source(page)).toBeChecked();
    await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
    await question(page).fill('پیش‌نویس با ارزش');
  }
  expect(await writes(request)).toHaveLength(1);
});

test('unchecking the last source sends an explicit empty selection without changing previous citations', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.goto('/personal/assistant');
  await readySource(page, request);
  await source(page).check();
  await question(page).fill('سؤال از منبع انتخاب‌شده');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toContainText('پاسخ مستند آزمایشی');
  const first = page.locator('[data-assistant-result]').first();
  const citation = first.getByRole('button', { name: /^منبع شخصی آزمایشی نسخه/ });
  await expect(citation).toBeVisible();
  await page
    .getByRole('button', { name: 'برداشتن منبع از پیام منبع شخصی آزمایشی', exact: true })
    .click();
  await expect(source(page)).not.toBeChecked();
  await question(page).fill('سؤال عمومی بدون منبع');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(2);
  await expect(citation).toBeVisible();
  const calls = await writes(request);
  expect(calls.map((r: { path: string }) => r.path)).toEqual([
    '/api/v1/ai/chat',
    '/api/v1/ai/chat/stream',
  ]);
  expect(calls[0].body.selectedSources).toEqual([{ sourceId, version: 1 }]);
  expect(calls[1].body.selectedSourceIds).toEqual([]);
  expect(calls[1].body.conversationId).toMatch(/^[\da-f-]{36}$/);
});

test('multiple authorized scopes remain selected when the visible catalog page changes and pin exact versions', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', true);
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.goto('/personal/assistant');
  await readySource(page, request);
  await request.post(fixture + '/__test__/source-ai-ready', {
    data: { sourceId: '00000000-0000-4000-8000-000000001501' },
  });
  await source(page).check();
  await page.getByRole('button', { name: t.browseSources, exact: true }).click();
  const catalog = page.locator('[data-assistant-sources-page]');
  await expect(page).toHaveURL(/view=sources/);
  await catalog.locator('input[type=radio][value=Class]').check();
  await catalog.getByRole('combobox').selectOption(ids.class);
  await catalog
    .getByRole('checkbox', { name: 'انتخاب منبع واقعی منبع آموزشی Class', exact: true })
    .check();
  await page.goBack();
  await openAssistantContext(page);
  await expect(source(page)).toBeChecked();
  await expect(
    page.getByRole('checkbox', { name: /^منبع آموزشی Class، sample.pdf$/ }),
  ).toBeChecked();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await question(page).fill('پرسش از دو منبع مجاز');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  const calls = await writes(request);
  expect(calls).toHaveLength(1);
  expect(calls[0].body.selectedSources).toEqual([
    { sourceId, version: 1 },
    { sourceId: '00000000-0000-4000-8000-000000001501', version: 1 },
  ]);
});

test('a revoked selected source is removed before sending and never falls back to a public AI write', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 834, height: 1112 });
  await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId } });
  await page.goto('/personal/assistant');
  await openAssistantContext(page);
  const choice = page
    .locator('[data-assistant-sources-page]')
    .getByRole('checkbox', { name: /منبع شخصی آزمایشی/ })
    .first();
  await choice.check();
  await closeAssistantContext(page);
  await question(page).fill('پرسش محفوظ پس از لغو دسترسی');
  await page.route('**/api/client/backend/api/v1/sources/' + sourceId, (route) =>
    route.fulfill({ status: 403, json: { code: 'SOURCE_ACCESS_DENIED' } }),
  );
  await send(page).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(page.getByText(t.sourceRemoved, { exact: true })).toBeVisible();
  await expect(question(page)).toHaveValue('پرسش محفوظ پس از لغو دسترسی');
  await openAssistantContext(page);
  await expect(choice).not.toBeChecked();
  expect(await writes(request)).toHaveLength(0);
});

test('retry keeps the frozen question and operation while preserving a newly typed next draft', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.goto('/personal/assistant');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/api/v1/ai/chat/stream', method: 'POST', status: 503 },
  });
  await question(page).fill('پرسش نخست ناتمام');
  await send(page).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await question(page).fill('پرسش بعدی هنوز ارسال نشده');
  await page.getByRole('button', { name: aiIntegration.retry, exact: true }).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  await expect(page.locator('[data-assistant-turn] .message')).toHaveText('پرسش نخست ناتمام');
  await expect(question(page)).toHaveValue('پرسش بعدی هنوز ارسال نشده');
  const calls = await writes(request);
  expect(calls).toHaveLength(2);
  expect(calls[1].body).toEqual(calls[0].body);
});

test('a pending response cannot cross a new-entry boundary; a confirmed fresh chat has no inherited room or sources', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/api/v1/ai/chat/stream', method: 'POST', delay: 900 },
  });
  await question(page).fill('درخواست در حال پاسخ');
  await send(page).click();
  await page
    .locator('[data-navigation-presentation="dock"]')
    .getByRole('link', { name: 'دستیار', exact: true })
    .click();
  await expect(page.getByText(t.requestBusy, { exact: true })).toBeVisible();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  expect(new URL(page.url()).searchParams.get('conversationId')).toMatch(/^[\da-f-]{36}$/);
  await question(page).fill('پیش‌نویس گفتگوی قبلی');
  await page
    .locator('[data-navigation-presentation="dock"]')
    .getByRole('link', { name: 'دستیار', exact: true })
    .click();
  const confirm = page.getByRole('region', { name: t.newConfirm, exact: true });
  await confirm.getByRole('button', { name: t.newConversation, exact: true }).click();
  await expect(page).toHaveURL(origin + '/personal/assistant');
  await expect(question(page)).toHaveValue('');
  await expect(page.locator('[data-assistant-result]')).toHaveCount(0);
  await expect(question(page)).toBeFocused();
  await question(page).fill('اولین پرسش فضای تازه');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  const calls = await writes(request);
  expect(calls).toHaveLength(2);
  expect(calls[1].body.conversationId).toBeNull();
  expect(calls[1].body.selectedSourceIds).toEqual([]);
});

test('text source uses the existing upload/create contract, does not auto-select, and dialogs close after success', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  await question(page).fill('پرسش مستقل از منبع تازه');
  await openAssistantContext(page);
  await page
    .locator('[data-assistant-context-panel]:visible')
    .getByRole('button', { name: t.addSource, exact: true })
    .click();
  const dialog = page.getByRole('dialog', { name: t.addSource, exact: true });
  await expect(dialog).toBeVisible();
  const bounds = (await dialog.boundingBox())!;
  expect(Math.abs(bounds.width - 358)).toBeLessThan(1);
  expect(Math.abs(bounds.height - 316)).toBeLessThan(1);
  await dialog.getByRole('button', { name: new RegExp(t.textHint) }).click();
  await dialog.getByLabel('عنوان منبع', { exact: true }).fill('یادداشت آزمون ایزوله');
  await dialog
    .getByLabel(t.textContent, { exact: true })
    .fill('متن فارسی متعلق به نویسنده در محیط آزمون.');
  await dialog.getByLabel('دلیل ثبت', { exact: true }).fill('آزمون مجاز محلی');
  await dialog.getByRole('button', { name: 'ثبت منبع', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText(t.addedSource, { exact: true })).toBeVisible();
  await openAssistantContext(page);
  const added = page.getByRole('checkbox', { name: /^یادداشت آزمون ایزوله، source-note.txt$/ });
  await expect(added).not.toBeChecked();
  await expect(added).toBeDisabled();
  await closeAssistantContext(page);
  await expect(question(page)).toHaveValue('پرسش مستقل از منبع تازه');
  await page
    .locator('[data-ui="composer"]')
    .getByRole('button', { name: t.addSource, exact: true })
    .click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  const creates = state.requests.filter(
    (r: { path: string; method: string }) => r.path === '/api/v1/sources' && r.method === 'POST',
  );
  expect(creates).toHaveLength(1);
  expect(creates[0].body).toMatchObject({
    scope: 'Personal',
    classId: null,
    title: 'یادداشت آزمون ایزوله',
  });
  expect(creates[0].body).not.toHaveProperty('inlineText');
  expect(await writes(request)).toHaveLength(0);
});

for (const width of [320, 390]) {
  for (const ready of [false, true]) {
    test(`mobile file attachment keeps the draft and uses source readiness at ${width}px (ready=${ready})`, async ({
      page,
      context,
      request,
    }) => {
      await login(context, 'Student', false);
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: width === 320 ? 'light' : 'dark' });
      await page.goto('/personal/assistant');
      let createdId: string | undefined;
      await page.route('**/api/client/backend/api/v1/sources', async (route) => {
        if (route.request().method() !== 'POST') return route.continue();
        const response = await route.fetch();
        const created = await response.json();
        createdId = created.sourceId;
        const prepared = await request.post(
          fixture + (ready ? '/__test__/source-ai-ready' : '/__test__/source-processing'),
          { data: { sourceId: createdId } },
        );
        expect(prepared.ok()).toBe(true);
        await route.fulfill({
          response,
          json: {
            ...created,
            aiReady: ready,
            processingStatus: ready ? 'Ready' : 'Processing',
            aiUnavailableReason: ready ? null : created.aiUnavailableReason,
          },
        });
      });
      const draft = 'تمرین این فایل را توضیح بده';
      await question(page).fill(draft);
      await page
        .locator('form[data-ui=composer]')
        .getByRole('button', { name: t.addSource, exact: true })
        .click();
      const dialog = page.getByRole('dialog', { name: t.addSource, exact: true });
      const file = dialog.locator('input[type=file]');
      await expect(file).toBeVisible();
      const pdf = { name: 'درس.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') };
      await file.setInputFiles(pdf);
      const title = dialog.getByLabel('عنوان منبع', { exact: true });
      await expect(title).toHaveValue(pdf.name);
      await title.fill('تمرین درس');
      await file.setInputFiles({ ...pdf, name: 'درس جدید.pdf' });
      await expect(title).toHaveValue('تمرین درس');
      await dialog.getByLabel('دلیل ثبت', { exact: true }).fill('حل تمرین');
      await dialog.getByRole('button', { name: 'ثبت منبع', exact: true }).click();
      await expect(dialog).toHaveCount(0);
      await expect(question(page)).toHaveValue(draft);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      const selectedFile = page.getByRole('button', {
        name: 'برداشتن منبع از پیام تمرین درس',
        exact: true,
      });
      if (ready) {
        await expect(selectedFile).toBeVisible();
        await expect(
          page.getByRole('status').filter({ hasText: 'منبع به سؤال اضافه شد.' }),
        ).toBeVisible();
        await page.screenshot({
          path: test.info().outputPath(`assistant-file-ready-${width}.png`),
        });
        await selectedFile.click();
        await expect(selectedFile).toHaveCount(0);
        await openAssistantContext(page);
        await page.getByRole('checkbox', { name: /^تمرین درس،/ }).check();
        await closeAssistantContext(page);
        await expect(selectedFile).toBeVisible();
        await send(page).click();
        await expect
          .poll(async () =>
            (await writes(request)).map(
              (r: { body: { selectedSources: unknown } }) => r.body.selectedSources,
            ),
          )
          .toEqual([[{ sourceId: createdId, version: 1 }]]);
        await expect(page.locator('[data-assistant-result]')).toContainText('پاسخ مستند آزمایشی');
      } else {
        await expect(
          page
            .getByRole('status')
            .filter({ hasText: 'فایل در «منابع من» ذخیره شد و در حال آماده‌سازی است' }),
        ).toBeVisible();
        await expect(selectedFile).toHaveCount(0);
        await page.screenshot({
          path: test.info().outputPath(`assistant-processing-${width}.png`),
        });
        expect(await writes(request)).toHaveLength(0);
      }
      const state = await (await request.get(fixture + '/__test__/state')).json();
      const create = state.requests.find(
        (r: { method: string; path: string }) =>
          r.method === 'POST' && r.path === '/api/v1/sources',
      );
      expect(create.body).toMatchObject({
        title: 'تمرین درس',
        scope: 'Personal',
        fileAssetId: expect.any(String),
      });
    });
  }
}

test('failed and unavailable source reads stay distinct from an empty library and preserve the question', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 834, height: 1112 });
  let unavailable = false;
  await page.route('**/api/client/backend/api/v1/sources?*', async (route) => {
    if (unavailable) return route.fulfill({ status: 503, json: { code: 'SERVICE_UNAVAILABLE' } });
    const response = await route.fetch();
    const body = await response.json();
    body.items = body.items.map((item: Record<string, unknown>) => ({
      ...item,
      aiReady: false,
      processingStatus: 'Failed',
      processingFailureCode: 'PROCESSING_FAILED',
    }));
    await route.fulfill({ response, json: body });
  });
  await page.goto('/personal/assistant');
  await question(page).fill('پرسش عمومی محفوظ');
  await openAssistantContext(page);
  const list = page.locator('[data-assistant-sources-page]');
  const sourceRow = list.getByRole('checkbox', {
    name: 'انتخاب منبع واقعی منبع شخصی آزمایشی',
    exact: true,
  });
  await expect(sourceRow).toBeDisabled();
  await expect(list.locator('[data-ready]').filter({ hasText: 'ناموفق' })).toBeVisible();
  unavailable = true;
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(list.getByRole('alert')).toBeVisible();
  await expect(list.getByText(t.sourcesEmpty, { exact: true })).toHaveCount(0);
  await expect(sourceRow).toBeDisabled();
  await closeAssistantContext(page);
  await expect(question(page)).toHaveValue('پرسش عمومی محفوظ');
  expect(await writes(request)).toHaveLength(0);
});

test('returning through the main destination starts fresh and preserves older account drafts separately', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  await question(page).fill('پیش‌نویس جداگانهٔ قبلی');
  const nav = page.locator('[data-navigation-presentation="dock"]');
  await nav.getByRole('link', { name: 'پیام‌ها', exact: true }).click();
  await expect(page.locator('[data-chat-list]')).toBeVisible();
  await nav.getByRole('link', { name: 'دستیار', exact: true }).click();
  await expect(question(page)).toHaveValue('');
  expect(
    await page.evaluate(() =>
      Object.values(sessionStorage).includes(JSON.stringify('پیش‌نویس جداگانهٔ قبلی')),
    ),
  ).toBe(true);
  expect(await writes(request)).toHaveLength(0);
});

test('the live desktop context toggle preserves selections, draft and response while expanding the chat', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/personal/assistant');
  await readySource(page, request);
  await source(page).check();
  await question(page).fill('پرسش پیش از جمع‌کردن پنل');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  await question(page).fill('پیش‌نویس با پنل بسته');
  await page
    .locator('[data-assistant-context-panel]')
    .evaluate((node) => node.setAttribute('data-persistent-v104', 'true'));
  await page.getByRole('button', { name: t.collapseContext, exact: true }).click();
  await expect(page.locator('[data-assistant-context-panel]')).toBeHidden();
  await expect(question(page)).toHaveValue('پیش‌نویس با پنل بسته');
  await page.getByRole('button', { name: t.expandContext, exact: true }).click();
  await expect(page.locator('[data-assistant-context-panel]')).toHaveAttribute(
    'data-persistent-v104',
    'true',
  );
  await expect(source(page)).toBeChecked();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  expect(await writes(request)).toHaveLength(1);
});
