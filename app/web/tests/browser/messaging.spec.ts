import { test, expect, login, ids, origin, fixture } from './test';
import * as fa from '../../src/content/fa';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
test('two isolated accounts exchange messages and update recipient inbox without reload', async ({
  browser,
}) => {
  const a = await browser.newContext({ baseURL: origin }),
    b = await browser.newContext({ baseURL: origin });
  try {
    await login(a, 'Student', false);
    await login(b, 'Teacher', false);
    const sender = await a.newPage(),
      receiver = await b.newPage();
    await receiver.goto('/personal/messages');
    await sender.goto('/personal/messages/' + ids.chat);
    await sender
      .getByRole('textbox', { name: 'متن پیام', exact: true })
      .fill('سلام آزمایشی از دانشجو');
    await sender.getByRole('button', { name: 'ارسال پیام', exact: true }).click();
    const inbox = receiver.getByLabel('فهرست گفتگوها', { exact: true });
    await expect(inbox.getByText('سلام آزمایشی از دانشجو', { exact: true })).toBeVisible();
    await inbox.getByRole('link').filter({ hasText: 'سلام آزمایشی از دانشجو' }).click();
    await receiver
      .getByRole('textbox', { name: 'متن پیام', exact: true })
      .fill('پاسخ آزمایشی استاد');
    await receiver.getByRole('button', { name: 'ارسال پیام', exact: true }).click();
    await expect(
      sender
        .getByLabel('پیام‌های گفتگو', { exact: true })
        .getByText('پاسخ آزمایشی استاد', { exact: true }),
    ).toBeVisible();
  } finally {
    await a.close();
    await b.close();
  }
});
for (const role of ['Parent', 'Manager'])
  test(`${role} cannot read a Student private conversation through the BFF`, async ({
    context,
    page,
  }) => {
    const state = await login(context, role, false);
    const r = await context.request.get(
      origin + `/api/client/backend/api/v1/conversations/${ids.chat}/messages?limit=30`,
      { headers: { 'X-Makan-Context': state.revision } },
    );
    expect(r.status()).toBe(404);
    await page.goto('/personal/messages/' + ids.chat);
    await expect(page.getByRole('textbox', { name: 'متن پیام' })).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText('PRIVATE EVALUATOR NOTE');
  });

