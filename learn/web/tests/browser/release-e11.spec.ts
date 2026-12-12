import { selectParentChild } from './parent-controls';
import { captureExactState } from './exact-state-capture';
import { test, expect, login, fixture, ids, origin } from './test';
const root = '/personal/education',
  attempt = '00000000-0000-4000-8000-000000000007',
  question = '00000000-0000-4000-8000-000000000008';

test('malformed JSON never reaches invitation acceptance as a nullable command', async ({
  context,
  request,
}) => {
  const session = await login(context, 'Parent', false);
  const path = '/api/v1/invitations/00000000-0000-4000-8000-000000001099/accept';
  const rejection = await context.request.post('/api/client/backend' + path, {
    headers: {
      Origin: origin,
      'X-Makan-Context': session.revision,
      'Content-Type': 'application/json',
    },
    data: Buffer.from('{'),
  });
  expect(rejection.status()).toBe(400);
  expect(await rejection.json()).toMatchObject({ code: 'REQUEST_INVALID' });
  const recorded = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(recorded.filter((entry: { path: string }) => entry.path === path)).toHaveLength(0);
});

test('background session checks do not cancel a foreground child selection', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Parent');
  await page.goto(root);
  await expect(page.locator('[data-v5-scene="MK-116"]')).toBeVisible();
  await page.waitForResponse(
    (r) => r.url().includes('/realtime/changes?') && new URL(r.url()).searchParams.has('cursor'),
  );
  let start!: () => void, release!: () => void;
  const started = new Promise<void>((r) => {
      start = r;
    }),
    blocked = new Promise<void>((r) => {
      release = r;
    });
  let foregroundRequests = 0;
  await page.route('**/api/client/session', async (route) => {
    foregroundRequests++;
    start();
    await blocked;
    await route.continue();
  });
  try {
    await selectParentChild(page, '00000000-0000-4000-8000-000000000501');
    await started;
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(foregroundRequests).toBe(1);
  } finally {
    release();
  }
  await expect(page.getByRole('heading', { name: 'سارا احمدی', exact: true })).toBeVisible();
});
test('account replay refreshes a school snapshot without navigation or a page polling timer', async ({
  page,
  context,
  request,
}) => {
  await login(context);
  await page.goto(root + '/classes');
  const classLink = page
    .locator(`main a[href="${root}/classes/${ids.class}"]`)
    .filter({ hasText: 'کلاس آزمایشی ریاضی با نام بلند' });
  await expect(classLink).toBeVisible();
  await page.waitForResponse(
    (r) => r.url().includes('/realtime/changes?') && new URL(r.url()).searchParams.has('cursor'),
  );
  let navigations = 0;
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame()) navigations++;
  });
  await request.post(fixture + '/__test__/replay-event', {
    data: {
      userId: '00000000-0000-4000-8000-000000000101',
      classTitle: 'کلاس تغییرکرده از رویداد',
    },
  });
  await expect(
    page
      .locator(`main a[href="${root}/classes/${ids.class}"]`)
      .filter({ hasText: 'کلاس تغییرکرده از رویداد' }),
  ).toBeVisible();
  expect(navigations).toBe(0);
});
test('a busy inbox resumes the same cursor after Retry-After while the school feed stays active', async ({
  page,
  context,
  request,
}) => {
  await login(context);
  const inbox: { cursor: string | null; at: number }[] = [];
  const schoolReads: number[] = [];
  page.on('response', (response) => {
    if (new URL(response.url()).pathname.endsWith('/realtime/changes') && response.ok()) {
      schoolReads.push(performance.now());
    }
  });
  await page.route('**/realtime/account-inbox/changes?**', async (route) => {
    inbox.push({
      cursor: new URL(route.request().url()).searchParams.get('cursor'),
      at: performance.now(),
    });
    if (inbox.length === 2) {
      const fault = await request.post(fixture + '/__test__/fault', {
        data: {
          method: 'GET',
          path: '/realtime/account-inbox/changes',
          status: 503,
          code: 'REALTIME_TEMPORARILY_UNAVAILABLE',
          retryAfter: 3,
        },
      });
      expect(fault.ok()).toBe(true);
    }
    await route.continue();
  });
  const unavailable = page.waitForResponse(
    (response) =>
      response.url().includes('/realtime/account-inbox/changes?') && response.status() === 503,
  );
  await page.goto('/personal/messages?list=1');
  const response = await unavailable;
  expect(response.headers()['retry-after']).toBe('3');
  expect(await response.json()).toMatchObject({ code: 'REALTIME_TEMPORARILY_UNAVAILABLE' });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect.poll(() => inbox.length).toBeGreaterThanOrEqual(3);
  expect(inbox[0].cursor).toBeNull();
  expect(inbox[1].cursor).toBeTruthy();
  expect(inbox[2].cursor).toBe(inbox[1].cursor);
  expect(inbox[2].at - inbox[1].at).toBeGreaterThanOrEqual(2950);
  expect(schoolReads.some((at) => at > inbox[1].at && at < inbox[2].at)).toBe(true);
});
test('exam file-only answer waits for Ready, enforces policy, handles conflict and downloads private bytes', async ({
  page,
  context,
  request,
  browser,
}) => {
  await request.post(fixture + '/__test__/exam-policy', {
    data: {
      attachmentsAllowed: true,
      textRequired: false,
      allowedContentTypes: ['application/pdf'],
      maximumCount: 1,
      maximumTotalBytes: 1024,
    },
  });
  await login(context);
  await page.goto(`${root}/exams/${ids.exam}`);
  await page.getByRole('button', { name: 'شروع آزمون', exact: true }).click();
  const input = page.getByLabel('انتخاب پیوست پاسخ آزمون', { exact: true });
  await input.setInputFiles({
    name: 'wrong.png',
    mimeType: 'image/png',
    buffer: Buffer.from('image'),
  });
  await expect(page.getByRole('main').getByRole('alert')).toContainText('نوع فایل');
  await request.post(fixture + '/__test__/next-file-status', { data: { status: 'Pending' } });
  await input.setInputFiles({
    name: 'answer.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-fixture'),
  });
  await expect(
    page.getByText('فایل در حال بررسی است؛ هنوز به پاسخ وصل نشده.', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'مرور پاسخ‌ها', exact: true }).click();
  await expect(page.getByRole('button', { name: 'ثبت نهایی آزمون', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'بازگشت به پاسخ‌ها', exact: true }).click();
  await request.post(fixture + '/__test__/ready-files');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/attachments', method: 'POST', status: 409 },
  });
  await page.getByRole('button', { name: 'بررسی وضعیت فایل', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'دریافت نسخهٔ جدید پاسخ', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'دریافت نسخهٔ جدید پاسخ', exact: true }).click();
  await page.getByRole('button', { name: 'بررسی و ثبت همین پیوست', exact: true }).click();
  const download = page.getByRole('button', { name: 'دریافت answer.pdf', exact: true });
  await expect(download).toBeVisible();
  const downloadEvent = page.waitForEvent('download');
  await download.click();
  expect((await downloadEvent).suggestedFilename()).toBe('answer.pdf');
  const parent = await browser.newContext({ baseURL: origin });
  try {
    const state = await login(parent, 'Parent');
    expect(
      (
        await parent.request.get(
          `${origin}/api/client/exam-files/not-a-file/content?attemptId=${attempt}&questionId=${question}`,
          { headers: { 'X-Makan-Context': state.revision } },
        )
      ).status(),
    ).toBe(404);
    const requests = (await (await request.get(fixture + '/__test__/state')).json()).requests;
    const fileId = requests.find(
      (r: { path: string; body?: { fileAssetId: string } }) =>
        r.path.endsWith('/attachments') && r.body?.fileAssetId,
    )?.body.fileAssetId;
    expect(fileId).toBeTruthy();
    expect(
      (
        await parent.request.get(
          `${origin}/api/client/exam-files/${fileId}/content?attemptId=${attempt}&questionId=${question}`,
          { headers: { 'X-Makan-Context': state.revision } },
        )
      ).status(),
    ).toBe(403);
  } finally {
    await parent.close();
  }
  await page.getByRole('button', { name: 'مرور پاسخ‌ها', exact: true }).click();
  await expect(page.getByRole('button', { name: 'ثبت نهایی آزمون', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'ثبت نهایی آزمون', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'آزمون ثبت نهایی شد', exact: true }),
  ).toBeVisible();
  await request.post(fixture + '/__test__/assessments');
  const teacher = await browser.newContext({ baseURL: origin });
  try {
    const state = await login(teacher, 'Teacher');
    expect(
      (
        await teacher.request.post(
          `${origin}/api/client/backend/api/v1/academic/exam-attempts/${attempt}/grading`,
          { headers: { Origin: origin, 'X-Makan-Context': state.revision } },
        )
      ).ok(),
    ).toBe(true);
    const p = await teacher.newPage();
    await p.goto(`${root}/exam-submissions/${attempt}/grading`);
    const received = p.waitForEvent('download');
    await p.getByRole('button', { name: 'دریافت answer.pdf', exact: true }).click();
    expect((await received).suggestedFilename()).toBe('answer.pdf');
  } finally {
    await teacher.close();
  }
});
test('personal commerce shows unknown usage honestly and an order never activates subscription', async ({
  page,
  context,
}) => {
  await login(context, 'Personal', false);
  await page.goto('/personal/subscription?view=plans');
  await page
    .getByRole('button', { name: /^بررسی پلن / })
    .first()
    .click();
  await expect(
    page.getByRole('heading', { name: 'اشتراک و مصرف شخصی', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('باقی‌مانده: هنوز گزارش نشده', { exact: true })).toBeVisible();
  await page
    .getByRole('combobox', { name: 'پلن', exact: true })
    .selectOption({ label: 'پلن آزمون محلی · ۱۰۰ تومان' });
  await page.getByRole('button', { name: 'دریافت برآورد هزینه', exact: true }).click();
  await captureExactState(page, ['MK-383']);

  await page.getByRole('button', { name: 'ساخت سفارش در انتظار پرداخت', exact: true }).click();
  await captureExactState(page, ['MK-454']);

  await page.getByRole('dialog').getByRole('button', { name: 'ثبت سفارش', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'سفارش ثبت شد', exact: true })).toBeVisible();
  await expect(page.getByText('بدون اشتراک', { exact: true })).toBeVisible();
  await expect(page.getByText(/وضعیت: در انتظار پرداخت/)).toBeVisible();
  await captureExactState(page, ['MK-384']);

  await page.goto('/personal/subscription?scope=organization');
  await expect(page.getByRole('main').getByRole('alert')).toContainText('این بخش برای تو باز نیست');
});
test('personal class invitation needs recipient acceptance and grants no organization role', async ({
  page,
  context,
  browser,
}) => {
  const session = await login(context, 'Teacher', false);
  // Existing legacy classes still support consent. Seed one through the isolated
  // fixture contract; the new formation UI correctly requires platform review.
  const created = await context.request.post(
    origin + '/api/client/backend/api/v1/personal-classes',
    {
      headers: { Origin: origin, 'X-Makan-Context': session.revision },
      data: { title: 'کلاس شخصی محلی', clientOperationId: crypto.randomUUID() },
    },
  );
  expect(created.status()).toBe(201);
  const cls = await created.json();
  const hostHeaders = { Origin: origin, 'X-Makan-Context': session.revision };
  const participantsUrl =
    origin + '/api/client/backend/api/v1/personal-classes/' + cls.id + '/participants';
  expect(
    await (await context.request.get(participantsUrl, { headers: hostHeaders })).json(),
  ).toHaveLength(0);
  const student = await browser.newContext({ baseURL: origin });
  try {
    const studentSession = await login(student, 'Student', false),
      studentHeaders = { Origin: origin, 'X-Makan-Context': studentSession.revision };
    const invited = await context.request.post(
      origin + '/api/client/backend/api/v1/personal-classes/' + cls.id + '/invitations',
      {
        headers: hostHeaders,
        data: { destinationUserId: studentSession.user.id, clientOperationId: crypto.randomUUID() },
      },
    );
    expect(invited.status()).toBe(201);
    const invitation = await invited.json();
    expect(invitation.accepted).toBe(false);
    expect(
      await (await context.request.get(participantsUrl, { headers: hostHeaders })).json(),
    ).toHaveLength(0);
    const accepted = await student.request.post(
      origin +
        '/api/client/backend/api/v1/personal-classes/invitations/' +
        invitation.id +
        '/accept',
      { headers: studentHeaders },
    );
    expect(accepted.ok()).toBe(true);
    const state = await (await student.request.get('/api/client/session')).json();
    expect(state.context.workspaceType).toBe('Personal');
    expect(state.context.activeRole).toBeNull();
    const participants = await (
      await context.request.get(participantsUrl, { headers: hostHeaders })
    ).json();
    expect(participants).toHaveLength(1);
    expect(participants[0].studentUserId).toBe(studentSession.user.id);
    expect(participants[0].active).toBe(true);
    expect(
      (
        await context.request.delete(participantsUrl + '/' + participants[0].id, {
          headers: hostHeaders,
          data: { expectedVersion: cls.version, reason: 'پایان عضویت آزمایشی' },
        })
      ).ok(),
    ).toBe(true);
    const archived = await context.request.post(
      origin + '/api/client/backend/api/v1/personal-classes/' + cls.id + '/archive',
      { headers: hostHeaders, data: { expectedVersion: cls.version, reason: 'بایگانی آزمایشی' } },
    );
    expect(archived.ok()).toBe(true);
    expect((await archived.json()).archived).toBe(true);
  } finally {
    await student.close();
  }
  // The user retired this destination; the underlying consent contract remains compatible.
  await page.goto('/personal/classes/' + cls.id);
  await expect(page).toHaveURL(/\/personal\/extracurricular$/);
  await page.goto('/personal/classes');
  await expect(page).toHaveURL(/\/personal\/extracurricular$/);
});
