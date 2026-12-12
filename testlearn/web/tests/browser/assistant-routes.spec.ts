import type { Page, TestInfo } from '@playwright/test';
import { aiIntegration, v103Ui } from '../../src/content/fa';
import { expect, fixture, login, settleLayout, test } from './test';

const base = '/personal/assistant';
const api = '/api/client/backend/api/v1';
const privateSource = '00000000-0000-4000-8000-000000001500';
const title = (page: Page) => page.locator('[data-assistant-chat-pane] h1');
const control = (page: Page, name: string) =>
  page.locator(`[data-assistant-control="${name}"]:visible`).first();
const editor = (page: Page) => page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
const send = (page: Page) => page.getByRole('button', { name: 'ارسال سؤال', exact: true });
const dialog =
  '[role="dialog"], [role="alertdialog"], [aria-modal="true"], [data-state="open"].dialog-overlay';

async function mainPanel(page: Page) {
  const panel = page.locator('[data-assistant-context-panel]:visible').first();
  if (!(await panel.isVisible())) await control(page, 'menu').click();
  await expect(panel).toBeVisible();
  return panel;
}
async function fromPanel(page: Page, name: string) {
  const panel = await mainPanel(page);
  await panel.locator(`[data-assistant-control="${name}"]`).click();
}
async function snapshot(page: Page, info: TestInfo, name: string) {
  await settleLayout(title(page));
  await expect(page.locator(dialog)).toHaveCount(0);
  await page.screenshot({
    path: info.outputPath(name + '.png'),
    style: '.fixture-indicator { visibility:hidden }',
  });
}
async function flushPosition(page: Page, dock: boolean) {
  const bar = page.locator('[data-assistant-composer-row]');
  const boundary = dock
    ? page.locator('[data-navigation-presentation="dock"]:visible')
    : page.locator('[data-assistant-chat-pane]');
  await expect(bar).toBeVisible();
  await settleLayout(bar);
  const a = (await bar.boundingBox())!;
  const b = (await boundary.boundingBox())!;
  expect(Math.abs(a.y + a.height - (dock ? b.y : b.y + b.height))).toBeLessThan(0.6);
}

for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`assistant routes ${width} ${theme} keep a flush composer and stable inline navigation`, async ({
      page,
      context,
      request,
    }, info) => {
      await request.post(fixture + '/__test__/ai-integration', {
        data: { usageMode: 'Unmetered' },
      });
      await login(context, 'Student', false);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.goto('/personal/extracurricular');
      const extraHeader = page.locator('main header[data-web-page-header="page"]:visible');
      await expect(extraHeader).toBeVisible();
      await settleLayout(extraHeader);
      const extraHeight = (await extraHeader.boundingBox())!.height;
      await page
        .locator(`[data-navigation-presentation="${width < 768 ? 'dock' : 'sidebar'}"]`)
        .getByRole('link', { name: 'دستیار', exact: true })
        .click();
      await expect(title(page)).toHaveText('دستیار');
      const header = page.locator('[data-assistant-chat-pane] [data-web-page-header]');
      await settleLayout(header);
      const headerBox = (await header.boundingBox())!;
      expect(headerBox.height).toBeCloseTo(extraHeight, 0);
      await expect(title(page)).toHaveCSS('text-align', 'center');
      expect((await control(page, 'search-threads').boundingBox())!.x).toBeGreaterThan(
        headerBox.x + headerBox.width / 2,
      );
      expect((await control(page, 'start-question').boundingBox())!.x).toBeLessThan(
        headerBox.x + headerBox.width / 2,
      );
      await control(page, 'start-question').click();
      await expect(editor(page)).toBeFocused();
      await control(page, 'search-threads').click();
      await expect(control(page, 'history-search')).toBeFocused();
      await page.goBack();
      await expect(control(page, 'search-threads')).toBeFocused();
      await flushPosition(page, width < 768);
      if (width >= 768) {
        const panel = page.locator('aside[data-assistant-context-pane]');
        expect((await panel.boundingBox())!.width).toBe(width === 820 ? 236 : 300);
      }
      await snapshot(page, info, 'home');
      const draft = 'پرسش چندخطی\nخط دوم\nخط سوم\nخط چهارم';
      await editor(page).fill(draft);
      const expanded = (await editor(page).boundingBox())!;
      expect(expanded.height).toBeGreaterThan(44);
      await flushPosition(page, width < 768);
      await fromPanel(page, 'history');
      await expect(title(page)).toHaveText('همهٔ گفتگوها');
      await expect(control(page, 'history-search')).toBeFocused();
      await snapshot(page, info, 'history');
      await page.goBack();
      if (width < 768) {
        await expect(title(page)).toHaveText('فهرست دستیار');
        await expect(control(page, 'history')).toBeFocused();
        await snapshot(page, info, 'menu');
        await page.goBack();
        await expect(control(page, 'menu')).toBeFocused();
      } else {
        await expect(control(page, 'history')).toBeFocused();
      }
      await expect(editor(page)).toHaveValue(draft);
      await control(page, 'composer-sources').click();
      await expect(page.locator('[data-assistant-sources-page] [data-source-list]')).toBeVisible();
      await snapshot(page, info, 'sources');
      await page.goBack();
      await expect(control(page, 'composer-sources')).toBeFocused();
      await expect(editor(page)).toHaveValue(draft);
      await page.goForward();
      await expect(title(page)).toHaveText('منابع من');
      await page.reload();
      await expect(page.locator('[data-assistant-sources-page]')).toBeVisible();
      await title(page).focus();
      await control(page, 'back').press('Enter');
      await expect(editor(page)).toHaveValue(draft);
      await editor(page).fill('آیا یک نمونه برای مطالعه داری؟');
      await send(page).click();
      await expect(page.locator('[data-assistant-result]')).toBeVisible();
      await expect(title(page)).toHaveText('گفتگو');
      await expect(page.locator('[data-assistant-chat-pane]')).toHaveCSS('direction', 'rtl');
      await expect(page.locator('[data-assistant-question] p')).toHaveCSS('text-align', 'right');
      await expect(page.locator('[data-assistant-response-header]')).toHaveText('دستیار ماکان');
      await expect(page).toHaveURL(/[?&]conversationId=[\da-f-]{36}/);
      await flushPosition(page, width < 768);
      await snapshot(page, info, 'chat');
      await page.unrouteAll({ behavior: 'wait' });
    });
  }
}

