import { test, expect, login, fixture, ids, settleLayout, origin } from './test';
import fa from '../../src/content/locales/fa.json';
import en from '../../src/content/locales/en.json';
import { v103Ui } from '../../src/content/fa';

const question = (page: import('@playwright/test').Page) =>
  page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });

for (const theme of ['light', 'dark']) {
  test(`V1 selected chat keeps the native tablet split, readable identity and draft ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Student', false);
    await page.goto('/personal/messages/' + ids.chat);
    const field = page.getByRole('textbox', { name: 'متن پیام', exact: true });
    await field.fill('پیش‌نویس فارسی / Latin 2026');
    for (const [width, height] of [
      [320, 844],
      [834, 1112],
      [1440, 1000],
    ]) {
      await page.setViewportSize({ width, height });
      const room = page.locator('[data-message-room]');
      await settleLayout(room);
      const list = page.locator('[data-chat-list]');
      if (width >= 820) {
        await expect
          .poll(async () => Math.round((await list.boundingBox())!.width))
          .toBe(width === 834 ? 274 : 340);
        const a = (await room.boundingBox())!,
          b = (await list.boundingBox())!;
        // Existing compact-chat policy hides the76px rail plus20px gap on tablet.
        // Baseline KkWsRe_tl2USqsjT0imJf measured504px before this design pass;
        // the original Figma408px reference keeps that rail and is tracked as an intentional exception.
        expect(a.width).toBe(width === 834 ? 504 : 792);
        expect(b.width).toBe(width === 834 ? 274 : 340);
        expect(b.x - a.x - a.width).toBe(16);
      } else await expect(list).toBeHidden();
      const identity = page.locator('[data-chat-identity]');
      expect((await identity.locator(':scope > :first-child').boundingBox())!.width).toBe(48);
      // MSG02 caption532:1435 uses12/22; retain all split/draft/no-send assertions below.
      await expect(identity.locator('[data-presence-state]')).toHaveCSS('font-size', '12px');
      await expect(identity.locator('[data-presence-state]')).toHaveCSS('line-height', '22px');
      expect((await identity.locator('h1').boundingBox())!.width).toBeGreaterThanOrEqual(72);
      await expect(field).toHaveValue('پیش‌نویس فارسی / Latin 2026');
      await noOverflow(page);
    }
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (row: { method: string; path: string }) =>
          row.method === 'POST' && row.path.endsWith('/messages'),
      ),
    ).toHaveLength(0);
  });

  test(`V1 iconless folder search has no hidden keyboard stop and Enter preserves the filter ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Student', false);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/messages?filter=Direct&list=1');
    const field = page.getByRole('textbox', { name: 'جستجوی گفتگو', exact: true });
    await field.fill('مریم');
    await field.press('Shift+Tab');
    await expect(
      page.getByRole('button', { name: 'بیشترِ فهرست پیام‌ها', exact: true }),
    ).toBeFocused();
    await field.focus();
    await field.press('Enter');
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('مریم');
    expect(new URL(page.url()).searchParams.get('filter')).toBe('Direct');
    await expect(field).toHaveValue('مریم');
    await expect(
      page.locator('[data-chat-list] [data-inbox-row]').filter({ hasText: 'مریم رضایی' }),
    ).toBeVisible();
  });
}

for (const locale of ['fa', 'en'] as const)
  test(`V1 empty composers follow ${locale} while typed content keeps native bidi`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await login(context, 'Student', false);
    await context.addCookies([{ name: 'makan-locale', value: locale, url: origin }]);
    for (const theme of ['light', 'dark']) {
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      for (const path of ['/personal/messages/' + ids.chat, '/personal/assistant']) {
        await page.goto(path);
        const field = page.locator('[data-ui="composer"] textarea');
        await expect(field).toBeEnabled();
        const dictionary = locale === 'fa' ? fa : en;
        await expect(field).toHaveAttribute(
          'placeholder',
          path.endsWith('/assistant')
            ? dictionary.assistant.write
            : dictionary.messages.composePlaceholder,
        );
        await field.fill('');
        await expect(field).toHaveCSS('direction', locale === 'fa' ? 'rtl' : 'ltr');
        await field.fill('سلام فارسی / English');
        await expect(field).toHaveCSS('direction', 'rtl');
        await field.fill('English / متن فارسی');
        await expect(field).toHaveCSS('direction', 'ltr');
        await field.fill('');
        await expect(field).toHaveCSS('direction', locale === 'fa' ? 'rtl' : 'ltr');
      }
    }
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { method: string; path: string }) =>
          r.method === 'POST' &&
          (r.path.endsWith('/messages') ||
            ['/api/v1/ai/chat', '/api/v1/ai/chat/stream'].includes(r.path)),
      ),
    ).toHaveLength(0);
  });