for (const [width, theme, type] of [
  [390, 'light', 'pdf'],
  [834, 'dark', 'png'],
  [1440, 'light', 'jpeg'],
  [320, 'dark', 'pdf'],
] as const)
  test(`ac9a239 owner media review survives reload and approval sends the same file once ${width} ${theme} ${type}`, async ({
    page,
    context,
    request,
    browser,
  }) => {
    await request.post(fixture + '/__test__/media-review', { data: { enabled: true } });
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    const session = await login(context, 'Student', false);
    await page.setViewportSize({
      width,
      height: width === 834 ? 1112 : width === 1440 ? 1000 : 844,
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/personal/messages/' + ids.chat);
    const caption = width === 390 ? 'متن چندخطی همراه فایل\nخط دوم برای حفظ پیش‌نویس' : '';
    if (caption) await page.getByRole('textbox', { name: 'متن پیام', exact: true }).fill(caption);
    const name = `پیوست-آزمایشی-${width}.${type === 'jpeg' ? 'jpg' : type}`;
    const buffer =
      type === 'pdf'
        ? Buffer.from('%PDF-1.7\n1 0 obj<</Type/Catalog>>endobj\n%%EOF')
        : type === 'png'
          ? await readFile('public/messaging/classic-wallpaper.png')
          : Buffer.from(
              await page.evaluate(() => {
                const c = document.createElement('canvas');
                c.width = c.height = 12;
                c.getContext('2d')!.fillRect(0, 0, 12, 12);
                return c.toDataURL('image/jpeg').split(',')[1];
              }),
              'base64',
            );
    await page.getByLabel(fa.text_02cc50e960a7, { exact: true }).setInputFiles({
      name,
      mimeType: `application/${type === 'pdf' ? 'pdf' : 'octet-stream'}`,
      buffer,
      ...(type !== 'pdf' ? { mimeType: 'image/' + type } : {}),
    });
    const sheet = page.getByRole('dialog', { name: fa.text_4314e718c6d3, exact: true });
    await sheet.getByRole('button', { name: 'ارسال ۱ پیوست', exact: true }).click();
    const review = page.locator('[data-messaging-review]');
    await expect(review).toContainText(fa.messagingMediaReview.pending);
    await expect(
      review.getByRole('button', { name: fa.messagingMediaReview.resend, exact: true }),
    ).toBeDisabled();
    await page.reload();
    await expect(review).toContainText(fa.messagingMediaReview.pending);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    if (caption) await expect(page.getByText(caption, { exact: true })).toBeVisible();
    const states = await (
      await request.post(fixture + '/__test__/media-review', { data: {} })
    ).json();
    const fileId = states.files[0].id;
    const receiver = await browser.newContext({ baseURL: origin });
    try {
      const peerSession = await login(receiver, 'Teacher', false);
      const privateStatus = await receiver.request.get(
        `/api/client/files/${fileId}/messaging-review?conversationId=${ids.chat}`,
        { headers: { 'X-Makan-Context': peerSession.revision } },
      );
      expect(privateStatus.status()).toBe(403);
      await mkdir('test-results/ac9a239', { recursive: true });
      await page.screenshot({ path: `test-results/ac9a239/pending-${width}-${theme}.png` });
      await request.post(fixture + '/__test__/media-review', {
        data: { state: 'Approved', fileId },
      });
      const before = (await (await request.get(fixture + '/__test__/state')).json()).requests;
      expect(
        before.filter(
          (r: { method: string; path: string }) =>
            r.method === 'POST' && r.path.endsWith('/messages'),
        ),
      ).toHaveLength(1);
      await review
        .getByRole('button', { name: fa.messagingMediaReview.check, exact: true })
        .click();
      await expect(review).toContainText(fa.messagingMediaReview.approved);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      await page.screenshot({ path: `test-results/ac9a239/approved-${width}-${theme}.png` });
      await review
        .getByRole('button', { name: fa.messagingMediaReview.resend, exact: true })
        .click();
      await expect(review).toHaveCount(0);
      await expect
        .poll(
          async () =>
            (
              (await (await request.get(fixture + '/__test__/state')).json()).requests as {
                method: string;
                path: string;
              }[]
            ).filter((r) => r.method === 'POST' && r.path.endsWith('/messages')).length,
        )
        .toBe(2);
      const history = await (
        await context.request.get(
          `/api/client/backend/api/v1/conversations/${ids.chat}/messages?limit=30`,
          { headers: { 'X-Makan-Context': session.revision } },
        )
      ).json();
      const after = (await (await request.get(fixture + '/__test__/state')).json()).requests;
      const sends = after.filter(
        (r: { method: string; path: string }) =>
          r.method === 'POST' && r.path.endsWith('/messages'),
      );
      expect(sends).toHaveLength(2);
      expect(sends[0].body.clientMessageId).toBe(sends[1].body.clientMessageId);
      expect(sends[1].body.attachmentIds).toEqual([fileId]);
      expect(sends[1].body.text).toBe(caption || null);
      expect(
        history.messages.filter(
          (row: { clientMessageId: string }) =>
            row.clientMessageId === sends[1].body.clientMessageId,
        ),
      ).toHaveLength(1);
      expect(
        after.filter(
          (r: { method: string; path: string }) =>
            r.method === 'POST' && r.path === '/api/v1/files',
        ),
      ).toHaveLength(1);
      const download = await receiver.request.get(
        `/api/client/files/${fileId}/content?conversationId=${ids.chat}`,
        { headers: { 'X-Makan-Context': peerSession.revision } },
      );
      expect(download.status()).toBe(200);
      expect(await download.body()).toEqual(buffer);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      expect(errors).toEqual([]);
      await page.screenshot({ path: `test-results/ac9a239/sent-${width}-${theme}.png` });
      await writeFile(
        `test-results/ac9a239/${width}-${theme}.json`,
        JSON.stringify({
          build: (await readFile('.next/BUILD_ID', 'utf8')).trim(),
          synthetic: true,
          width,
          theme,
          fileType: type,
          ownerReview: true,
          receiverPrivateReview: privateStatus.status(),
          receiverDownload: download.status(),
          uploadCount: 1,
          sendAttempts: 2,
          storedMessages: 1,
          user: session.user.id,
        }),
      );
    } finally {
      await receiver.close();
    }
  });

test('ac9a239 rejected media never becomes retryable or reuploads after a review refresh', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/media-review', { data: { enabled: true } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/messages/' + ids.chat);
  await page.getByLabel(fa.text_02cc50e960a7, { exact: true }).setInputFiles({
    name: 'بررسی.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7\n%%EOF'),
  });
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ارسال ۱ پیوست', exact: true })
    .click();
  const review = page.locator('[data-messaging-review]');
  await expect(review).toContainText(fa.messagingMediaReview.pending);
  await request.post(fixture + '/__test__/media-review', { data: { state: 'Rejected' } });
  await review.getByRole('button', { name: fa.messagingMediaReview.check, exact: true }).click();
  await expect(review).toContainText(fa.messagingMediaReview.rejected);
  await expect(
    review.getByRole('button', { name: fa.messagingMediaReview.resend, exact: true }),
  ).toBeDisabled();
  await page.reload();
  await expect(review).toContainText(fa.messagingMediaReview.rejected);
  const requests = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(
    requests.filter(
      (r: { method: string; path: string }) => r.method === 'POST' && r.path.endsWith('/messages'),
    ),
  ).toHaveLength(1);
  expect(
    requests.filter(
      (r: { method: string; path: string }) => r.method === 'POST' && r.path === '/api/v1/files',
    ),
  ).toHaveLength(1);
  await page.screenshot({ path: 'test-results/ac9a239/rejected-mobile.png' });
});

