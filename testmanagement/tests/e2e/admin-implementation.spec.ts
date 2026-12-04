import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
const id = '00000000-0000-4000-8000-000000000001',
  other = '00000000-0000-4000-8000-000000000099';
const root = '/api/admin/v1/school-applications';
const folder = 'reports/admin-redesign-20261203/actual';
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
  return await (await fetch('http://127.0.0.1:4100/__inspect')).json();
}
async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel('شماره همراه', { exact: true }).fill('09120000000');
  await page.getByRole('button', { name: 'دریافت کد ورود', exact: true }).click();
  await page.getByLabel('کد ورود', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'تأیید و ورود', exact: true }).click();
  await expect(page.locator('main h1')).toHaveText('مدیریت پلتفرم ماکان');
}
async function ready(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('main .skeleton-wrap')).toHaveCount(0);
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
}
const records = () =>
  Object.fromEntries(
    [
      [id, 'آموزشگاه آزمایشی سپهر'],
      [other, 'آموزشگاه دوم سپهر'],
    ].map(([key, name]) => [key, { name, status: 'Submitted', version: 1, history: [] }]),
  );
async function openSchoolDecision(page: Page, decision: string, reason: string) {
  await page.getByLabel('تصمیم پیشنهادی', { exact: true }).selectOption(decision);
  await page.getByLabel('دلیل', { exact: true }).fill(reason);
  await page.getByRole('button', { name: 'بازبینی تصمیم', exact: true }).click();
  return page.getByRole('dialog');
}
test.beforeEach(() => control({ reset: true }));

test('two independent cases preserve filtered queue, selection, page, scroll, audit and browser back', async ({
  page,
}) => {
  await control({ schoolRecords: records() });
  await login(page);
  await page.setViewportSize({ width: 390, height: 600 });
  const queue = '/admin/requests?kind=school&q=سپهر&page=2&pageSize=1';
  await page.goto(queue);
  await ready(page);
  await expect(page.getByRole('link', { name: /آموزشگاه دوم سپهر/ })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 120));
  const scroll = await page.evaluate(() => window.scrollY);
  await page.getByRole('link', { name: /آموزشگاه دوم سپهر/ }).click();
  await expect(page).toHaveURL(new RegExp('/school-applications/' + other));
  const dialog = await openSchoolDecision(page, 'NeedsChanges', 'تکمیل مدارک پروندهٔ دوم');
  await expect(dialog).toContainText(other);
  await dialog.getByRole('button', { name: 'درخواست اصلاح', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await page.locator('.operational-details>summary').click();
  await page.getByRole('link', { name: 'سوابق پرونده', exact: true }).click();
  await expect(page.locator('.staff-records')).toContainText('نیازمند اصلاح');
  await page.locator('.staff-record-extra>summary').click();
  await expect(page.locator('.staff-records')).toContainText('تکمیل مدارک پروندهٔ دوم');
  await page.getByRole('link', { name: 'رخدادهای حسابرسی همین پرونده', exact: true }).click();
  await expect(page).toHaveURL(new RegExp('targetId=' + other));
  await expect(page.locator('.staff-record')).toHaveCount(1);
  await page.locator('.staff-record-extra>summary').click();
  await expect(page.locator('.staff-records')).toContainText(other);
  await expect(page.locator('.staff-records')).toContainText('تکمیل مدارک پروندهٔ دوم');
  await page.goBack();
  await page.getByRole('link', { name: 'بازگشت به فهرست', exact: true }).click();
  await expect(page).toHaveURL(/kind=school.*q=.*page=2.*pageSize=1/);
  await expect(page.locator('#record-' + other)).toBeFocused();
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - scroll)).toBeLessThanOrEqual(2);
  const state = await inspect();
  expect(state.schoolRecords[id].status).toBe('Submitted');
  expect(state.schoolRecords[other].status).toBe('NeedsChanges');
  expect(state.schoolAudit).toHaveLength(1);
  expect(state.schoolAudit[0].targetId).toBe(other);
  await page.goto('/admin/requests?kind=school&status=Submitted&page=1&pageSize=1');
  await page.getByRole('link', { name: /آموزشگاه آزمایشی سپهر/ }).click();
  await expect(page).toHaveURL(new RegExp('/school-applications/' + id));
  await page.goBack();
  await expect(page).toHaveURL(/kind=school.*status=Submitted.*page=1.*pageSize=1/);
  await expect(page.locator('#record-' + id)).toBeFocused();
  expect(
    (await inspect()).readQueries
      .filter((p: string) => p.startsWith(root + '?'))
      .every((p: string) => !p.includes('q=')),
  ).toBe(true);
});