test('V1 a thousand controlled inbox rows remain paginated, unique and available across responsive changes', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(120000);
  await request.post(fixture + '/__test__/inbox-pages', {
    data: { personal: 1000, organization: 0 },
  });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  const started = performance.now();
  await page.goto('/personal/messages?filter=Direct&list=1');
  const rows = page.locator('[data-chat-list] [data-inbox-row]');
  await expect(rows).toHaveCount(30);
  const initialReadyMs = performance.now() - started;
  const pages: { rows: number; milliseconds: number }[] = [];
  for (let expected = 60; expected < 1030; expected += 30) {
    const pageStarted = performance.now();
    await page.getByRole('button', { name: 'گفتگوهای بیشتر', exact: true }).click();
    await expect(rows).toHaveCount(Math.min(expected, 1000));
    pages.push({ rows: Math.min(expected, 1000), milliseconds: performance.now() - pageStarted });
  }
  await expect(page.getByRole('button', { name: 'گفتگوهای بیشتر', exact: true })).toHaveCount(0);
  const inspectStarted = performance.now();
  const hrefs = await rows.evaluateAll((nodes) =>
    nodes.map((n) => n.querySelector(':scope > a')?.getAttribute('href')),
  );
  expect(new Set(hrefs).size).toBe(1000);
  const hrefInspectionMs = performance.now() - inspectStarted;
  const responsiveStarted = performance.now();
  for (const width of [1440, 320, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await expect(rows).toHaveCount(1000);
    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows.last()).toBeInViewport();
    await noOverflow(page);
  }
  const lastLink = rows.last().locator(':scope > a');
  await lastLink.focus();
  await expect(lastLink).toBeFocused();
  await expect(lastLink).toBeInViewport();
  const lastOptions = rows.last().getByRole('button').first();
  await lastOptions.click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(lastOptions).toBeFocused();
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (r: { method: string; path: string }) =>
        r.path.startsWith('/api/v1/conversations') && r.method !== 'GET',
    ),
  ).toHaveLength(0);
  await test.info().attach('thousand-row-fixture', {
    body: JSON.stringify({
      rows: 1000,
      unique: 1000,
      elapsedMs: performance.now() - started,
      initialReadyMs,
      hrefInspectionMs,
      responsiveAndMenuMs: performance.now() - responsiveStarted,
      pages,
      inboxReads: state.requests.filter((r: { path: string }) =>
        r.path.startsWith('/api/v1/conversations/account'),
      ).length,
      evidenceKind: 'LOCAL_INTEGRATION_FIXTURE',
      scope:
        'Paginated inbox rendering; this does not assert that a thousand real conversations exist.',
    }),
    contentType: 'application/json',
  });
});
async function noOverflow(page: import('@playwright/test').Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
}

test('V1 invalid runtime configuration blocks all client auth until an explicit successful retry', async ({
  page,
}) => {
  let invalid = true;
  const auth: string[] = [];
  page.on('request', (r) => {
    if (/\/api\/client\/(session|auth\/)/.test(r.url())) auth.push(r.url());
  });
  await page.route('**/app-config.json', async (route) => {
    if (invalid)
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          schemaVersion: 1,
          transport: 'same-origin-bff',
          apiBaseUrl: 'https://untrusted.invalid',
          deploymentId: 'a'.repeat(16),
        }),
      });
    else await route.continue();
  });
  await page.goto('/enter');
  await expect(page.getByRole('main').getByRole('alert')).toContainText(fa.config.title);
  expect(auth).toEqual([]);
  invalid = false;
  await page.getByRole('button', { name: fa.common.retry, exact: true }).click();
  await expect(page.locator('#phone-number')).toBeVisible();
  await noOverflow(page);
});