test('ac9a239 a failed private review read keeps the uploaded asset and prevents an unverified send', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/media-review', { data: { enabled: true } });
  await login(context, 'Student', false);
  await page.goto('/personal/messages/' + ids.chat);
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/messaging-review', method: 'GET', status: 503 },
  });
  await page.getByLabel(fa.text_02cc50e960a7, { exact: true }).setInputFiles({
    name: 'retained.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7\n%%EOF'),
  });
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'ارسال ۱ پیوست', exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog).toContainText('retained.pdf');
  let requests = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(
    requests.filter(
      (r: { method: string; path: string }) => r.method === 'POST' && r.path.endsWith('/messages'),
    ),
  ).toHaveLength(0);
  await dialog.getByRole('button', { name: 'ارسال ۱ پیوست', exact: true }).click();
  await expect(page.locator('[data-messaging-review]')).toContainText(
    fa.messagingMediaReview.pending,
  );
  requests = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(
    requests.filter(
      (r: { method: string; path: string }) => r.method === 'POST' && r.path === '/api/v1/files',
    ),
  ).toHaveLength(1);
});

test('ac9a239 a failed refresh never reuses a cached approval to enable sending', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/media-review', { data: { enabled: true } });
  await login(context, 'Student', false);
  await page.goto('/personal/messages/' + ids.chat);
  await page.getByLabel(fa.text_02cc50e960a7, { exact: true }).setInputFiles({
    name: 'approved-before-outage.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7\n%%EOF'),
  });
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ارسال ۱ پیوست', exact: true })
    .click();
  const review = page.locator('[data-messaging-review]');
  await expect(review).toContainText(fa.messagingMediaReview.pending);
  await request.post(fixture + '/__test__/media-review', { data: { state: 'Approved' } });
  const refresh = review.getByRole('button', { name: fa.messagingMediaReview.check, exact: true });
  const send = review.getByRole('button', { name: fa.messagingMediaReview.resend, exact: true });
  await refresh.click();
  await expect(send).toBeEnabled();
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/messaging-review', method: 'GET', status: 503 },
  });
  await refresh.click();
  await expect(review.getByRole('alert')).toHaveText(fa.messagingMediaReview.unavailable);
  await expect(send).toBeDisabled();
  await expect(review).not.toContainText(fa.messagingMediaReview.approved);
  const requests = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(
    requests.filter(
      (r: { method: string; path: string }) => r.method === 'POST' && r.path.endsWith('/messages'),
    ),
  ).toHaveLength(1);
  await refresh.click();
  await expect(review).toContainText(fa.messagingMediaReview.approved);
  await expect(send).toBeEnabled();
});