test('version conflict preserves operator feedback and only retries against a fresh server version', async ({
  page,
}) => {
  await control({ schoolRecords: records() });
  await login(page);
  await page.goto('/admin/school-applications/' + id);
  const dialog = await openSchoolDecision(page, 'Approved', 'تأیید با مدارک بررسی‌شده');
  const fresh = records();
  fresh[id].version = 8;
  await control({ schoolRecords: fresh });
  await dialog.getByRole('button', { name: 'تأیید پرونده', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'تأیید پرونده', exact: true })).toBeDisabled();
  await expect(dialog.getByLabel('بازخورد برای متقاضی', { exact: true })).toHaveValue(
    'تأیید با مدارک بررسی‌شده',
  );
  await dialog.getByRole('button', { name: 'دریافت نسخه تازه و حفظ ورودی', exact: true }).click();
  await dialog.getByRole('button', { name: 'تأیید پرونده', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  const events = (await inspect()).events.filter((e: { path: string }) =>
    e.path.endsWith('/decisions'),
  );
  expect(events.map((e: { body: { expectedVersion: number } }) => e.body.expectedVersion)).toEqual([
    1, 8,
  ]);
  expect(events[0].body.clientOperationId).not.toBe(events[1].body.clientOperationId);
  expect((await inspect()).schoolAudit).toHaveLength(1);
});

test('view-only staff can open a direct case but cannot send decisions; revoked permission and expired session are enforced by BFF', async ({
  page,
}) => {
  await control({
    platformPermissions: ['platform.access', 'platform.school_applications.read'],
    schoolRecords: records(),
  });
  await login(page);
  await page.goto('/admin/school-applications/' + other);
  await ready(page);
  await expect(page.getByRole('button', { name: 'بازبینی تصمیم', exact: true })).toHaveCount(0);
  await expect(page.getByLabel('تصمیم پیشنهادی', { exact: true })).toBeDisabled();
  let session = await (await page.request.get('/api/session')).json();
  const denied = await page.request.post('/api/backend' + root + '/' + other + '/decisions', {
    headers: { Origin: new URL(page.url()).origin, 'X-Makan-Context': session.revision },
    data: {
      clientOperationId: crypto.randomUUID(),
      expectedVersion: 1,
      decision: 'Approved',
      applicantFeedback: 'دلیل تست',
    },
  });
  expect(denied.status()).toBe(403);
  await control({ platformPermissions: ['platform.access'] });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'دسترسی محدود است', exact: true })).toBeVisible();
  await control({
    failPath: '/api/admin/v1/me',
    failMethod: 'GET',
    status: 401,
    code: 'AUTH_REQUIRED',
  });
  await page.goto('/admin/requests');
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get('/api/session')).status()).toBe(401);
  expect(
    (await inspect()).events.filter((e: { path: string }) => e.path.endsWith('/decisions')),
  ).toHaveLength(0);
});