test('V1 operator configuration is fresh, same-origin and contains no backend or secret', async ({
  request,
}) => {
  const response = await request.get('/app-config.json');
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toContain('no-store');
  const value = await response.json();
  expect(value).toEqual({
    schemaVersion: 1,
    transport: 'same-origin-bff',
    apiBaseUrl: '/api/client',
    deploymentId: expect.stringMatching(/^[a-f0-9]{16}$/),
  });
  expect(JSON.stringify(value)).not.toMatch(/8090|94\.184|token|secret|3457|3459/);
});

test('V1 a deployment change ends the old local session and clears only deployment-scoped drafts', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.goto('/personal/assistant');
  await expect(question(page)).toBeVisible();
  await question(page).fill('متن خصوصی حساب تست');
  await page.evaluate(() => {
    sessionStorage.setItem('makan:draft:deployment-check', 'private');
    sessionStorage.setItem('unrelated', 'keep');
    localStorage.setItem('makan-theme', 'dark');
  });
  const reset = page.waitForResponse(
    (r) => r.url().endsWith('/api/client/auth/reset-local-session') && r.status() === 204,
  );
  await page.route('**/app-config.json', async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    data.deploymentId = data.deploymentId === 'a'.repeat(16) ? 'b'.repeat(16) : 'a'.repeat(16);
    await route.fulfill({ response, json: data });
  });
  await page.reload();
  await reset;
  await expect(page.locator('#phone-number')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('makan:draft:deployment-check')))
    .toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('unrelated'))).toBe('keep');
  expect(await page.evaluate(() => localStorage.getItem('makan-theme'))).toBe('dark');
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((r: { path: string }) => r.path === '/api/v1/auth/logout'),
  ).toHaveLength(0);
});

test('V1 the English sample uses the real login with LTR and retains a native LTR phone field', async ({
  page,
  context,
}) => {
  await context.addCookies([{ name: 'makan-locale', value: 'en', url: origin }]);
  await page.goto('/enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { name: en.auth.welcome, exact: true })).toBeVisible();
  await expect(
    page.getByRole('textbox', { name: en.auth.phoneAccessibleLabel, exact: true }),
  ).toHaveAttribute('dir', 'ltr');
  await noOverflow(page);
});

test('V1 multiline chat expands, Enter adds a line, and draft plus navigation survive responsive and theme changes', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/messages/' + ids.chat);
  const field = page.locator('[data-ui="composer"] textarea');
  await expect(field).toBeVisible();
  const initial = (await field.boundingBox())!.height;
  await field.fill('خط اول\nخط دوم\nخط سوم');
  await expect.poll(async () => (await field.boundingBox())!.height).toBeGreaterThan(initial + 20);
  await field.press('End');
  await field.press('Enter');
  await expect(field).toHaveValue('خط اول\nخط دوم\nخط سوم\n');
  // The current compact-chat requirement gives the entire viewport to the room.
  await expect(page.locator('[data-navigation-presentation="dock"]')).toBeHidden();
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (r: { path: string; method: string }) =>
        r.path === `/api/v1/conversations/${ids.chat}/messages` && r.method === 'POST',
    ),
  ).toHaveLength(0);
  for (const width of [834, 1440, 390]) {
    await page.setViewportSize({
      width,
      height: width === 834 ? 1112 : width === 1440 ? 1000 : 844,
    });
    await expect(field).toHaveValue('خط اول\nخط دوم\nخط سوم\n');
    await noOverflow(page);
  }
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(field).toHaveValue('خط اول\nخط دوم\nخط سوم\n');
});