test('sources and citations keep a live turn, draft and position while history opens two server IDs', async ({
  page,
  context,
  request,
}, info) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId: privateSource } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await editor(page).fill('استخراج پاسخ از منبع انتخابی');
  await control(page, 'composer-sources').click();
  const catalog = page.locator('[data-assistant-sources-page]');
  await catalog.getByRole('checkbox').first().check();
  await control(page, 'back').click();
  await expect(editor(page)).toHaveValue('استخراج پاسخ از منبع انتخابی');
  await send(page).click();
  const citation = page.locator('button[data-assistant-control^="citation:"]').first();
  await expect(citation).toBeVisible();
  await snapshot(page, info, 'chat-with-source');
  const firstId = new URL(page.url()).searchParams.get('conversationId');
  await editor(page).fill('ادامهٔ سؤال اول');
  await citation.click();
  await expect(page.locator('[data-citation-source]')).toContainText('نقل مجاز');
  await snapshot(page, info, 'citation');
  await control(page, 'back').click();
  await expect(citation).toBeFocused();
  await expect(editor(page)).toHaveValue('ادامهٔ سؤال اول');
  await fromPanel(page, 'history');
  await mainPanel(page).then((panel) => panel.locator('[data-assistant-control=new]').click());
  const confirm = page.locator('[data-assistant-confirmation]');
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: v103Ui.newConversation, exact: true }).click();
  await editor(page).fill('پرسش دوم درباره علوم');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  const secondId = new URL(page.url()).searchParams.get('conversationId');
  expect(secondId).toBeTruthy();
  expect(firstId).not.toBe(secondId);
  await fromPanel(page, 'history');
  const search = page.getByRole('textbox', { name: 'جستجو در عنوان گفتگوها' });
  await page.locator('[data-assistant-control=history-search]').fill('استخراج');
  await expect(page.locator('[data-assistant-history-page] [data-recent-id]')).toHaveCount(1);
  await page.locator(`[data-assistant-history-page] [data-recent-id="${firstId}"]`).click();
  await expect(editor(page)).toHaveValue('ادامهٔ سؤال اول');
  await expect(page.locator('[data-assistant-history-turn=user]')).toContainText(
    'استخراج پاسخ از منبع انتخابی',
  );
  await page.goBack();
  await expect(page.locator('[data-assistant-control=history-search]')).toHaveValue('استخراج');
  await expect(
    page.locator(`[data-assistant-history-page] [data-recent-id="${firstId}"]`),
  ).toBeFocused();
  await page.locator('[data-assistant-control=history-search]').fill('هیچ نتیجه‌ای نیست');
  await expect(page.locator('[data-assistant-history-page] [data-recent-id]')).toHaveCount(0);
  await expect(search.or(page.locator('[data-assistant-control=history-search]'))).toBeVisible();
  await expect(page.locator(dialog)).toHaveCount(0);
});

