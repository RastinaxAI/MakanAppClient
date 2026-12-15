import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs/promises';

const id = '00000000-0000-4000-8000-000000000001';
const classId = '00000000-0000-4000-8000-000000000006';
const school = '/api/admin/v1/school-applications/' + id;
const support = '/api/admin/v1/support/tickets/' + id;
const control = async (body: Record<string, unknown>) => {
  const response = await fetch('http://127.0.0.1:4100/__control', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  expect(response.ok).toBe(true);
};
async function inspect() {
  return (await (await fetch('http://127.0.0.1:4100/__inspect')).json()) as {
    reads: string[];
    readQueries: string[];
    events: { path: string; method: string; body: Record<string, unknown> }[];
    supportStatus: string;
    supportMessages: { body: string }[];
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
function panel(page: Page, title: string) {
  return page
    .locator('.panel')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) });
}
test.beforeEach(async () => control({ reset: true }));

test('school applications use total pagination and real review versions without paid provisioning', async ({
  page,
}) => {
  await control({ schoolTotal: 61 });
  await login(page);
  await page.goto('/admin/school-applications');
  await expect(page.getByText('۶۱ مورد در مجموع', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'صفحه بعد', exact: true }).click();
  await expect
    .poll(async () =>
      (await inspect()).readQueries.some((path) => path.includes('/school-applications?page=2')),
    )
    .toBe(true);
  await page.getByRole('link', { name: /آموزشگاه آزمایشی سپهر/ }).click();
  const decision = page.getByLabel('تصمیم پیشنهادی', { exact: true });
  await expect(decision.locator('option')).toHaveCount(1);
  await expect(decision).toHaveValue('UnderReview');
  await page.getByLabel('دلیل', { exact: true }).fill('دلیل اولیه آزمون پرونده');
  await page.getByRole('button', { name: 'بازبینی تصمیم', exact: true }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByLabel('بازخورد برای متقاضی', { exact: true }).fill('مدارک در حال بررسی است.');
  await dialog.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await decision.selectOption('Approved');
  await page.getByLabel('دلیل', { exact: true }).fill('دلیل اولیه آزمون پرونده');
  await page.getByRole('button', { name: 'بازبینی تصمیم', exact: true }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByLabel('بازخورد برای متقاضی', { exact: true }).fill('پرونده تأیید شد.');
  await dialog.getByRole('button', { name: 'تأیید پرونده', exact: true }).click();
  await expect(
    dialog.getByText('برای تأیید پرونده، حساب مدیر اولیه را انتخاب کنید.'),
  ).toBeVisible();
  expect((await inspect()).events.some((event) => event.path === school + '/decisions')).toBe(
    false,
  );
  await dialog.getByRole('button', { name: 'مدیر اولیه', exact: true }).click();
  await dialog.locator('.entity-option').first().click();
  await dialog.getByRole('button', { name: 'تأیید پرونده', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByText('پرونده تأیید شده و مرحلهٔ بررسی پایان یافته است.')).toBeVisible();
  await expect(decision).toBeDisabled();
  await expect(page.getByRole('button', { name: 'بازبینی تصمیم', exact: true })).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'راه‌اندازی رایگان آموزشگاه', exact: true }),
  ).toBeVisible();
  const events = (await inspect()).events.filter((event) => event.path.startsWith(school));
  expect(
    events.map((event) => [event.path, event.body.expectedVersion, event.body.decision]),
  ).toEqual([
    [school + '/review', 1, null],
    [school + '/decisions', 2, 'Approved'],
  ]);
  expect(events.some((event) => /confirm|retry|quote|orders/.test(event.path))).toBe(false);
  expect(events[1].body.initialManagerUserId).toBe(id);
  await page.locator('.operational-details>summary').click();
  await page.getByRole('link', { name: 'سوابق پرونده', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'تاریخچه پرونده', exact: true })).toBeVisible();
});

