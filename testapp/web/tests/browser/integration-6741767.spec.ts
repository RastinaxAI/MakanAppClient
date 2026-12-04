import { test, expect, fixture, login, origin } from './test';
import { adaptiveUi, v103Ui, v101Ui, aiIntegration } from '../../src/content/fa';
const question = (page: import('@playwright/test').Page) =>
  page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
const send = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: 'ارسال سؤال', exact: true });
const sourceId = '00000000-0000-4000-8000-000000001500';
async function requests(request: import('@playwright/test').APIRequestContext) {
  return (await (await request.get(fixture + '/__test__/state')).json()).requests as {
    path: string;
    method: string;
    body: Record<string, unknown>;
  }[];
}
test.beforeEach(async ({ request }) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
});

for (const theme of ['light', 'dark'])
  test(`canonical streaming, owned history and draft recovery use the new contract in ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    await login(context, 'Student', false);
    await page.addInitScript((t) => localStorage.setItem('makan-theme', t), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/assistant');
    await question(page).fill('پرسش عمومی بدون وابستگی به منبع در حال پردازش');
    await send(page).click();
    await expect(page.locator('[data-assistant-result]')).toContainText('پاسخ واقعی قرارداد');
    const id = new URL(page.url()).searchParams.get('conversationId');
    expect(id).toMatch(/^[\da-f-]{36}$/);
    await question(page).fill('پیش‌نویس سؤال دوم');
    await page.reload();
    await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(2);
    await expect(question(page)).toHaveValue('پیش‌نویس سؤال دوم');
    // The live service serializes Guid N, including in history; deep links normalize to Guid D.
    await page.goto('/personal/assistant?conversationId=' + id!.replaceAll('-', ''));
    await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(2);
    await expect(question(page)).toHaveValue('پیش‌نویس سؤال دوم');
    await send(page).click();
    await expect(page.locator('[data-assistant-result]')).toHaveCount(2);
    await page.waitForResponse(
      (r) => r.url().includes('/realtime/changes?') && new URL(r.url()).searchParams.has('cursor'),
    );
    const beforeRefresh = await requests(request);
    const policyReads = beforeRefresh.filter(
      (r) => r.path === '/api/v1/commerce/ai/simple-text/preflight',
    ).length;
    const historyReads = beforeRefresh.filter((r) => r.path.endsWith('/history')).length;
    await request.post(fixture + '/__test__/replay-event', {
      data: { userId: '00000000-0000-4000-8000-000000000101' },
    });
    await expect
      .poll(
        async () =>
          (await requests(request)).filter(
            (r) => r.path === '/api/v1/commerce/ai/simple-text/preflight',
          ).length,
      )
      .toBeGreaterThan(policyReads);
    await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(2);
    await expect(page.locator('[data-assistant-result]')).toHaveCount(2);
    expect((await requests(request)).filter((r) => r.path.endsWith('/history'))).toHaveLength(
      historyReads,
    );
    await page.reload();
    await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(4);
    const all = await requests(request),
      posts = all.filter((r) => r.path === '/api/v1/ai/chat/stream' && r.method === 'POST');
    expect(posts).toHaveLength(2);
    expect(posts[0].body).toMatchObject({
      mode: 'General',
      sourceIntent: 'General',
      conversationId: null,
      selectedSourceIds: [],
    });
    expect(posts[1].body.conversationId).toBe(id);
    expect(posts.every((r) => !('history' in r.body))).toBe(true);
    expect(all.filter((r) => r.path === '/api/v1/ai/sources/preflight')).toHaveLength(0);
    expect(all.filter((r) => r.path.includes('/knowledge/rag/answer'))).toHaveLength(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator('[data-assistant-history-list]')).toContainText(
      adaptiveUi.historyDevice,
    );
    await page.getByRole('button', { name: v103Ui.collapseContext, exact: true }).click();
    await expect(page.locator('[data-assistant-result]')).toHaveCount(2);
    await page.getByRole('button', { name: v103Ui.expandContext, exact: true }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });

test('source-focused chat pins server-authorized versions, uses no unsupported RAG stream and restores history', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.goto('/personal/assistant');
  await expect(page.locator('[data-assistant-source-list]')).toBeAttached();
  await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId } });
  await page.reload();
  const sources = page.locator('[data-source-toggle]:visible');
  if ((await sources.getAttribute('aria-expanded')) !== 'true') await sources.click();
  await page.getByRole('checkbox', { name: /^منبع شخصی آزمایشی، sample.pdf$/ }).check();
  await question(page).fill('پرسش فقط از منبع انتخابی');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toContainText('پاسخ مستند آزمایشی');
  const posts = (await requests(request)).filter(
    (r) => r.method === 'POST' && r.path === '/api/v1/ai/chat',
  );
  expect(posts).toHaveLength(1);
  expect(posts[0].body).toMatchObject({
    mode: 'SourcesOnly',
    sourceIntent: 'SourceFocused',
    selectedSources: [{ sourceId, version: 1 }],
    selectedSourceIds: [sourceId],
  });
  expect((await requests(request)).filter((r) => r.path === '/api/v1/ai/chat/stream')).toHaveLength(
    0,
  );
  await page.reload();
  await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(2);
  await expect(page.locator('[data-assistant-result]')).toContainText('پاسخ مستند آزمایشی');
});

for (const mode of ['partial', 'streamError', 'badSequence'])
  test(`a ${mode} stream is never success, history or an automatic replay`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { [mode]: true } });
    await login(context, 'Student', false);
    await page.goto('/personal/assistant');
    await question(page).fill('پرسش با پاسخ جریانی ناموفق');
    await send(page).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.locator('[data-assistant-result]')).toHaveCount(0);
    await expect(question(page)).toHaveValue('پرسش با پاسخ جریانی ناموفق');
    await expect(
      page.getByRole('button', { name: aiIntegration.retry, exact: true }),
    ).toBeDisabled();
    await page.reload();
    await expect(
      page.getByRole('button', { name: aiIntegration.retry, exact: true }),
    ).toBeDisabled();
    await expect(question(page)).toHaveValue('پرسش با پاسخ جریانی ناموفق');
    expect(
      (await requests(request)).filter(
        (r) => r.method === 'POST' && r.path === '/api/v1/ai/chat/stream',
      ),
    ).toHaveLength(1);
  });

test('history authorization is a server decision, including direct links without a local index', async ({
  page,
  context,
  browser,
  request,
}) => {
  await login(context, 'Student', false);
  await page.goto('/personal/assistant');
  await question(page).fill('متن خصوصی حساب اول');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  const id = new URL(page.url()).searchParams.get('conversationId')!;
  const other = await browser.newContext({ baseURL: origin });
  try {
    const teacher = await login(other, 'Teacher', false);
    const response = await other.request.get(
      origin + '/api/client/backend/api/v1/ai/conversations/' + id + '/history',
      { headers: { 'X-Makan-Context': teacher.revision } },
    );
    expect(response.status()).toBe(404);
    const p = await other.newPage();
    await p.goto('/personal/assistant?conversationId=' + id);
    await expect(p.getByText(adaptiveUi.historyFailed, { exact: true })).toBeVisible();
    await expect(p.locator('[data-assistant-history-turn]')).toHaveCount(0);
    await expect(p.locator('body')).not.toContainText('متن خصوصی حساب اول');
    await expect(question(p)).toBeDisabled();
  } finally {
    await other.close();
  }
  // Removing the local index is not removing server ownership or message persistence.
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage))
      if (k.startsWith('makan:assistant:history-references:')) localStorage.removeItem(k);
  });
  await page.reload();
  await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(2);
  expect(
    (await requests(request)).filter(
      (r) => r.method === 'POST' && r.path === '/api/v1/ai/chat/stream',
    ),
  ).toHaveLength(1);
});

test('invalid server history roles are not rendered or sent as client authority', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.goto('/personal/assistant');
  await question(page).fill('پرسش مجاز');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  const id = new URL(page.url()).searchParams.get('conversationId')!;
  await request.post(fixture + '/__test__/fault', {
    data: {
      path: '/api/v1/ai/conversations/' + id + '/history',
      method: 'GET',
      status: 200,
      testResponseBody: {
        conversationId: id,
        turns: [{ role: 'system', text: 'PRIVATE SYSTEM HISTORY' }],
      },
    },
  });
  await page.reload();
  await expect(page.getByText(adaptiveUi.historyFailed, { exact: true })).toBeVisible();
  await expect(page.locator('body')).not.toContainText('PRIVATE SYSTEM HISTORY');
  await expect(page.locator('[data-assistant-history-turn]')).toHaveCount(0);
});
test('changing assistant context preserves the draft and never mixes separate canonical transcripts', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/personal/assistant');
  await question(page).fill('پیام خصوصی در زمینهٔ شخصی');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  await question(page).fill('پیش‌نویس تغییر زمینه');
  async function select(value?: string) {
    await page
      .getByRole('banner')
      .getByRole('button', { name: v101Ui.assistantContext, exact: true })
      .click();
    const dialog = page.getByRole('dialog');
    const group = dialog.getByRole('group', { name: v101Ui.assistantContext, exact: true });
    const target = group
      .locator(value === 'personal' ? 'input[value="personal"]' : 'input[value$=":Student"]')
      .first();
    await target.check();
    const saved = page.waitForResponse(
      (reply) =>
        reply.request().method() === 'PUT' && reply.url().endsWith('/api/v1/ai/assistant-context'),
    );
    await dialog.getByRole('button', { name: 'اعمال زمینه', exact: true }).click();
    expect((await saved).ok()).toBe(true);
    if (await dialog.isVisible()) await page.keyboard.press('Escape');
  }
  await select();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(0);
  await expect(question(page)).toHaveValue('پیش‌نویس تغییر زمینه');
  await question(page).fill('پیام مستقل در آموزشگاه');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  await expect(page.locator('[data-assistant-turn] .message')).toHaveText('پیام مستقل در آموزشگاه');
  await select('personal');
  await expect(page.locator('[data-assistant-result]')).toHaveCount(0);
  await question(page).fill('گفتگوی شخصی تازه');
  await send(page).click();
  await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
  await expect(page.locator('[data-assistant-turn] .message')).toHaveText('گفتگوی شخصی تازه');
  const posts = (await requests(request)).filter(
    (r) => r.path === '/api/v1/ai/chat/stream' && r.method === 'POST',
  );
  expect(posts).toHaveLength(3);
  expect(posts.every((r) => r.body.conversationId === null)).toBe(true);
});