test('file, note and discard run inside the workspace through an upload failure and processing', async ({
  page,
  context,
  request,
}, info) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await editor(page).fill('پرسش در کنار بارگذاری');
  await control(page, 'attach').click();
  await expect(page).toHaveURL(/view=add-source&kind=file$/);
  const form = page.locator('[data-assistant-upload-page="file"]');
  const file = form.locator('input[type=file]');
  await file.setInputFiles({
    name: 'درس.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4'),
  });
  await expect(form.locator('[data-assistant-file-preview]')).toContainText('درس.pdf');
  await form.getByLabel('عنوان منبع', { exact: true }).fill('عنوان ویرایش‌شده');
  await form.getByLabel('دلیل ثبت', { exact: true }).fill('مطالعه');
  await control(page, 'discard-file').click();
  await form.getByRole('button', { name: 'ادامهٔ ویرایش' }).click();
  await expect(form.getByLabel('عنوان منبع', { exact: true })).toHaveValue('عنوان ویرایش‌شده');
  await snapshot(page, info, 'file');
  let fileRequests = 0;
  await page.route(/\/api\/client\/source-files\?/, async (route) => {
    fileRequests++;
    if (fileRequests === 1)
      return route.fulfill({ status: 503, json: { code: 'SERVICE_UNAVAILABLE' } });
    await route.continue();
  });
  let createdId = '';
  await page.route('**' + api + '/sources', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const response = await route.fetch();
    const created = await response.json();
    createdId = created.sourceId;
    expect(
      (
        await request.post(fixture + '/__test__/source-processing', {
          data: { sourceId: createdId },
        })
      ).ok(),
    ).toBe(true);
    await route.fulfill({
      response,
      json: { ...created, aiReady: false, processingStatus: 'Processing' },
    });
  });
  await form.getByRole('button', { name: 'ثبت منبع', exact: true }).click();
  await expect(form.getByRole('alert')).toBeVisible();
  await expect(form.getByLabel('عنوان منبع', { exact: true })).toHaveValue('عنوان ویرایش‌شده');
  await form.getByRole('button', { name: 'ثبت منبع', exact: true }).click();
  await expect(page.locator('[data-assistant-source-page=status]')).toBeVisible();
  await expect(page).toHaveURL(/view=source-status/);
  await expect(page.locator('[data-assistant-source-page=status]')).toContainText(
    'در حال آماده‌سازی',
  );
  await snapshot(page, info, 'processing');
  await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId: createdId } });
  await expect(page.locator('[data-assistant-source-page=status] strong')).toHaveText('آماده');
  await control(page, 'back').click();
  await expect(editor(page)).toHaveValue('پرسش در کنار بارگذاری');
  await expect(control(page, 'attach')).toBeFocused();
  await page.unrouteAll({ behavior: 'wait' });
  await control(page, 'composer-sources').click();
  await page
    .locator('[data-assistant-sources-page]')
    .getByRole('button', { name: 'افزودن منبع', exact: true })
    .click();
  await snapshot(page, info, 'add');
  await control(page, 'add-note').click();
  const note = page.locator('[data-assistant-upload-page="text"]');
  await note.getByLabel('عنوان منبع', { exact: true }).fill('یادداشت');
  await note.getByLabel(v103Ui.textContent, { exact: true }).fill('نکتهٔ ثبت‌شده');
  await note.getByLabel('دلیل ثبت', { exact: true }).fill('مرور درس');
  await snapshot(page, info, 'text');
  await note.getByRole('button', { name: 'ثبت منبع', exact: true }).click();
  await expect(page.locator('[data-assistant-upload-page="text"]')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('[data-assistant-sources-page]')).toBeVisible();
});