test('ac9a239 every attachment needs approval and a mixed pending batch cannot be sent', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/media-review', { data: { enabled: true } });
  await login(context, 'Student', false);
  await page.goto('/personal/messages/' + ids.chat);
  await page.getByLabel(fa.text_02cc50e960a7, { exact: true }).setInputFiles(
    ['one.pdf', 'two.pdf'].map((name) => ({
      name,
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.7\n%%EOF'),
    })),
  );
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ارسال ۲ پیوست', exact: true })
    .click();
  const review = page.locator('[data-messaging-review]');
  await expect(review.getByRole('status')).toHaveCount(2);
  const files = (
    await (await request.post(fixture + '/__test__/media-review', { data: {} })).json()
  ).files;
  await request.post(fixture + '/__test__/media-review', {
    data: { state: 'Approved', fileId: files[0].id },
  });
  await review.getByRole('button', { name: fa.messagingMediaReview.check, exact: true }).click();
  await expect(review).toContainText(fa.messagingMediaReview.approved);
  await expect(review).toContainText(fa.messagingMediaReview.pending);
  await expect(
    review.getByRole('button', { name: fa.messagingMediaReview.resend, exact: true }),
  ).toBeDisabled();
});

test('ac9a239 age metadata and an unenforced subscription do not create product gates', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.route('**/api/client/backend/api/v1/me/messaging-status', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      json: {
        ...(await response.json()),
        verificationStatus: 'Unverified',
        effectiveAgeCategory: 'Minor',
      },
    });
  });
  await page.goto('/personal/messages/new?kind=groups');
  await expect(
    page.getByRole('textbox', { name: fa.text_0e1567f71aa6, exact: true }),
  ).toBeEnabled();
  await page.route('**/api/client/backend/api/v1/commerce/personal/subscription', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      json: { ...(await response.json()), enforcementEnabled: false },
    });
  });
  await page.goto('/personal/subscription');
  await expect(
    page.getByRole('status').filter({ hasText: fa.messagingMediaReview.openAccess }),
  ).toBeVisible();
  await page.goto('/personal/assistant');
  await expect(page.locator('[data-assistant-unmetered]')).toBeVisible();
  await page
    .getByRole('textbox', { name: 'سؤال از دستیار', exact: true })
    .fill('پرسش ایزوله بدون نیاز به خرید');
  await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
  await expect(page.locator('[data-assistant-result]')).toBeVisible();
  await expect(page.getByRole('link', { name: /اعتبار|خرید اشتراک/ })).toHaveCount(0);
});

test('ac9a239 a lost review response cannot bypass pending review through generic outbox retry', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/media-review', { data: { enabled: true } });
  await login(context, 'Student', false);
  await page.goto('/personal/messages/' + ids.chat);
  await page.route(
    `**/api/client/backend/api/v1/conversations/${ids.chat}/messages`,
    async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      const response = await route.fetch();
      await route.fulfill({ response, status: 503, json: { code: 'MESSAGE_SAFETY_UNAVAILABLE' } });
    },
  );
  await page.getByLabel(fa.text_02cc50e960a7, { exact: true }).setInputFiles({
    name: 'uncertain.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7\n%%EOF'),
  });
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ارسال ۱ پیوست', exact: true })
    .click();
  const retry = page.getByRole('button', { name: fa.text_c46b279861d2, exact: true });
  await expect(retry).toBeEnabled();
  await retry.click();
  await expect(page.locator('[data-messaging-review]')).toContainText(
    fa.messagingMediaReview.pending,
  );
  const calls = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(
    calls.filter(
      (r: { method: string; path: string }) => r.method === 'POST' && r.path.endsWith('/messages'),
    ),
  ).toHaveLength(1);
});
