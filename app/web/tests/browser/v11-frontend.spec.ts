import { test, expect, login, fixture, origin } from './test';
import { adaptiveUi, v103Ui } from '../../src/content/fa';
import { openAssistantContext, closeAssistantContext } from './assistant-controls';

const prompt = 'پرسش کوتاه برای کنترل مالک پاسخ';
const question = (page: import('@playwright/test').Page) =>
  page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
const nearReference = (actual: number, reference: number, element = 'geometry') =>
  expect(
    Math.abs(actual - reference),
    `${element}: actual=${actual}, reference=${reference}`,
  ).toBeLessThan(4);

test('V11 source selection and draft survive opening a real source route and browser Back', async ({
  page,
  context,
  request,
}) => {
  const id = '00000000-0000-4000-8000-000000001500';
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.goto('/personal/assistant');
  await request.post(fixture + '/__test__/source-ai-ready', { data: { sourceId: id } });
  await page.reload();
  await question(page).fill('پیش‌نویس هنگام بررسی جزئیات منبع');
  await openAssistantContext(page);
  const selected = page.getByRole('checkbox', { name: /^منبع شخصی آزمایشی، sample.pdf$/ });
  await selected.check();
  await closeAssistantContext(page);
  await page.goto('/personal/resources/' + id);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goBack();
  await expect(question(page)).toHaveValue('پیش‌نویس هنگام بررسی جزئیات منبع');
  await openAssistantContext(page);
  await expect(selected).toBeChecked();
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((r: { path: string }) => r.path === '/api/v1/ai/chat/stream'),
  ).toHaveLength(0);
});