test('school decision conflicts keep feedback and require an explicit fresh version', async ({
  page,
}) => {
  await control({ schoolStatus: 'UnderReview' });
  await login(page);
  await page.goto('/admin/school-applications/' + id);
  await page.getByLabel('تصمیم پیشنهادی', { exact: true }).selectOption('NeedsChanges');
  await page.getByLabel('دلیل', { exact: true }).fill('دلیل اولیه آزمون پرونده');
  await page.getByRole('button', { name: 'بازبینی تصمیم', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByLabel('بازخورد برای متقاضی', { exact: true })
    .fill('لطفاً مدرک تحصیلی را تکمیل کنید.');
  await control({ schoolVersion: 8 });
  await dialog.getByRole('button', { name: 'درخواست اصلاح', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'درخواست اصلاح', exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'دریافت نسخه تازه و حفظ ورودی', exact: true }).click();
  await expect(dialog.getByLabel('بازخورد برای متقاضی', { exact: true })).toHaveValue(
    'لطفاً مدرک تحصیلی را تکمیل کنید.',
  );
  await dialog.getByRole('button', { name: 'درخواست اصلاح', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByText('پرونده منتظر ارسال دوبارهٔ متقاضی است.')).toBeVisible();
  const events = (await inspect()).events.filter((event) => event.path.endsWith('/decisions'));
  expect(events.map((event) => event.body.expectedVersion)).toEqual([1, 8]);
  expect(events[0].body.clientOperationId).not.toBe(events[1].body.clientOperationId);
});

test('historical school revisions stay read-only and failed details remain errors', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/school-applications/' + id);
  await page.locator('.operational-details>summary').click();
  await page.getByLabel('شماره بازبینی', { exact: true }).fill('1');
  await page.getByRole('button', { name: 'مشاهده بازبینی', exact: true }).click();
  await expect(page.getByText(/مشاهدهٔ بازبینی/)).toBeVisible();
  await expect(page.getByLabel('تصمیم پیشنهادی', { exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'بازبینی تصمیم', exact: true })).toHaveCount(0);
  await control({ failPath: school, failMethod: 'GET', status: 404 });
  await page.getByRole('button', { name: 'نسخه جاری', exact: true }).click();
  await page.reload();
  await expect(page.locator('main [role="alert"]')).toContainText('در دسترس نیست');
});

test('support catches up messages using the returned version and posts a versioned reply', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/support');
  await page.getByRole('link', { name: /پیگیری دسترسی آموزشگاه/ }).click();
  await expect(page.getByText('پیام پشتیبانی 1', { exact: true })).toBeVisible();
  await expect(page.getByText('پیام پشتیبانی 3', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'ادامه پیام‌ها', exact: true }).click();
  await expect(page.getByText('پیام پشتیبانی 3', { exact: true })).toBeVisible();
  expect((await inspect()).readQueries).toContain(support + '?afterMessageVersion=2');
  await page.getByRole('button', { name: 'پاسخ به تیکت', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('متن پیام', { exact: true }).fill('پاسخ کارشناس به تیکت');
  await dialog.getByRole('button', { name: 'پاسخ به تیکت', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByText('پاسخ کارشناس به تیکت', { exact: true })).toBeVisible();
  const event = (await inspect()).events.find((event) => event.path === support + '/messages');
  expect(event?.body).toMatchObject({
    expectedVersion: 3,
    body: 'پاسخ کارشناس به تیکت',
    fileAssetIds: [],
  });
  expect(event?.body.clientOperationId).toMatch(/^[0-9a-f-]{36}$/);
});

test('uncertain support retry preserves identical intent and reply does not reopen a resolved ticket', async ({
  page,
}) => {
  await control({ supportStatus: 'Resolved', supportPageSize: 100 });
  await login(page);
  await page.goto('/admin/support/' + id);
  await page.getByRole('button', { name: 'پاسخ به تیکت', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('متن پیام', { exact: true }).fill('توضیح تکمیلی روی پرونده حل‌شده');
  await control({
    failPath: support + '/messages',
    failMethod: 'POST',
    status: 503,
    errorOnce: true,
  });
  await dialog.getByRole('button', { name: 'پاسخ به تیکت', exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel('متن پیام', { exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'بستن', exact: true }).click();
  await page.getByRole('button', { name: 'پاسخ به تیکت', exact: true }).click();
  await expect(dialog.getByLabel('متن پیام', { exact: true })).toHaveValue(
    'توضیح تکمیلی روی پرونده حل‌شده',
  );
  await expect(dialog.getByLabel('متن پیام', { exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'پاسخ به تیکت', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  const state = await inspect();
  const events = state.events.filter((event) => event.path === support + '/messages');
  expect(events).toHaveLength(2);
  expect(events[0].body).toEqual(events[1].body);
  expect(state.supportStatus).toBe('Resolved');
  expect(
    state.supportMessages.filter((message) => message.body === events[0].body.body),
  ).toHaveLength(1);
  await expect(page.getByText(/پاسخ جدید به معنی بازگشایی آن نیست/)).toBeVisible();
});

test('support and school management require both independent permissions and respect read-only users', async ({
  page,
}) => {
  await control({
    platformPermissions: [
      'platform.access',
      'platform.support.read',
      'platform.school_applications.read',
    ],
  });
  await login(page);
  await page.goto('/admin/support/' + id);
  await expect(page.locator('h1')).toHaveText('پیگیری دسترسی آموزشگاه');
  await expect(page.getByRole('button', { name: 'پاسخ به تیکت', exact: true })).toHaveCount(0);
  const h = await headers(page);
  expect(
    (
      await page.request.post('/api/backend' + support + '/messages', {
        headers: h,
        data: { clientOperationId: id, expectedVersion: 3, body: 'unauthorized' },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await page.request.post('/api/backend' + school + '/decisions', {
        headers: h,
        data: { clientOperationId: id, expectedVersion: 1, decision: 'Approved' },
      })
    ).status(),
  ).toBe(403);
  await control({
    platformPermissions: [
      'platform.access',
      'platform.support.manage',
      'platform.school_applications.review',
    ],
  });
  await page.reload();
  await expect(page.locator('main [role="alert"]')).toContainText('دسترسی محدود است');
  await expect(
    page.locator('.sidebar').getByRole('link', { name: 'تیکت‌ها', exact: true }),
  ).toHaveCount(0);
  expect(
    (await inspect()).events.filter(
      (event) => event.path.includes('/support/') || event.path.startsWith(school),
    ),
  ).toHaveLength(0);
});

test('deferred operations cannot be invoked through the proxy even with every management permission', async ({
  page,
}) => {
  await control({
    platformPermissions: [
      'platform.access',
      'platform.provisioning.manage',
      'platform.school_applications.read',
      'platform.school_applications.review',
      'platform.personal_classes.academic_permissions.manage',
      'platform.privacy_requests.read',
      'platform.privacy_requests.manage',
    ],
  });
  await login(page);
  const h = await headers(page);
  const cases = [
    ['POST', '/api/v1/notifications/devices/web-push', 'PUSH_DEFERRED'],
    [
      'PUT',
      `/api/admin/v1/personal-classes/${classId}/academic-permissions/${id}`,
      'PERSONAL_CLASS_ACADEMICS_DEFERRED',
    ],
    [
      'POST',
      '/api/admin/v1/privacy/deletion-requests/' + id + '/retry',
      'ACCOUNT_DELETION_EXECUTION_DISABLED',
    ],
  ];
  for (const [method, path, code] of cases) {
    const response = await page.request.fetch('/api/backend' + path, {
      method,
      headers: h,
      data: {},
    });
    expect(response.status(), path).toBe(422);
    expect((await response.json()).code).toBe(code);
  }
  expect((await inspect()).events).toHaveLength(0);
});

test('AI has no commercial remaining counter while other resource quotas remain visible', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/commerce?tab=contracts');
  await page.getByRole('button', { name: 'کاربر صاحب قرارداد', exact: true }).click();
  await page.getByRole('button', { name: /کاربر آزمایشی/ }).click();
  const quotas = panel(page, 'سهمیه‌ها و مصرف');
  await expect(quotas.getByText('فضای ذخیره‌سازی', { exact: true })).toBeVisible();
  await expect(quotas.getByText('درخواست متنی هوش مصنوعی', { exact: true })).toHaveCount(0);
  await expect(quotas).toContainText('بدون سهمیه تجاری فعال است');
});

test('notification targets reauthorize each click and never navigate raw URLs or concealed resources', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/account?tab=notifications');
  const button = page.getByRole('button', { name: 'مشاهده مقصد اعلان', exact: true });
  await control({
    notificationTarget: {
      kind: 'SupportTicket',
      resourceId: id,
      apiRoute: 'https://external.invalid',
      requiredOrganizationId: null,
    },
  });
  await button.click();
  await expect(page.getByText(/مقصد این اعلان در محدوده مجاز/)).toBeVisible();
  await control({ failPath: '/target', failMethod: 'GET', status: 404, errorOnce: true });
  await button.click();
  await expect(page.locator('main [role="alert"]')).toContainText('در دسترس نیست');
  await expect(page).toHaveURL(/\/admin\/account\?tab=notifications$/);
  await control({ notificationTarget: null });
  await button.click();
  await expect(page).toHaveURL('/admin/support/' + id);
  expect((await inspect()).reads.filter((path) => path.endsWith('/target'))).toHaveLength(3);
});

test('profile bio is plain text and server rejects values over 500 characters before forwarding', async ({
  page,
}) => {
  await login(page);
  const h = await headers(page);
  const data = {
    firstName: 'مدیر',
    lastName: 'آزمایشی',
    displayName: 'مدیر آزمایشی',
    username: 'test.admin',
    bio: 'x'.repeat(501),
  };
  expect(
    (await page.request.patch('/api/backend/api/v1/me/profile', { headers: h, data })).status(),
  ).toBe(400);
  expect((await inspect()).events).toHaveLength(0);
  await page.goto('/admin/account');
  await page.getByRole('button', { name: 'ویرایش پروفایل مجاز', exact: true }).click();
  const bio = page
    .getByRole('dialog')
    .getByLabel('معرفی کوتاه (حداکثر ۵۰۰ نویسه)', { exact: true });
  await expect(bio).toHaveAttribute('maxlength', '500');
  await bio.fill('<b>معرفی حساب</b>');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ویرایش پروفایل مجاز', exact: true })
    .click();
  await expect(page.getByText('<b>معرفی حساب</b>', { exact: true })).toBeVisible();
});

test('new admin details and forms fit desktop and narrow screens with execution disabled', async ({
  page,
}) => {
  await login(page);
  const dir = 'maintenance/generated/integration-484e448';
  await fs.mkdir(dir, { recursive: true });
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of ['school-applications', 'support', 'privacy']) {
      await page.goto('/admin/' + section + '/' + id);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('main [role="alert"]')).toHaveCount(0);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
        .toBe(true);
      await page.screenshot({ path: `${dir}/${section}-${width}.png`, fullPage: true });
      if (section === 'school-applications' || section === 'support') {
        const action = section === 'support' ? 'پاسخ به تیکت' : 'بازبینی تصمیم';
        if (section === 'school-applications')
          await page.getByLabel('دلیل', { exact: true }).fill('بررسی اندازهٔ فرم');
        await page.getByRole('button', { name: action, exact: true }).click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await expect
          .poll(() => dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1))
          .toBe(true);
        await page.screenshot({ path: `${dir}/${section}-form-${width}.png`, fullPage: true });
        await dialog.getByRole('button', { name: 'بستن', exact: true }).click();
      }
    }
    await expect(page.getByRole('button', { name: /حذف حساب|اجرای حذف|تلاش مجدد/ })).toHaveCount(0);
    await expect(page.getByText(/اجرای حذف حساب در این انتشار غیرفعال است/)).toBeVisible();
  }
});