test('all 15 ADM routes and active extensions render at their Figma dimensions without overflow or page errors', async ({
  page,
}) => {
  test.setTimeout(240000);
  await fs.mkdir(folder, { recursive: true });
  await login(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const scenes = [
    ['ADM-01', ''],
    ['ADM-02', '/requests'],
    ['ADM-03', '/school-applications/' + id],
    ['ADM-04', '/personal-class-requests/' + id],
    ['ADM-05', '/messaging'],
    ['ADM-06', '/payment-provider'],
    ['ADM-07', '/commerce'],
    ['ADM-08', '/finance'],
    ['ADM-09', '/moderation'],
    ['ADM-10', '/audit'],
    ['ADM-11', '/roles'],
    ['ADM-12', '/organizations/00000000-0000-4000-8000-000000000002'],
    ['ADM-13', '/library?PageSize=2'],
    ['ADM-14', '/support'],
    ['ADM-15', '/organizations?pageSize=2'],
  ];
  const geometry: unknown[] = [];
  for (const [size, width, height] of [
    ['desktop', 1440, 960],
    ['tablet', 820, 1024],
    ['mobile', 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const [name, path] of scenes) {
      await page.goto('/admin' + path);
      await ready(page);
      await fits(page);
      await expect(page.locator('main [role="alert"]')).toHaveCount(0);
      await page.screenshot({ path: folder + '/' + name + '-' + size + '.png' });
      geometry.push({
        scene: name,
        size,
        measurements: await page.evaluate(() => {
          const box = (selector: string) => {
            const rect = document.querySelector(selector)?.getBoundingClientRect();
            return rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null;
          };
          return {
            toolbar: box('.staff-toolbar'),
            sidebar: box('.staff-sidebar'),
            main: box('.staff-main'),
            title: box('main h1'),
            context: box('.staff-context'),
            row: box('.staff-dashboard-row,.staff-record-main'),
            field: box('.staff-case-field'),
            action: box('.staff-primary-action .button'),
          };
        }),
      });
    }
  }
  for (const [size, width, height] of [
    ['desktop', 1440, 960],
    ['tablet', 820, 1024],
    ['mobile', 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/admin/school-applications/' + id);
    const dialog = await openSchoolDecision(
      page,
      'NeedsChanges',
      'بازبینی مدارک همین پرونده در محیط آزمون',
    );
    expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
      true,
    );
    await page.screenshot({ path: folder + '/decision-' + size + '.png' });
    await dialog.getByRole('button', { name: 'بستن', exact: true }).click();
  }
  for (const path of [
    '/users',
    '/education',
    '/personal-classes',
    '/privacy',
    '/operations',
    '/account',
    '/school-applications',
    '/personal-class-requests',
    '/support/' + id,
    '/privacy/' + id,
    '/finance/' + id,
    '/commerce/' + id,
    '/moderation/' + id,
    '/library/' + id,
    '/users/' + id,
    '/education/' + id,
    '/personal-classes/00000000-0000-4000-8000-000000000006',
  ]) {
    await page.goto('/admin' + path);
    await ready(page);
    await fits(page);
  }
  // These dimensions are the approved Figma frames, independent of the CSS.
  for (const entry of geometry as {
    scene: string;
    size: string;
    measurements: Record<string, { x: number; y: number; width: number; height: number } | null>;
  }[]) {
    if (!['ADM-01', 'ADM-02', 'ADM-03', 'ADM-04'].includes(entry.scene)) continue;
    const view =
      entry.size === 'desktop'
        ? { width: 780, x: 158, footer: 894 }
        : entry.size === 'tablet'
          ? { width: 512, x: 24, footer: 958 }
          : { width: 358, x: 16, footer: 778 };
    const form = ['ADM-03', 'ADM-04'].includes(entry.scene);
    expect(entry.measurements.toolbar?.height).toBe(60);
    expect(entry.measurements.main?.width).toBe(form && entry.size !== 'mobile' ? 456 : view.width);
    expect(entry.measurements.action?.y).toBe(view.footer);
    expect(entry.measurements.action?.height).toBe(44);
    if (form) expect(entry.measurements.field?.y).toBe(211);
    else expect(entry.measurements.row?.y).toBe(entry.scene === 'ADM-01' ? 245 : 265);
  }
  await fs.writeFile(
    'reports/admin-redesign-20261203/geometry.json',
    JSON.stringify(geometry, null, 2),
  );
  expect(errors).toEqual([]);
});

test('keyboard menu restores focus, empty/error/retry states work and long records keep the final action reachable on a short phone', async ({
  page,
}) => {
  await login(page);
  await page.setViewportSize({ width: 390, height: 600 });
  const menu = page.getByRole('button', { name: 'باز کردن منو', exact: true });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'منوی مدیریت', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await page.goto('/admin/requests?kind=school&q=هیچنتیجه');
  await expect(page.getByRole('heading', { name: 'نتیجه‌ای پیدا نشد', exact: true })).toBeVisible();
  await control({
    failPath: root,
    failMethod: 'GET',
    status: 503,
    code: 'DEPENDENCY_UNAVAILABLE',
    errorOnce: true,
  });
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'اطلاعات دریافت نشد', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'دریافت دوباره', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'نتیجه‌ای پیدا نشد', exact: true })).toBeVisible();
  const long = records();
  long[id].name = 'آموزشگاه عنوان بسیار بلند برای بررسی شکست سطر و جهت درست فارسی و English ' + id;
  await control({ schoolRecords: long });
  await page.goto('/admin/requests?kind=school');
  await ready(page);
  await fits(page);
  await page.getByRole('button', { name: /انتخاب پروندهٔ آموزشگاه عنوان بسیار بلند/ }).click();
  const action = page.getByRole('link', { name: 'بررسی پرونده', exact: true });
  await action.scrollIntoViewIfNeeded();
  await expect(action).toBeInViewport();
  await fits(page);
  await action.click();
  await ready(page);
  await fits(page);
});