for (const theme of ['light', 'dark'])
  for (const [width, height, inputY, actionY] of [
    // Native AUTH01 screenshots refreshed from the same node IDs on2026-11-29.
    [390, 844, 376, 610],
    [834, 1112, 528, 736],
    [1440, 1000, 472, 680],
  ])
    test(`V1 AUTH01/02 live-frame geometry, native six-digit OTP and return: ${width} ${theme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/enter');
      await page.evaluate(() => document.fonts.ready);
      const phone = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
      await expect(phone).toBeVisible();
      // AUTH01: no phone stroke;+98 is16/30/600 (533:1007 on mobile).
      await expect(page.locator('[data-ui="phone-field"]')).toHaveCSS('border-top-width', '0px');
      await expect(page.locator('[data-ui="phone-field"] > span').first()).toHaveCSS(
        'font-weight',
        '600',
      );
      await page.evaluate(() => document.fonts.ready);
      const mark = (await page.locator('[data-auth-mark]').boundingBox())!;
      nearReference(mark.width, 72);
      nearReference(mark.height, 72);
      const field = (await page.locator('[data-ui="phone-field"]').boundingBox())!;
      nearReference(field.width, width < 600 ? width - 80 : 352);
      nearReference(field.height, 60);
      nearReference(field.y, inputY, 'AUTH01 phone y');
      const action = page.getByRole('button', { name: 'دریافت کد تأیید', exact: true });
      const button = (await action.boundingBox())!;
      nearReference(button.width, width < 600 ? width - 80 : 220);
      nearReference(button.y, actionY);
      nearReference(button.x + button.width / 2, field.x + field.width / 2);
      await phone.fill('۰۹۱۲۰۰۰۰۱۰۱');
      await action.click();
      const code = page.getByRole('textbox', { name: 'کد شش‌رقمی', exact: true });
      await expect(code).toBeVisible();
      await expect(code).toHaveCSS('text-align', 'center');
      nearReference((await code.boundingBox())!.height, 60);
      await expect(code).toHaveAttribute('maxlength', '6');
      const codeButton = (await page
        .getByRole('button', { name: 'تأیید و ورود', exact: true })
        .boundingBox())!;
      nearReference(codeButton.x + codeButton.width / 2, width / 2);
      await page.getByRole('button', { name: /^کد نرسیده؟/ }).click();
      await page.getByRole('button', { name: 'ویرایش شماره', exact: true }).click();
      await expect(phone).toHaveValue('9120000101');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    });

async function rereadSession(page: import('@playwright/test').Page) {
  const read = page.waitForResponse((r) =>
    r.url().endsWith('/api/client/backend/api/v1/ai/assistant-context'),
  );
  await page.evaluate(() => {
    const channel = new BroadcastChannel('makan-client-session');
    channel.postMessage('changed');
    channel.close();
  });
  await read;
}

test('V11 auth boundary widths and reduced height keep the native field and submit reachable', async ({
  page,
}) => {
  for (const width of [320, 360, 430, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 420 });
    await page.goto('/enter');
    const phone = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
    await phone.fill('9120000101');
    const submit = page.getByRole('button', { name: 'دریافت کد تأیید', exact: true });
    await submit.scrollIntoViewIfNeeded();
    await expect(submit).toBeInViewport();
    await expect(phone).toHaveValue('9120000101');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('V11 async: a real assistant version change still blocks the old response without a new send', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', {
    data: { usageMode: 'Unmetered', streamDelay: 1500 },
  });
  const session = await login(context, 'Student', false);
  const headers = { Origin: origin, 'X-Makan-Context': session.revision };
  const url = origin + '/api/client/backend/api/v1/ai/assistant-context';
  const selected = await context.request.put(url, {
    headers,
    data: { kind: 'Personal', expectedVersion: null, clientOperationId: crypto.randomUUID() },
  });
  expect(selected.status()).toBe(200);
  const version = (await selected.json()).version;
  await page.goto('/personal/assistant');
  await question(page).fill(prompt);
  const stream = page.waitForResponse((r) => r.url().endsWith('/api/v1/ai/chat/stream'));
  await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
  await stream;
  const changed = await context.request.put(url, {
    headers,
    data: { kind: 'Personal', expectedVersion: version, clientOperationId: crypto.randomUUID() },
  });
  expect(changed.status()).toBe(200);
  const spaces = await (
    await context.request.get(origin + '/api/client/backend/api/v1/workspaces/me', { headers })
  ).json();
  const school = spaces.find((w: { role: string }) => w.role === 'Student');
  expect(
    (
      await context.request.post(origin + '/api/client/backend/api/v1/workspaces/select', {
        headers,
        data: {
          workspaceType: 'Organization',
          membershipId: school.membershipId,
          role: school.role,
        },
      })
    ).status(),
  ).toBe(200);
  await rereadSession(page);
  await expect(page.getByText(adaptiveUi.interrupted, { exact: true }).first()).toBeVisible();
  await expect(question(page)).toHaveValue(prompt);
  await expect(page.locator('[data-assistant-result]')).toHaveCount(0);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((r: { path: string }) => r.path === '/api/v1/ai/chat/stream'),
  ).toHaveLength(1);
});

test('V11 async: a fresh implicit Personal context completes its first response across a session reread', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', {
    data: { usageMode: 'Unmetered', streamDelay: 1500 },
  });
  const session = await login(context, 'Student', false);
  await page.goto('/personal/assistant');
  await question(page).fill(prompt);
  const stream = page.waitForResponse((r) => r.url().endsWith('/api/v1/ai/chat/stream'));
  await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
  await stream;
  // Reproduce the real 204 -> persisted Personal transition on the isolated server.
  // New code must bind before sending; the old code changes version during SSE.
  const headers = { Origin: origin, 'X-Makan-Context': session.revision };
  const current = await context.request.get(
    origin + '/api/client/backend/api/v1/ai/assistant-context',
    { headers },
  );
  if (current.status() === 204) {
    const selected = await context.request.put(
      origin + '/api/client/backend/api/v1/ai/assistant-context',
      {
        headers,
        data: {
          kind: 'Personal',
          clientOperationId: crypto.randomUUID(),
          membershipId: null,
          role: null,
          expectedVersion: null,
        },
      },
    );
    expect(selected.status()).toBe(200);
  }
  const spaces = await (
    await context.request.get(origin + '/api/client/backend/api/v1/workspaces/me', { headers })
  ).json();
  const school = spaces.find((w: { role: string }) => w.role === 'Student');
  const switched = await context.request.post(
    origin + '/api/client/backend/api/v1/workspaces/select',
    {
      headers,
      data: { workspaceType: 'Organization', membershipId: school.membershipId, role: school.role },
    },
  );
  expect(switched.status()).toBe(200);
  await rereadSession(page);
  await expect(page.locator('[data-assistant-result]')).toContainText(
    'پاسخ واقعی قرارداد در محیط آزمون',
  );
  await expect(question(page)).toHaveValue('');
  const state = await (await request.get(fixture + '/__test__/state')).json();
  const sends = state.requests.filter(
    (r: { method: string; path: string }) =>
      r.method === 'POST' && r.path === '/api/v1/ai/chat/stream',
  );
  expect(sends).toHaveLength(1);
  const id = new URL(page.url()).searchParams.get('conversationId');
  expect(id).toBeTruthy();
  await page.reload();
  await expect(page.locator('[data-assistant-result]')).toContainText(
    'پاسخ واقعی قرارداد در محیط آزمون',
  );
});

test('V11 context initialization conflict preserves the draft and never starts a generation', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.route('**/api/client/backend/api/v1/ai/assistant-context', (route) =>
    route.request().method() === 'PUT'
      ? route.fulfill({ status: 409, json: { code: 'CONCURRENCY_CONFLICT' } })
      : route.continue(),
  );
  await page.goto('/personal/assistant');
  await question(page).fill(prompt);
  await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(question(page)).toHaveValue(prompt);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((r: { path: string }) => r.path === '/api/v1/ai/chat/stream'),
  ).toHaveLength(0);
});

for (const [status, foreignOwner] of [
  [201, false],
  [202, false],
  [201, true],
] as const) {
  test(`V11 source: HTTP ${status}, ${foreignOwner ? 'foreign' : 'own'} receipt retains contract-specific creation semantics`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await login(context, 'Student', false);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/assistant');
    await question(page).fill('پیش‌نویس محفوظ هنگام ثبت منبع');
    // UI_MOCK_FAULT: preserve the isolated BFF DTO and alter only the status.
    await page.route('**/api/client/backend/api/v1/sources', async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      const response = await route.fetch();
      expect(response.status()).toBe(200);
      const value = await response.json();
      if (foreignOwner) value.ownerUserId = '00000000-0000-4000-8000-000000009999';
      await route.fulfill({ response, status, json: value });
    });
    await page
      .locator('[data-ui="composer"]')
      .getByRole('button', { name: v103Ui.addSource, exact: true })
      .click();
    const dialog = page.getByRole('dialog', { name: v103Ui.addSource, exact: true });
    await dialog.getByRole('button', { name: new RegExp(v103Ui.textHint) }).click();
    await dialog.getByLabel('عنوان منبع', { exact: true }).fill('منبع کنترل پاسخ ایجاد');
    await dialog
      .getByLabel(v103Ui.textContent, { exact: true })
      .fill('متن مستقل متعلق به تست محلی.');
    await dialog.getByLabel('دلیل ثبت', { exact: true }).fill('بررسی قرارداد ایجاد منبع');
    await dialog.getByRole('button', { name: 'ثبت منبع', exact: true }).click();
    if (status === 201 && !foreignOwner) {
      await expect(dialog).toHaveCount(0);
      await expect(page.getByText(v103Ui.addedSource, { exact: true })).toBeVisible();
    } else {
      await expect(dialog.getByRole('alert')).toBeVisible();
      await expect(dialog.getByLabel('عنوان منبع', { exact: true })).toHaveValue(
        'منبع کنترل پاسخ ایجاد',
      );
      await expect(page.getByText(v103Ui.addedSource, { exact: true })).toHaveCount(0);
    }
    await expect(page.locator('[data-ui="composer"] textarea')).toHaveValue(
      'پیش‌نویس محفوظ هنگام ثبت منبع',
    );
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { method: string; path: string }) =>
          r.method === 'POST' && r.path === '/api/v1/sources',
      ),
    ).toHaveLength(1);
    expect(
      state.requests.filter((r: { path: string }) => r.path === '/api/v1/ai/chat/stream'),
    ).toHaveLength(0);
  });
}
