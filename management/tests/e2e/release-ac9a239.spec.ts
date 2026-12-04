import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
const id = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000099';
const base = '/api/admin/v1/moderation/cases/' + id;
async function control(data: Record<string, unknown>) {
  expect(
    (
      await fetch('http://127.0.0.1:4100/__control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    ).ok,
  ).toBe(true);
}
async function inspect() {
  return (await (await fetch('http://127.0.0.1:4100/__inspect')).json()) as {
    reads: string[];
    events: { path: string; body: Record<string, unknown> }[];
    mediaFileAssetId: string;
    mediaReviewState: string;
    moderationActions: { type: string }[];
  };
}
async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel('شماره همراه', { exact: true }).fill('09120000000');
  await page.getByRole('button', { name: 'دریافت کد ورود', exact: true }).click();
  await page.getByLabel('کد ورود', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'تأیید و ورود', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('مدیریت پلتفرم ماکان');
}
async function open(page: Page) {
  await page.goto('/admin/moderation/' + id);
  await expect(page.getByRole('heading', { name: 'بررسی دستی رسانه', exact: true })).toBeVisible();
}
async function headers(page: Page) {
  const state = await (await page.request.get('/api/session')).json();
  return { Origin: new URL(page.url()).origin, 'X-Makan-Context': state.revision };
}
async function decision(page: Page, title = 'تأیید رسانه') {
  await page.getByRole('button', { name: title, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByLabel('دلیل این اقدام', { exact: true })
    .fill('بررسی شواهد همین فایل و ثبت تصمیم مجاز');
  return dialog;
}
test.beforeEach(async () =>
  control({
    reset: true,
    moderationSource: 'MediaReview',
    moderationStatus: 'InReview',
    moderationReviewerId: id,
  }),
);

test('starts a media case and approves the same file once, retaining an authoritative action trail', async ({
  page,
}) => {
  await control({ moderationStatus: 'Pending', moderationReviewerId: null });
  await login(page);
  await page.goto('/admin/moderation');
  await expect(page.getByText('بررسی رسانه', { exact: true })).toBeVisible();
  await open(page);
  await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByLabel('دلیل این اقدام', { exact: true }).fill('آغاز بررسی فایل رسانه');
  await dialog.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeEnabled();
  const file = (await inspect()).mediaFileAssetId;
  dialog = await decision(page);
  await expect(dialog.getByRole('note', { name: 'هدف و پیامد اقدام' })).toContainText(file);
  await expect(dialog.getByRole('combobox')).toHaveCount(0);
  const response = page.waitForResponse(
    (r) => r.url().endsWith(base + '/actions') && r.request().method() === 'POST',
  );
  await control({ delay: 250 });
  await dialog.getByRole('button', { name: 'تأیید رسانه', exact: true }).dblclick();
  const result = await (await response).json();
  expect(result.mediaReview).toMatchObject({
    fileAssetId: file,
    state: 'Approved',
    attachmentAllowed: true,
  });
  expect(result.actions.at(-1).type).toBe('MediaApproved');
  await expect(dialog).toHaveCount(0);
  const state = await inspect();
  expect(state.events.filter((e) => e.path === base + '/actions')).toHaveLength(1);
  expect(state.mediaFileAssetId).toBe(file);
  expect(state.events.some((e) => e.path === '/api/v1/files')).toBe(false);
  await page.reload();
  await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeDisabled();
});

test('rejects media with the published action and keeps the same attachment blocked', async ({
  page,
}) => {
  await login(page);
  await open(page);
  const file = (await inspect()).mediaFileAssetId;
  const dialog = await decision(page, 'رد رسانه');
  const response = page.waitForResponse(
    (r) => r.url().endsWith(base + '/actions') && r.request().method() === 'POST',
  );
  await dialog.getByRole('button', { name: 'رد رسانه', exact: true }).click();
  expect((await (await response).json()).mediaReview).toMatchObject({
    fileAssetId: file,
    state: 'Rejected',
    attachmentAllowed: false,
  });
  await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeDisabled();
  expect((await inspect()).moderationActions.at(-1)?.type).toBe('MediaRejected');
});

test('review permission alone cannot decide media or discover media decisions in generic actions', async ({
  page,
}) => {
  await control({ platformPermissions: ['platform.access', 'platform.moderation.review'] });
  await login(page);
  await open(page);
  await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toHaveCount(0);
  const h = await headers(page);
  for (const action of ['MediaApproved', 'MediaRejected']) {
    const result = await page.request.post('/api/backend' + base + '/actions', {
      headers: h,
      data: {
        expectedVersion: 'opaque-case-v1',
        reason: 'نباید ارسال شود',
        action,
        restrictedUntilUtc: null,
      },
    });
    expect(result.status()).toBe(403);
  }
  expect((await inspect()).events).toHaveLength(0);
  await page.getByRole('button', { name: 'ثبت اقدام', exact: true }).click();
  expect(
    await page.getByRole('dialog').getByRole('combobox').locator('option').allTextContents(),
  ).not.toContain('رسانه تأیید شد');
  await page.getByRole('dialog').getByRole('button', { name: 'بستن', exact: true }).click();
  const ordinary = await page.request.post('/api/backend' + base + '/actions', {
    headers: h,
    data: {
      expectedVersion: 'opaque-case-v1',
      reason: 'اقدام معمول با مجوز رسیدگی',
      action: 'Warned',
      restrictedUntilUtc: null,
    },
  });
  expect(ordinary.status()).toBe(200);
});

for (const situation of ['self', 'another-reviewer'] as const)
  test(`blocks ${situation} both in the decision UI and in the authoritative backend`, async ({
    page,
  }) => {
    await control(situation === 'self' ? { mediaOwnerId: id } : { moderationReviewerId: other });
    await login(page);
    await open(page);
    await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeDisabled();
    const result = await page.request.post('/api/backend' + base + '/actions', {
      headers: await headers(page),
      data: {
        expectedVersion: 'opaque-case-v1',
        reason: 'تصمیم غیرمجاز',
        action: 'MediaApproved',
        restrictedUntilUtc: null,
      },
    });
    expect(result.status()).toBe(403);
    expect((await inspect()).mediaReviewState).toBe('PendingReview');
  });

test('preserves reason on 412 and sends the fresh case version only after explicit reload', async ({
  page,
}) => {
  await login(page);
  await open(page);
  const dialog = await decision(page);
  await control({ moderationVersion: 'opaque-media-updated' });
  await dialog.getByRole('button', { name: 'تأیید رسانه', exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'بررسی شواهد همین فایل و ثبت تصمیم مجاز',
  );
  await expect(dialog.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeDisabled();
  expect((await inspect()).mediaReviewState).toBe('PendingReview');
  await dialog.getByRole('button', { name: /دریافت.*تازه و حفظ ورودی/ }).click();
  await expect(dialog.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeEnabled();
  await dialog.getByRole('button', { name: 'تأیید رسانه', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const actions = (await inspect()).events.filter((e) => e.path === base + '/actions');
  expect(actions.map((e) => e.body.expectedVersion)).toEqual([
    'opaque-case-v1',
    'opaque-media-updated',
  ]);
});

test('a changed file snapshot stays a conflict rather than becoming an automatic approval', async ({
  page,
}) => {
  await login(page);
  await open(page);
  const dialog = await decision(page);
  await control({ mediaSnapshotValid: false });
  await dialog.getByRole('button', { name: 'تأیید رسانه', exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeDisabled();
  expect((await inspect()).mediaReviewState).toBe('PendingReview');
  expect((await inspect()).events.filter((e) => e.path === base + '/actions')).toHaveLength(1);
});

test('closing a generic case never fabricates a media approval', async ({ page }) => {
  await login(page);
  await open(page);
  await page.getByRole('button', { name: 'حل پرونده', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByLabel('دلیل این اقدام', { exact: true })
    .fill('بستن پرونده بدون تصمیم تأیید محتوا');
  await dialog.getByRole('button', { name: 'حل پرونده', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect((await inspect()).mediaReviewState).toBe('PendingReview');
  await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeDisabled();
});

test('loads private evidence only on click, preserves its MIME, clears the preview, and redacts provider snapshots', async ({
  page,
}) => {
  await login(page);
  await open(page);
  const file = (await inspect()).mediaFileAssetId;
  expect((await inspect()).reads.filter((p) => p.includes('/evidence/files/'))).toHaveLength(0);
  const data = await page.request.get('/api/backend' + base, { headers: await headers(page) });
  expect(await data.text()).not.toContain('INTERNAL_PROVIDER_ONLY');
  const response = page.waitForResponse((r) => r.url().endsWith('/evidence/files/' + file));
  await page.getByRole('button', { name: 'پیش‌نمایش رسانه', exact: true }).click();
  const result = await response;
  expect(result.headers()['content-type']).toBe('image/png');
  expect(result.headers()['x-content-type-options']).toBe('nosniff');
  expect(result.headers()['cache-control']).toContain('no-store');
  const img = page.getByRole('img', { name: 'مدرک پرونده: review-image.png' });
  await expect(img).toBeVisible();
  await expect
    .poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  expect(await img.getAttribute('src')).toMatch(/^blob:/);
  await page.getByRole('button', { name: 'بستن پیش‌نمایش', exact: true }).click();
  await expect(img).toHaveCount(0);
  expect(
    (
      await page.request.get('/api/backend' + base + '/evidence/files/' + other, {
        headers: await headers(page),
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await page.request.get('/api/backend/api/v1/files/' + file + '/messaging-review', {
        headers: await headers(page),
      })
    ).status(),
  ).toBe(404);
});

for (const failure of ['json', 'denied', 'mismatch'] as const)
  test(`evidence ${failure} never produces an inline preview`, async ({ page }) => {
    await control(
      failure === 'json'
        ? { evidenceJson: true }
        : failure === 'denied'
          ? { evidenceDenied: true }
          : { evidenceResponseType: 'text/html' },
    );
    await login(page);
    await open(page);
    await page.getByRole('button', { name: 'پیش‌نمایش رسانه', exact: true }).click();
    await expect(page.locator('.moderation-evidence').getByRole('alert')).toBeVisible();
    await expect(page.getByRole('img', { name: 'مدرک پرونده: review-image.png' })).toHaveCount(0);
  });

test('age and commercial records do not become gates, while review and resource permissions stay independent', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/users/' + id + '?tab=security');
  await expect(
    page.getByRole('heading', { name: 'اطلاعات سنی و ارتباطی (فقط سوابق)', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/دسترسی فعلی پیام‌رسانی، فایل یا هوش مصنوعی را قفل نمی‌کند/),
  ).toBeVisible();
  await page.goto('/admin/users/' + id + '?tab=commercial');
  await expect(page.getByText(/اشتراک، پلن و سهمیه تجاری شرط استفاده/)).toBeVisible();
  await expect(page.getByText(/سهمیه‌ها و هشدارهای این بخش فقط اطلاعات مدیریتی‌اند/)).toBeVisible();
  await page.goto('/admin/organizations/00000000-0000-4000-8000-000000000002?tab=overview');
  await expect(page.getByText('اعتبار اشتراک', { exact: true })).toHaveCount(0);
  await expect(
    page.getByText(/اشتراک و سهمیه در این انتشار شرط آماده‌بودن قابلیت‌های عادی نیستند/),
  ).toBeVisible();
  await open(page);
  await expect(page.getByRole('button', { name: 'تأیید رسانه', exact: true })).toBeEnabled();
});

test('manual media evidence and decision confirmations fit desktop and 320px screens', async ({
  page,
}) => {
  await login(page);
  await fs.mkdir('maintenance/generated/integration-ac9a239', { recursive: true });
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 960 });
    await open(page);
    await page.getByRole('button', { name: 'پیش‌نمایش رسانه', exact: true }).click();
    await expect(page.getByRole('img', { name: 'مدرک پرونده: review-image.png' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width + 1,
    );
    await page.screenshot({
      path: `maintenance/generated/integration-ac9a239/media-${width}.png`,
      fullPage: true,
    });
    const dialog = await decision(page);
    await expect(dialog.getByRole('note', { name: 'هدف و پیامد اقدام' })).toContainText(
      'بارگذاری تازه لازم نیست',
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width + 1,
    );
    await page.screenshot({
      path: `maintenance/generated/integration-ac9a239/decision-${width}.png`,
      fullPage: true,
    });
    await dialog.getByRole('button', { name: 'بستن', exact: true }).click();
  }
});
