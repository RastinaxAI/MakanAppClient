import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
const id = '00000000-0000-4000-8000-000000000001';
const orgId = '00000000-0000-4000-8000-000000000002';
const control = async (data: Record<string, unknown>) => {
  const r = await fetch('http://127.0.0.1:4100/__control', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  expect(r.ok).toBe(true);
};
async function inspect() {
  return (await (await fetch('http://127.0.0.1:4100/__inspect')).json()) as {
    reads: string[];
    events: { path: string; method: string; body: Record<string, unknown> }[];
    refresh: number;
  };
}
async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel('شماره همراه', { exact: true }).fill('09120000000');
  await page.getByRole('button', { name: 'دریافت کد ورود', exact: true }).click();
  await page.getByLabel('کد ورود', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'تأیید و ورود', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('نمای کلی');
}
async function headers(page: Page) {
  const session = await (await page.request.get('/api/session')).json();
  return { Origin: new URL(page.url()).origin, 'X-Makan-Context': session.revision };
}
async function grant(page: Page) {
  await page.goto('/admin/roles');
  await page.getByRole('button', { name: 'انتساب نقش', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'کاربر', exact: true }).click();
  await dialog.getByRole('button', { name: /کاربر آزمایشی/ }).click();
  await dialog.getByRole('button', { name: 'نقش', exact: true }).click();
  await dialog.getByRole('button', { name: /نقش آزمایشی/ }).click();
  await dialog.getByLabel('دلیل این اقدام', { exact: true }).fill('انتساب پس از بررسی هدف');
  return dialog;
}
test.beforeEach(async () => control({ reset: true }));

test('IAM success immediately refreshes current permissions and removes revoked actions without focus or polling', async ({
  page,
}) => {
  await login(page);
  const dialog = await grant(page);
  await control({ afterRoleMutationPermissions: ['platform.access', 'platform.roles.read'] });
  await dialog.getByRole('button', { name: 'انتساب نقش', exact: true }).click();
  await expect(page.getByRole('button', { name: 'انتساب نقش', exact: true })).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'نقش‌ها و دسترسی‌ها', exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('.sidebar').getByRole('link', { name: 'کاربران', exact: true }),
  ).toHaveCount(0);
  const response = await page.request.post('/api/backend/api/admin/v1/role-assignments', {
    headers: await headers(page),
    data: { userId: id, roleKey: 'FixtureRole', reason: 'نباید ارسال شود' },
  });
  expect(response.status()).toBe(403);
  expect(
    (await inspect()).events.filter((e) => e.path === '/api/admin/v1/role-assignments'),
  ).toHaveLength(1);
});

test('an unchanged IAM identity keeps the successful server receipt visible after the permission refresh', async ({
  page,
}) => {
  await login(page);
  const dialog = await grant(page);
  const before = (await inspect()).reads.filter((p) => p === '/api/v1/me').length;
  await expect(dialog.getByRole('note', { name: 'هدف و پیامد اقدام' })).toContainText('نقش پلتفرم');
  await dialog.getByRole('button', { name: 'انتساب نقش', exact: true }).click();
  await expect(
    dialog.getByText('پاسخ عملیات دریافت شد. وضعیت ثبت‌شده سرور را بررسی کنید.'),
  ).toBeVisible();
  await expect
    .poll(async () => (await inspect()).reads.filter((p) => p === '/api/v1/me').length)
    .toBeGreaterThan(before);
  expect(
    (await inspect()).events.filter((e) => e.path === '/api/admin/v1/role-assignments'),
  ).toHaveLength(1);
});