test('V1 prepared prompts fill a draft without generation and zero selected sources remain valid', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  await expect(question(page)).toBeVisible();
  await page.getByRole('button', { name: v103Ui.prompts, exact: true }).click();
  await page.locator('[data-assistant-prompts] button').first().click();
  await expect(question(page)).not.toHaveValue('');
  await page.getByRole('button', { name: v103Ui.openContext, exact: true }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('input[type="checkbox"]:checked')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(question(page)).not.toHaveValue('');
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((r: { path: string }) =>
      ['/api/v1/ai/chat', '/api/v1/ai/chat/stream'].includes(r.path),
    ),
  ).toHaveLength(0);
});

test('V1 the role page selects only a server workspace and preserves account conversation and assistant drafts', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  const session = await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  await question(page).fill('پیش‌نویس دستیار پیش از انتخاب آموزشگاه');
  const chat = await context.newPage();
  await chat.goto('/personal/messages/' + ids.chat);
  const draft = chat.getByRole('textbox', { name: 'متن پیام', exact: true });
  await draft.fill('پیش‌نویس گفتگوی حساب');
  const response = await context.request.get('/api/client/backend/api/v1/workspaces/me', {
    headers: { 'X-Makan-Context': session.revision },
  });
  const workspace = (await response.json()).find((row: { role: string }) => row.role === 'Student');
  expect(workspace).toBeTruthy();
  await page.goto('/personal/workspaces');
  await page
    .locator('[data-school-context-picker] button')
    .filter({ hasText: workspace.organizationName })
    .filter({ hasText: 'دانش‌آموز' })
    .click();
  await expect(page).toHaveURL(/\/personal\/education$/);
  const selected = await (await context.request.get('/api/client/session')).json();
  expect(selected.context.activeRole).toBe('Student');
  expect(selected.context.organizationId).toBe(workspace.organizationId);
  await expect(draft).toHaveValue('پیش‌نویس گفتگوی حساب');
  await page.goto('/personal/assistant');
  await expect(question(page)).toHaveValue('پیش‌نویس دستیار پیش از انتخاب آموزشگاه');
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (row: { path: string; method: string }) =>
        ['/api/v1/ai/chat', '/api/v1/ai/chat/stream'].includes(row.path) ||
        (row.method === 'POST' && row.path.endsWith('/messages')),
    ),
  ).toHaveLength(0);
});