test('payer preflight preserves the question on refusal and sends once only after the explicit send', async ({
  page,
  context,
  request,
}, info) => {
  await request.post(fixture + '/__test__/ai-integration', {
    data: { quotaAllowed: false, quotaCode: 'SUBSCRIPTION_INACTIVE' },
  });
  await login(context, 'Student');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await editor(page).fill('پرسش با سهمیهٔ انتخابی');
  await send(page).click();
  await expect(title(page)).toHaveText('انتخاب سهمیه');
  await page.getByRole('radio', { name: aiIntegration.payers.Organization, exact: true }).check();
  await expect(page.locator('[data-assistant-quota-preview]')).toContainText(
    aiIntegration.subscriptionInactive,
  );
  await snapshot(page, info, 'payer');
  await page.getByRole('button', { name: aiIntegration.send, exact: true }).click();
  await expect(editor(page)).toHaveValue('پرسش با سهمیهٔ انتخابی');
  const writes = async () => {
    const state = await (await request.get(fixture + '/__test__/state')).json();
    return state.requests.filter(
      (row: { path: string; method: string }) =>
        row.method === 'POST' && row.path === '/api/v1/ai/chat/stream',
    );
  };
  expect(await writes()).toHaveLength(0);
  await request.post(fixture + '/__test__/ai-integration', { data: { quotaAllowed: true } });
  await page.getByRole('button', { name: aiIntegration.retry, exact: true }).click();
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  expect(await writes()).toHaveLength(1);
});

for (const [role, keys] of [
  ['Student', ['analysis', 'plan', 'homework', 'exam']],
  ['Parent', ['child']],
  ['Teacher', ['teacherClass', 'activities']],
  ['Manager', ['school', 'managerClass']],
] as const) {
  test(`tools for ${role} only list operations allowed by the active workspace`, async ({
    page,
    context,
    request,
  }, info) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await login(context, role);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + '/studio');
    await expect(title(page)).toHaveText('ابزارهای آموزشی');
    for (const key of keys) await expect(control(page, 'tool-' + key)).toBeVisible();
    await expect(
      page.locator('[data-assistant-studio] [data-assistant-control^="tool-"]'),
    ).toHaveCount(keys.length + 1);
    await snapshot(page, info, 'tools-' + role);
    await control(page, 'tool-' + keys[0]).click();
    await expect(page).toHaveURL(new RegExp('tool=' + keys[0]));
    await expect(page.locator('[data-assistant-studio] h2').first()).toHaveText(
      aiIntegration.operations[keys[0]],
    );
    await page.goBack();
    await expect(control(page, 'tool-' + keys[0])).toBeFocused();
    await control(page, 'tool-retrieve').click();
    await expect(page).toHaveURL(/tool=retrieve/);
    await expect(page.locator('[data-assistant-retrieval]')).toBeVisible();
    await expect(page.locator(dialog)).toHaveCount(0);
    if (role === 'Student') await snapshot(page, info, 'retrieve');
  });
}

test('320px with doubled text and a shorter visual viewport keeps editing and return controls accessible', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto(base);
  await expect(editor(page)).toBeEditable();
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--text-scale', '2');
    const visual = window.visualViewport!;
    Object.defineProperty(visual, 'height', { configurable: true, value: 360 });
    visual.dispatchEvent(new Event('resize'));
  });
  await editor(page).fill('آغاز\nپرسش\nچند خط برای آزمون ارتفاع\nپایان');
  await expect(page.locator('[data-keyboard-open]')).toHaveCount(1);
  await expect(send(page)).toBeVisible();
  const bar = (await page.locator('[data-assistant-composer-row]').boundingBox())!;
  expect(bar.y + bar.height).toBeLessThanOrEqual(360.75);
  await page.evaluate(() => {
    const visual = window.visualViewport!;
    Reflect.deleteProperty(visual, 'height');
    visual.dispatchEvent(new Event('resize'));
  });
  await flushPosition(page, true);
  await control(page, 'menu').click();
  await expect(control(page, 'status')).toBeVisible();
  await control(page, 'status').click();
  await expect(title(page)).toHaveText('اشتراک و مصرف');
  await expect(page.locator(dialog)).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('slow session and long chat keep the composer on the dock and restore the reading position', async ({
  page,
  context,
  request,
}, info) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  let release = () => {};
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/client/session', async (route) => {
    await wait;
    await route.continue();
  });
  try {
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-loading-shimmer=assistant-starter]')).toBeVisible();
    await flushPosition(page, true);
    await page.screenshot({ path: info.outputPath('pending.png') });
  } finally {
    release();
  }
  await expect(editor(page)).toBeEditable();
  await page.unrouteAll({ behavior: 'wait' });
  for (let i = 0; i < 3; i++) {
    await editor(page).fill(
      `پرسش ${i + 1}\n` + 'یک متن بلند برای آزمودن محل پیمایش گفتگو. '.repeat(15),
    );
    await send(page).click();
    await expect(page.locator('[data-assistant-result]')).toHaveCount(i + 1);
  }
  const body = page.locator('[data-assistant-workspace]');
  await body.evaluate((element) => {
    element.scrollTop = 188;
  });
  const position = await body.evaluate((element) => element.scrollTop);
  expect(position).toBeGreaterThan(100);
  await control(page, 'composer-sources').click();
  await expect(title(page)).toHaveText('منابع من');
  await page.goBack();
  await expect(control(page, 'composer-sources')).toBeFocused();
  expect(await body.evaluate((element) => element.scrollTop)).toBeCloseTo(position, 0);
  await body.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(page.locator('[data-assistant-result]').last()).toBeInViewport();
  await flushPosition(page, true);
});