test('an older permission response cannot replace the check required after a successful IAM mutation', async ({
  page,
}) => {
  await login(page);
  const dialog = await grant(page);
  let releaseRead: () => void = () => {};
  const blockedRead = new Promise<void>((resolve) => {
    releaseRead = resolve;
  });
  let captured = false;
  await page.route('**/api/session', async (route) => {
    if (captured) return route.continue();
    const response = await route.fetch();
    captured = true;
    await blockedRead;
    await route.fulfill({ response });
  });
  try {
    await control({
      failPath: '/role-assignments',
      failMethod: 'POST',
      status: 403,
      code: 'RESOURCE_POLICY_DENIED',
      errorOnce: true,
      afterRoleMutationPermissions: ['platform.access', 'platform.roles.read'],
    });
    await dialog.getByRole('button', { name: 'انتساب نقش', exact: true }).click();
    await expect(dialog.getByRole('alert')).toBeVisible();
    await expect.poll(() => captured).toBe(true);
    await dialog.getByRole('button', { name: 'انتساب نقش', exact: true }).click();
    await expect
      .poll(
        async () =>
          (await inspect()).events.filter(
            (event) => event.path === '/api/admin/v1/role-assignments',
          ).length,
      )
      .toBe(2);
    releaseRead();
    await expect(page.getByRole('button', { name: 'انتساب نقش', exact: true })).toHaveCount(0);
    await expect(page.locator('h1')).toHaveText('نقش‌ها و دسترسی‌ها');
  } finally {
    releaseRead();
    await page.unroute('**/api/session');
  }
});

