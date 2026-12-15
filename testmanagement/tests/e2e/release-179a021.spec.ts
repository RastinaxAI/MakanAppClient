import { test, expect, type Page } from '@playwright/test';

const backend = `http://127.0.0.1:${process.env.MAKAN_MOCK_PORT ?? '4100'}`;
const id = '00000000-0000-4000-8000-000000000001';
const terms = '/api/admin/v1/terms';
const school = '/api/admin/v1/school-applications/' + id;
const personal = '/api/admin/v1/personal-class-requests/' + id;

async function control(body: Record<string, unknown>) {
  const response = await fetch(backend + '/__control', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  expect(response.ok).toBe(true);
}
async function inspect() {
  return (await (await fetch(backend + '/__inspect')).json()) as {
    readQueries: string[];
    schoolVersion: number;
    events: { path: string; method: string; body: Record<string, unknown> | null }[];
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
async function headers(page: Page) {
  const session = await (await page.request.get('/api/session')).json();
  return { Origin: new URL(page.url()).origin, 'X-Makan-Context': session.revision };
}

const timestamp = '2026-12-14T12:00:00.000Z';
function submission(n: number) {
  return {
    id,
    action: 'Submitted',
    reason: 'ارسال درخواست برای بررسی',
    occurredAtUtc: timestamp,
    actorUserId: id,
    hasSubmittedSnapshot: true,
    revision: {
      requestId: id,
      revisionNumber: n,
      submittedByUserId: id,
      submittedAtUtc: timestamp,
      details: {
        title: `عنوان نسخه ارسالی ${n}`,
        purpose: 'آموزش کامپیوتر',
        description: null,
        suggestedCapacity: 12,
        suggestedManagerUserId: null,
        suggestedTeacherUserId: null,
        rules: 'حضور منظم در کلاس',
      },
    },
  };
}
const legacy = {
  id: '00000000-0000-4000-8000-000000000020',
  action: 'NeedsChanges',
  reason: 'درخواست اصلاح قبلی',
  occurredAtUtc: timestamp,
  actorUserId: id,
  hasSubmittedSnapshot: false,
  revision: null,
};

test.beforeEach(async () => control({ reset: true }));

test('loads, creates and publishes a terms version using only the admin contract', async ({
  page,
}) => {
  await login(page);
  await page.getByText('سایر بخش‌های مدیریت', { exact: true }).click();
  await page.getByRole('link', { name: 'شرایط استفاده و حریم خصوصی', exact: true }).click();
  await expect(page).toHaveURL('/admin/terms');
  await expect(page.getByText('نسخه‌ای در این صفحه نیست', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ایجاد پیش‌نویس شرایط', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('نسخه شرایط استفاده', { exact: true }).fill('terms-179a021');
  await dialog.getByLabel('نسخه حریم خصوصی', { exact: true }).fill('privacy-179a021');
  await dialog.getByLabel('متن شرایط استفاده', { exact: true }).fill('متن آزمایشی شرایط\nبند دوم');
  await dialog.getByLabel('متن حریم خصوصی', { exact: true }).fill('متن آزمایشی حریم خصوصی');
  await dialog.getByLabel('زمان اجرا', { exact: true }).fill('2030-01-02T10:30');
  await dialog.getByRole('button', { name: 'ایجاد پیش‌نویس شرایط', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { name: 'شرایط استفاده terms-179a021' })).toBeVisible();
  await page.getByText('مشاهدهٔ متن شرایط استفاده و حریم خصوصی', { exact: true }).click();
  await expect(page.getByText('متن آزمایشی شرایط بند دوم', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'انتشار همین نسخه', exact: true }).click();
  await dialog.getByRole('button', { name: 'انتشار همین نسخه', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'انتشار همین نسخه', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'صفحه بعد', exact: true }).click();
  await expect(page).toHaveURL('/admin/terms?page=2');
  await expect(page.getByText('نسخه‌ای در این صفحه نیست', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'صفحه بعد', exact: true })).toBeDisabled();
  const result = await inspect();
  expect(result.readQueries).toContain(terms + '?page=2');
  const writes = result.events.filter((event) => event.path.startsWith(terms));
  expect(writes).toHaveLength(2);
  expect(writes[0]).toMatchObject({
    method: 'POST',
    path: terms,
    body: {
      termsVersion: 'terms-179a021',
      privacyVersion: 'privacy-179a021',
      termsText: 'متن آزمایشی شرایط\nبند دوم',
      privacyText: 'متن آزمایشی حریم خصوصی',
      effectiveAtUtc: expect.stringMatching(/^2030-01-02T.*Z$/),
    },
  });
  expect(writes[1].path).toMatch(/\/terms\/[\da-f-]{36}\/publish$/);
  expect(writes[1].body).toBeNull();
});

test('reviews the exact submitted revision, preserves input on conflict and marks legacy history', async ({
  page,
}) => {
  await control({
    personalDraftTitle: 'عنوان جاری ویرایش‌شده',
    personalLatestSubmittedRevisionNumber: 2,
    personalHistory: [legacy, submission(2)],
  });
  await login(page);
  await page.goto('/admin/personal-class-requests/' + id + '?tab=history');
  await page.locator('summary[aria-label="جزئیات ردیف NeedsChanges"]').click();
  await expect(
    page.getByText('نسخهٔ ارسالی این رویداد در دسترس نیست.', { exact: true }),
  ).toBeVisible();
  await page.getByLabel('توضیح', { exact: true }).fill('دلیل تصمیم برای محتوای ارسالی');
  await page.getByRole('button', { name: 'بازبینی تصمیم', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('عنوان نسخه ارسالی 2', { exact: true })).toBeVisible();
  await expect(dialog.getByText('حضور منظم در کلاس', { exact: true })).toBeVisible();
  await expect(dialog).not.toContainText('عنوان جاری ویرایش‌شده');
  await control({
    personalVersion: 'AAAAAAAAAAI=',
    personalLatestSubmittedRevisionNumber: 3,
    personalHistory: [
      ...Array.from({ length: 30 }, (_, i) => ({
        ...legacy,
        id: `00000000-0000-4000-8000-${String(i + 100).padStart(12, '0')}`,
      })),
      submission(3),
    ],
  });
  await dialog.getByRole('button', { name: 'ثبت تصمیم بررسی', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'ثبت تصمیم بررسی', exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'دریافت وضعیت تازه و حفظ ورودی', exact: true }).click();
  await expect(dialog.getByText('عنوان نسخه ارسالی 3', { exact: true })).toBeVisible();
  await expect(dialog.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'دلیل تصمیم برای محتوای ارسالی',
  );
  await dialog.getByRole('button', { name: 'ثبت تصمیم بررسی', exact: true }).click();
  await expect(dialog).toBeHidden();
  const result = await inspect();
  expect(result.readQueries).toContain(personal + '/history?page=2&pageSize=30');
  expect(
    result.events
      .filter((event) => event.path === personal + '/review')
      .map((event) => event.body?.expectedVersion),
  ).toEqual(['AAAAAAAAAAE=', 'AAAAAAAAAAI=']);
});

test('read permission alone never opens class review history or free school setup', async ({
  page,
}) => {
  await control({
    schoolStatus: 'Approved',
    platformPermissions: [
      'platform.access',
      'platform.personal_classes.read',
      'platform.school_applications.read',
      'platform.school_applications.review',
    ],
  });
  await login(page);
  await page.goto('/admin/personal-class-requests/' + id);
  await page.locator('.operational-details>summary').click();
  await expect(page.getByRole('link', { name: 'سوابق تصمیم‌ها', exact: true })).toHaveCount(0);
  const h = await headers(page);
  expect(
    (await page.request.get('/api/backend' + personal + '/history', { headers: h })).status(),
  ).toBe(403);
  await page.goto('/admin/school-applications/' + id);
  await expect(page.getByRole('heading', { name: 'بررسی درخواست آموزشگاه' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'تأیید مدیر اولیه', exact: true })).toHaveCount(0);
  expect(
    (
      await page.request.post('/api/backend' + school + '/initial-manager/confirm', {
        headers: h,
        data: {
          expectedVersion: 1,
          initialManagerUserId: id,
          clientOperationId: id,
          reason: 'تست دسترسی',
        },
      })
    ).status(),
  ).toBe(403);
  expect((await inspect()).events).toEqual([]);
});

test('confirms the school manager and replays free setup with the same operation ID', async ({
  page,
}) => {
  await control({
    schoolStatus: 'Approved',
    schoolSetupResponseLost: true,
    platformPermissions: [
      'platform.access',
      'platform.school_applications.read',
      'platform.school_applications.review',
      'platform.provisioning.manage',
      'platform.organizations.read',
    ],
  });
  await login(page);
  await page.goto('/admin/school-applications/' + id);
  await expect(page.getByText('پرونده تأیید شده و مرحلهٔ بررسی پایان یافته است.')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'راه‌اندازی رایگان آموزشگاه', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'تأیید مدیر اولیه', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('مدیر اولیه', { exact: true }).fill(id);
  await dialog
    .getByLabel('دلیل این اقدام', { exact: true })
    .fill('مدیر اولیه با بررسی پرونده تأیید شد');
  await dialog.getByRole('button', { name: 'تأیید مدیر اولیه', exact: true }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'راه‌اندازی رایگان آموزشگاه', exact: true }).click();
  await dialog
    .getByLabel('دلیل این اقدام', { exact: true })
    .fill('راه‌اندازی آموزشگاه آزمایشی تأیید شد');
  const setup = dialog.getByRole('button', { name: 'راه‌اندازی رایگان آموزشگاه', exact: true });
  await setup.click();
  await expect(dialog.getByText(/اطلاعات این تلاش برای پیگیری نتیجه ثابت مانده‌اند/)).toBeVisible();
  await setup.click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole('button', { name: 'راه‌اندازی رایگان آموزشگاه', exact: true }),
  ).toHaveCount(0);
  await page.locator('.operational-details>summary').click();
  await expect(page.getByRole('link', { name: 'پرونده سازمان ثبت‌شده' })).toBeVisible();
  const result = await inspect();
  expect(result.schoolVersion).toBe(3);
  const writes = result.events.filter((event) => event.path.startsWith(school));
  expect(writes.map((event) => event.path)).toEqual([
    school + '/initial-manager/confirm',
    school + '/provisioning/retry',
    school + '/provisioning/retry',
  ]);
  expect(writes[0].body).toMatchObject({ initialManagerUserId: id, expectedVersion: 1 });
  expect(writes[1].body).toMatchObject({
    clientOperationId: expect.stringMatching(/^[\da-f-]{36}$/),
    expectedVersion: 2,
  });
  expect(writes[2].body).toEqual(writes[1].body);
  expect(result.events.some((event) => /\/orders|\/quote|\/payments/.test(event.path))).toBe(false);
});

test('a read-only reviewer sees the permission notice only while the case is actionable', async ({
  page,
}) => {
  await control({
    schoolStatus: 'UnderReview',
    platformPermissions: ['platform.access', 'platform.school_applications.read'],
  });
  await login(page);
  await page.goto('/admin/school-applications/' + id);
  const decision = page.getByLabel('تصمیم پیشنهادی', { exact: true });
  const permissionNotice = page.getByText('حساب شما مجوز ثبت تصمیم در این مرحله را ندارد.');
  await expect(permissionNotice).toBeVisible();
  await expect(decision).toBeDisabled();
  await expect(decision).toHaveAccessibleDescription(
    'حساب شما مجوز ثبت تصمیم در این مرحله را ندارد.',
  );
  await expect(page.getByRole('button', { name: 'بازبینی تصمیم', exact: true })).toHaveCount(0);
  await control({ schoolStatus: 'Rejected' });
  await page.reload();
  await expect(page.getByText('پرونده رد شده و مرحلهٔ بررسی پایان یافته است.')).toBeVisible();
  await expect(permissionNotice).toHaveCount(0);
  await expect(decision).toBeDisabled();
  expect((await inspect()).events).toEqual([]);
});