test('prepared questions replace a draft only through the inline confirmation', async ({
  page,
  context,
  request,
}, info) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await editor(page).fill('پرسشی که باید بماند');
  await fromPanel(page, 'prompts');
  await snapshot(page, info, 'prompts');
  const prompt = page.locator('[data-assistant-prompts] [data-assistant-control^=prompt-]').first();
  await prompt.press('Enter');
  const confirmation = page.locator('[data-assistant-confirmation]');
  await expect(confirmation).toBeVisible();
  await expect(
    confirmation.getByRole('button', { name: v103Ui.keepDraft, exact: true }),
  ).toBeFocused();
  await confirmation.getByRole('button', { name: v103Ui.keepDraft, exact: true }).click();
  await expect(prompt).toBeFocused();
  await prompt.click();
  await confirmation.getByRole('button', { name: v103Ui.replaceDraft, exact: true }).click();
  await expect(editor(page)).not.toHaveValue('پرسشی که باید بماند');
  await expect(editor(page)).not.toHaveValue('');
  await expect(editor(page)).toBeFocused();
  await expect(page.locator(dialog)).toHaveCount(0);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (row: { path: string; method: string }) =>
        row.method === 'POST' && /\/ai\/chat/.test(row.path),
    ),
  ).toHaveLength(0);
});

for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  test(`assistant context and linked service pages at ${width} preserve the school and draft`, async ({
    page,
    context,
    request,
  }, info) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await request.post(fixture + '/__test__/source-ai-ready', {
      data: { sourceId: privateSource },
    });
    await login(context, 'Student');
    await page.setViewportSize({ width, height });
    const activeSchool = (await (await context.request.get('/api/client/session')).json()).context;
    await page.goto(base);
    await editor(page).fill('پیش‌نویس همراه با منبع');
    await control(page, 'composer-sources').click();
    const source = page.locator('[data-assistant-sources-page]').getByRole('checkbox').first();
    await source.check();
    await control(page, 'back').click();
    await fromPanel(page, 'context');
    const picker = page.locator('[data-assistant-context]');
    const save = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/v1/ai/assistant-context') &&
        response.request().method() === 'PUT' &&
        response.ok(),
    );
    await picker.locator('input[type=radio]:not([value=personal])').first().check();
    await picker.getByRole('button', { name: 'اعمال زمینه' }).click();
    const selected = await (await save).json();
    expect(selected).toMatchObject({
      kind: 'Organization',
      organizationId: activeSchool.organizationId,
    });
    expect((await (await context.request.get('/api/client/session')).json()).context).toEqual(
      activeSchool,
    );
    await snapshot(page, info, 'context');
    await control(page, 'back').click();
    if (width < 768) await control(page, 'back').click();
    await expect(editor(page)).toHaveValue('پیش‌نویس همراه با منبع');
    await control(page, 'composer-sources').click();
    await expect(source).toBeChecked();
    await page.goto(base + '?view=status');
    await expect(page.locator('[data-assistant-subpage=status]')).toBeVisible();
    await snapshot(page, info, 'status');
    await page.goto(base + `?view=source-status&sourceId=${privateSource}`);
    await expect(page.locator('[data-assistant-source-page=status]')).toBeVisible();
    await snapshot(page, info, 'direct-source');
  });
}