test('V1 UI_MOCK activity filters use submission status, never a passed deadline as completion', async ({
  page,
  context,
}) => {
  await login(context, 'Student');
  await page.route('**/api/client/backend/api/v1/reports/student/assignments?*', async (route) => {
    const response = await route.fetch();
    const value = await response.json();
    const row = value.items[0];
    await route.fulfill({
      response,
      json: {
        ...value,
        totalCount: 3,
        items: [
          {
            ...row,
            assignmentId: ids.assignment,
            title: 'تحویل‌شدهٔ آزمایشی',
            submissionStatus: 'Submitted',
            dueAtUtc: '2099-12-01T12:00:00Z',
          },
          {
            ...row,
            assignmentId: '00000000-0000-4000-8000-000000001001',
            title: 'تمرین آیندهٔ آزمایشی',
            submissionStatus: 'Draft',
            dueAtUtc: '2099-12-01T12:00:00Z',
          },
          {
            ...row,
            assignmentId: '00000000-0000-4000-8000-000000001002',
            title: 'مهلت‌گذشتهٔ تحویل‌نشده',
            submissionStatus: 'Draft',
            dueAtUtc: '2020-01-01T12:00:00Z',
          },
        ],
      },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/education/assignments');
  const list = page.locator('[data-student-activities="assignments"]');
  await expect(list.locator('article')).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const lead = (await list.locator('[data-page-lead]').boundingBox())!;
  expect(Math.abs(lead.y - 92)).toBeLessThan(4);
  const action = (await list
    .getByRole('link', { name: fa.school.openAssignment, exact: true })
    .boundingBox())!;
  expect(Math.abs(action.width - 176)).toBeLessThan(4);
  expect(Math.abs(action.x - 12)).toBeLessThan(4);
  await list.getByRole('button', { name: fa.school.activityCompleted, exact: true }).click();
  await expect(list.locator('article')).toHaveCount(1);
  await expect(list.locator('article')).toContainText('تحویل‌شدهٔ آزمایشی');
  await list.getByRole('button', { name: fa.school.activityUpcoming, exact: true }).click();
  await expect(list.locator('article')).toHaveCount(1);
  await expect(list.locator('article')).toContainText('تمرین آیندهٔ آزمایشی');
});

test('V1 independent archive is confirmed, preserves the reason on a conflict, and uses the existing versioned endpoint', async ({
  page,
  context,
  request,
}) => {
  const seeded = await (await request.post(fixture + '/__test__/personal-class')).json();
  await login(context, 'Personal', false);
  await page.goto('/personal/extracurricular/classes/' + seeded.classId + '/archive');
  const trigger = page.getByRole('button', { name: fa.school.archiveClass, exact: true });
  await expect(trigger).toBeDisabled();
  const reason = page.getByRole('textbox', { name: fa.school.archiveReason, exact: true });
  await reason.fill('دلیل بایگانی برای آزمون محلی');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/archive', method: 'POST', status: 409, code: 'VERSION_CONFLICT' },
  });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: fa.common.confirm, exact: true }).click();
  await expect(dialog.getByRole('alert').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(reason).toHaveValue('دلیل بایگانی برای آزمون محلی');
  await trigger.click();
  await dialog.getByRole('button', { name: fa.common.confirm, exact: true }).click();
  await expect(page).toHaveURL(new RegExp('/classes/' + seeded.classId + '$'));
  const state = await (await request.get(fixture + '/__test__/state')).json();
  const writes = state.requests.filter(
    (row: { path: string; method: string }) =>
      row.path.endsWith('/archive') && row.method === 'POST',
  );
  expect(writes).toHaveLength(2);
  expect(
    writes.every(
      (row: { body: { expectedVersion?: string; reason?: string } }) =>
        typeof row.body.expectedVersion === 'string' &&
        row.body.reason === 'دلیل بایگانی برای آزمون محلی',
    ),
  ).toBe(true);
});

for (const theme of ['light', 'dark'] as const)
  test(`V1 archive confirmation keeps the native reference geometry and safe cancellation ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    const seeded = await (await request.post(fixture + '/__test__/personal-class')).json();
    await login(context, 'Personal', false);
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.goto('/personal/extracurricular/classes/' + seeded.classId + '/archive');
    const reason = page.getByRole('textbox', { name: fa.school.archiveReason, exact: true });
    await reason.fill('فقط بررسی پنجره؛ بایگانی انجام نمی‌شود');
    const trigger = page.getByRole('button', { name: fa.school.archiveClass, exact: true });
    for (const width of [390, 834, 1440]) {
      const height = width === 390 ? 844 : width === 834 ? 1112 : 1000;
      await page.setViewportSize({ width, height });
      await trigger.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await settleLayout(dialog);
      const rect = (await dialog.boundingBox())!;
      const expectedWidth = width === 390 ? 358 : 440;
      // Approved SYS05 page overrides: 538:1570 / 538:1556 / 538:1537.
      // All three native confirmation frames are 288 CSS px tall.
      const expectedHeight = 288;
      for (const [actual, expected] of [
        [rect.width, expectedWidth],
        [rect.height, expectedHeight],
        [rect.x, (width - expectedWidth) / 2],
        [rect.y, (height - expectedHeight) / 2],
      ])
        expect(Math.abs(actual - expected)).toBeLessThan(4);
      const confirm = dialog.getByRole('button', { name: fa.common.confirm, exact: true });
      const cancel = dialog.getByRole('button', { name: fa.common.cancel, exact: true });
      const primary = (await confirm.boundingBox())!,
        secondary = (await cancel.boundingBox())!;
      expect(Math.abs(primary.y - secondary.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(primary.width - secondary.width)).toBeLessThanOrEqual(1);
      expect(primary.x).toBeGreaterThan(secondary.x);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(reason).toHaveValue('فقط بررسی پنجره؛ بایگانی انجام نمی‌شود');
    }
    await page.setViewportSize({ width: 320, height: 420 });
    await page.evaluate(() => localStorage.setItem('makan-reading', 'large'));
    await page.reload();
    await expect(reason).toHaveValue('فقط بررسی پنجره؛ بایگانی انجام نمی‌شود');
    await trigger.click();
    const dialog = page.getByRole('dialog');
    const cancel = dialog.getByRole('button', { name: fa.common.cancel, exact: true });
    await cancel.scrollIntoViewIfNeeded();
    await expect(cancel).toBeInViewport();
    await noOverflow(page);
    await cancel.click();
    await expect(dialog).toHaveCount(0);
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { method: string; path: string }) => r.path.endsWith('/archive') && r.method === 'POST',
      ),
    ).toHaveLength(0);
  });

for (const theme of ['light', 'dark'] as const)
  test(`V1 profile stacks on tablet and uses the native desktop columns ${theme}`, async ({
    page,
    context,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await login(context, 'Student');
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.goto('/personal/profile');
    const summary = page.getByRole('link', { name: fa.profile.edit, exact: true });
    const details = page.getByRole('region', { name: 'مشخصات من', exact: true });
    for (const [width, height] of [
      [390, 844],
      [834, 1112],
      [1440, 1000],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      const expectedWidth = width === 390 ? 366 : width === 834 ? 698 : 564;
      await expect
        .poll(async () => Math.round((await summary.boundingBox())!.width))
        .toBe(expectedWidth);
      const first = (await summary.boundingBox())!,
        second = (await details.boundingBox())!;
      const inset = width === 390 ? 12 : 20;
      expect(Math.abs(first.x - inset)).toBeLessThan(4);
      expect(Math.abs(first.width - expectedWidth)).toBeLessThan(4);
      if (width < 1100) {
        expect(Math.abs(second.x - first.x)).toBeLessThan(4);
        expect(Math.abs(second.width - first.width)).toBeLessThan(4);
        expect(second.y).toBeGreaterThan(first.y + first.height);
      } else {
        expect(Math.abs(second.y - first.y)).toBeLessThan(4);
        expect(Math.abs(second.x - first.x - first.width - 20)).toBeLessThan(4);
      }
      await noOverflow(page);
    }
    await page.evaluate(() => localStorage.setItem('makan-reading', 'large'));
    await page.reload();
    expect(
      await summary
        .locator('span')
        .last()
        .evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
    ).toBe(30);
    await expect(summary.locator('p')).toHaveCSS('font-size', '32px');
    await noOverflow(page);
  });

for (const theme of ['light', 'dark'] as const)
  test(`V1 recipient actions share the reference responsive arrangement ${theme}`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Student', false);
    for (const route of ['/personal/messages/new', '/personal/contacts']) {
      await page.goto(route);
      const actions = [fa.messages.newGroup, fa.messages.newChannel, fa.messages.newContact].map(
        (name) =>
          page
            .getByRole('link', { name, exact: true })
            .or(page.getByRole('button', { name, exact: true })),
      );
      for (const [width, height] of [
        [390, 844],
        [834, 1112],
        [1440, 1000],
      ]) {
        await page.setViewportSize({ width, height });
        await expect(actions[0]).toBeVisible();
        await page.evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        const boxes = await Promise.all(
          actions.map(async (action) => (await action.boundingBox())!),
        );
        if (width < 1100) expect(boxes[1].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
        else {
          expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThan(1);
          expect(Math.abs(boxes[0].y - boxes[2].y)).toBeLessThan(1);
          expect(boxes[0].x).toBeGreaterThan(boxes[1].x);
        }
        await noOverflow(page);
      }
    }
  });

test('V1 the school class overview uses the native workspace width', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await login(context, 'Student');
  await page.goto('/personal/education/classes/' + ids.class);
  const lead = page.locator('[data-page-lead]');
  for (const [width, height, contentWidth] of [
    [390, 844, 366],
    [834, 1112, 698],
    [1440, 1000, 1148],
  ]) {
    await page.setViewportSize({ width, height });
    await expect.poll(async () => Math.round((await lead.boundingBox())!.width)).toBe(contentWidth);
    // WebPageHeader760:972 adds24px at>=768; the mobile64px header is unchanged.
    expect(Math.abs((await lead.boundingBox())!.y - (width === 390 ? 92 : 128))).toBeLessThan(4);
    await noOverflow(page);
  }
});

for (const theme of ['light', 'dark'] as const)
  for (const width of [320, 390, 600, 768, 834, 1024, 1280, 1440])
    test(`V1 core responsive shell ${width} ${theme}`, async ({ page, context, request }) => {
      await request.post(fixture + '/__test__/design');
      await login(context, 'Student');
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
      await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      for (const route of ['/personal/education', '/personal/messages', '/personal/assistant']) {
        await page.goto(route);
        if (route.endsWith('education'))
          await expect(page.locator('[data-school-events]')).toHaveAttribute('aria-busy', 'false');
        else if (route.endsWith('messages'))
          await expect(page.locator('[data-inbox-header]')).toBeVisible();
        else await expect(question(page)).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const labels = page
          .locator('[data-app-navigation]:visible')
          .first()
          .locator(':scope > a > span:last-child');
        await expect(labels).toHaveCount(5);
        for (const label of await labels.all())
          await expect(label).toHaveCSS('font-weight', width < 600 ? '400' : '600');
        await noOverflow(page);
      }
      expect(errors).toEqual([]);
    });

for (const width of [390, 834])
  test(`V1 the explicit sources link retains its drawer after layout measurement ${width}`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await login(context, 'Student', false);
    await page.setViewportSize({ width, height: width === 834 ? 1112 : 844 });
    await page.goto('/personal/assistant?tab=sources');
    const drawer = page.getByRole('dialog', { name: v103Ui.context, exact: true });
    await expect(drawer).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(async () => Math.round((await drawer.boundingBox())!.width))
      .toBe(width === 834 ? 380 : width - 24);
    const rect = (await drawer.boundingBox())!;
    expect(Math.abs(width - rect.x - rect.width - 12)).toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await question(page).fill('پیش‌نویس پس از بستن منابع');
    await expect(question(page)).toHaveValue('پیش‌نویس پس از بستن منابع');
    await noOverflow(page);
  });

for (const width of [320, 390, 430])
  test(`V1 auth 200 percent text remains scrollable and preserves the native phone ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 420 });
    await page.addInitScript(() => localStorage.setItem('makan-reading', 'large'));
    await page.goto('/enter');
    const phone = page.getByRole('textbox', { name: fa.auth.phoneAccessibleLabel, exact: true });
    await phone.fill('9120000101');
    await expect(page.locator('html')).toHaveAttribute('data-reading', 'large');
    expect(
      await page
        .locator('[data-auth-identity] h1')
        .evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
    ).toBe(48);
    const action = page.getByRole('button', { name: fa.auth.sendCode, exact: true });
    await action.scrollIntoViewIfNeeded();
    await expect(action).toBeInViewport();
    await expect(phone).toHaveValue('9120000101');
    await noOverflow(page);
  });

for (const width of [320, 390, 430])
  test(`V1 200 percent text and a short viewport ${width}`, async ({ page, context, request }) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await login(context, 'Student', false);
    await page.setViewportSize({ width, height: 520 });
    await page.addInitScript(() => localStorage.setItem('makan-reading', 'large'));
    await page.goto('/personal/assistant');
    await expect(question(page)).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-reading', 'large');
    await noOverflow(page);
    await question(page).fill('متن بلند فارسی با نام فایل Long_filename_2026.pdf\nخط بعدی');
    const composer = (await page.locator('[data-ui="composer"]').boundingBox())!;
    const nav = (await page.locator('[data-navigation-presentation="dock"]').boundingBox())!;
    expect(composer.y + composer.height).toBeLessThanOrEqual(nav.y + 1);
    const items = await page
      .locator('[data-navigation-presentation="dock"] a')
      .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().y));
    expect(new Set(items).size).toBe(2);
  });