test('users read and sessions manage stay independent in navigation, confirmation and direct API requests', async ({
  page,
}) => {
  await control({ platformPermissions: ['platform.access', 'platform.users.read'] });
  await login(page);
  await page.goto('/admin/users/' + id + '?tab=sessions');
  await expect(page.locator('h1')).toHaveText('کاربر آزمایشی');
  await expect(page.getByRole('button', { name: 'تعلیق حساب', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'ابطال همه نشست‌ها', exact: true })).toHaveCount(0);
  expect(
    (
      await page.request.post('/api/backend/api/admin/v1/users/' + id + '/sessions/revoke', {
        headers: await headers(page),
        data: { reason: 'آزمون مجوز مستقل' },
      })
    ).status(),
  ).toBe(403);
  expect((await inspect()).events).toHaveLength(0);
  await control({
    platformPermissions: ['platform.access', 'platform.users.read', 'platform.sessions.manage'],
  });
  await page.reload();
  await page.getByRole('button', { name: 'ابطال این نشست', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const note = dialog.getByRole('note', { name: 'هدف و پیامد اقدام' });
  await expect(note).toContainText('کاربر آزمایشی');
  await expect(note).toContainText('ثبت‌کننده: مدیر آزمایشی');
  await expect(note).toContainText(id);
  await dialog.getByLabel('دلیل این اقدام', { exact: true }).fill('ابطال نشست هدف پس از بررسی');
  await dialog.getByRole('button', { name: 'ابطال این نشست', exact: true }).dblclick();
  await expect(dialog).not.toBeVisible();
  expect(
    (await inspect()).events.filter((e) => e.path.endsWith('/sessions/' + id + '/revoke')),
  ).toHaveLength(1);
});

test('resource-specific action 403 refetches authority and resource while preserving the rejected form and avoiding replay', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/users/' + id);
  await page.getByRole('button', { name: 'تعلیق حساب', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('دلیل این اقدام', { exact: true }).fill('دلیل قابل پیگیری');
  const before = (await inspect()).reads;
  await control({
    failPath: '/users/' + id + '/suspend',
    failMethod: 'POST',
    status: 403,
    code: 'RESOURCE_POLICY_DENIED',
  });
  await dialog.getByRole('button', { name: 'تعلیق حساب', exact: true }).click();
  await expect(dialog.getByRole('alert')).toContainText('RESOURCE_POLICY_DENIED');
  await expect(dialog.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'دلیل قابل پیگیری',
  );
  await expect
    .poll(async () => (await inspect()).reads.filter((p) => p === '/api/v1/me').length)
    .toBeGreaterThan(before.filter((p) => p === '/api/v1/me').length);
  await expect
    .poll(
      async () => (await inspect()).reads.filter((p) => p === '/api/admin/v1/users/' + id).length,
    )
    .toBeGreaterThan(before.filter((p) => p === '/api/admin/v1/users/' + id).length);
  await page.waitForLoadState('networkidle');
  const state = await inspect();
  expect(state.events.filter((e) => e.path.endsWith('/suspend'))).toHaveLength(1);
  expect(state.refresh).toBe(0);
  await expect(page.locator('.bootstrap')).toHaveCount(0);
});

test('moderation 412 requires a fresh server version, retains reason and warns about the exact case before enforcement', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/moderation/' + id);
  await page.getByRole('button', { name: 'اجرای حذف محتوا', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('note', { name: 'هدف و پیامد اقدام' })).toContainText(id);
  await dialog.getByLabel('دلیل این اقدام', { exact: true }).fill('تصمیم مستند همین پرونده');
  await control({ moderationVersion: 'opaque-case-v2' });
  await dialog.getByRole('button', { name: 'اجرای حذف محتوا', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'اجرای حذف محتوا', exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'دریافت نسخه تازه و حفظ ورودی', exact: true }).click();
  await expect(dialog.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'تصمیم مستند همین پرونده',
  );
  expect(
    (await inspect()).events.filter((e) => e.path.endsWith('/enforce-content-removal')),
  ).toHaveLength(1);
  await dialog.getByRole('button', { name: 'اجرای حذف محتوا', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  expect(
    (await inspect()).events
      .filter((e) => e.path.endsWith('/enforce-content-removal'))
      .map((e) => e.body.expectedVersion),
  ).toEqual(['opaque-case-v1', 'opaque-case-v2']);
});

test('a JSON success body on an evidence route is rejected rather than saved as a file', async ({
  page,
}) => {
  await control({ evidenceJson: true });
  await login(page);
  await page.goto('/admin/moderation/' + id);
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.getByRole('button', { name: 'دریافت فایل', exact: true }).click();
  await expect(page.locator('main [role="alert"]')).toContainText('CONTRACT_MISMATCH');
  expect(downloads).toBe(0);
});

test('absent MFA contracts never expose a fake enrollment, verification, recovery or reset flow', async ({
  page,
}) => {
  await login(page);
  const h = await headers(page);
  for (const [method, suffix] of [
    ['GET', ''],
    ...[
      'enrollment',
      'enrollment/confirm',
      'verify',
      'recovery/verify',
      'recovery-codes/regenerate',
      'users/' + id + '/reset',
    ].map((p) => ['POST', '/' + p]),
  ]) {
    const response = await page.request.fetch('/api/backend/api/admin/v1/mfa' + suffix, {
      method,
      headers: h,
      ...(method === 'POST' ? { data: { code: '123456' } } : {}),
    });
    expect(response.status()).toBe(404);
  }
  const state = await inspect();
  expect([...state.reads, ...state.events.map((e) => e.path)].some((p) => p.includes('/mfa'))).toBe(
    false,
  );
});

test('suspension impact and role membership confirmations remain legible on desktop and 320px phones', async ({
  page,
}) => {
  await login(page);
  const dir = 'maintenance/generated/integration-6741767';
  await fs.mkdir(dir, { recursive: true });
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/admin/organizations/' + orgId);
    await expect(page.getByRole('button', { name: 'تعلیق سازمان', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'تعلیق سازمان', exact: true }).click();
    let dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('note', { name: 'هدف و پیامد اقدام' })).toContainText(
      'مدرسه آزمایشی ماکان',
    );
    await expect(dialog.getByRole('heading', { name: 'اثر تعلیق سازمان' })).toBeVisible();
    await expect
      .poll(() => dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1))
      .toBe(true);
    await page.screenshot({ path: `${dir}/suspension-${width}.png`, fullPage: true });
    await dialog.getByRole('button', { name: 'بستن', exact: true }).click();
    await page.goto('/admin/organizations/' + orgId + '?tab=members');
    if (width < 768) await page.getByText('اطلاعات بیشتر', { exact: true }).first().click();
    await page.getByRole('button', { name: 'تغییر نقش', exact: true }).click();
    dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('note', { name: 'هدف و پیامد اقدام' })).toContainText(
      'عضو آزمایشی',
    );
    await expect(dialog.getByLabel('نقش جدید', { exact: true }).locator('option')).toHaveCount(4);
    await expect
      .poll(() => dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1))
      .toBe(true);
    await page.screenshot({ path: `${dir}/membership-role-${width}.png`, fullPage: true });
    await dialog.getByRole('button', { name: 'بستن', exact: true }).click();
  }
  expect((await inspect()).events).toHaveLength(0);
});
