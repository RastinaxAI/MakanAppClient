import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
const id = '00000000-0000-4000-8000-000000000001';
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
    events: { path: string; body: Record<string, unknown> }[];
    reads: string[];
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
  const state = await (await page.request.get('/api/session')).json();
  return { Origin: new URL(page.url()).origin, 'X-Makan-Context': state.revision };
}
async function start(page: Page) {
  await page.goto('/admin/moderation/' + id);
  await page.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('دلیل این اقدام', { exact: true }).fill('حفظ دلیل تصمیم اپراتور');
  return d;
}
test.beforeEach(() => control({ reset: true }));

test('an OTP rate limit with Retry-After zero permits the next deliberate challenge without an automatic resend', async ({
  page,
}) => {
  await control({
    failPath: '/api/v1/auth/otp/challenges',
    failMethod: 'POST',
    status: 429,
    errorOnce: true,
    errorHeaders: { 'Retry-After': '0' },
  });
  let attempts = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/auth/challenge') attempts++;
  });
  await page.goto('/login');
  await page.getByLabel('شماره همراه', { exact: true }).fill('09120000000');
  const submit = page.getByRole('button', { name: 'دریافت کد ورود', exact: true });
  await submit.click();
  await expect(page.locator('.login-form [role="alert"]')).toContainText('429');
  await expect(submit).toBeEnabled();
  expect(attempts).toBe(1);
  await submit.click();
  await expect(page.getByLabel('کد ورود', { exact: true })).toBeVisible();
  expect(attempts).toBe(2);
});

test('BFF local errors have codes and support IDs; wrong allowed methods retain Allow and HEAD is bodyless', async ({
  page,
}) => {
  const session = await page.request.get('/api/session');
  expect(session.status()).toBe(401);
  const body = await session.json();
  expect(body.code).toBe('AUTH_REQUIRED');
  expect(body.correlationId).toBe(session.headers()['x-correlation-id']);
  expect(body.traceId).toBeTruthy();
  const wrong = await page.request.get('/api/backend/api/admin/v1/role-assignments/' + id);
  expect(wrong.status()).toBe(405);
  expect(wrong.headers().allow).toBe('DELETE');
  expect((await wrong.json()).code).toBe('METHOD_NOT_ALLOWED');
  const head = await page.request.head('/api/backend/api/admin/v1/role-assignments/' + id);
  expect(head.status()).toBe(405);
  expect(await head.text()).toBe('');
  expect(head.headers().allow).toBe('DELETE');
  const absent = await page.request.get(
    '/api/backend/api/v1/academic/assignments/' + id + '/submission-policy',
  );
  expect(absent.status()).toBe(404);
});

test('profile bootstrap failures keep the original service code and both support IDs', async ({
  page,
}) => {
  await login(page);
  await control({
    failPath: '/api/v1/me',
    failMethod: 'GET',
    status: 503,
    errorBody: {
      status: 503,
      code: 'PROFILE_BACKEND_UNAVAILABLE',
      traceId: 'profile-trace',
      correlationId: 'profile-corr',
      detail: 'PRIVATE_PROFILE_DETAIL',
    },
  });
  await page.reload();
  const alert = page.locator('.bootstrap .error-state');
  await expect(alert).toContainText('PROFILE_BACKEND_UNAVAILABLE');
  await expect(alert).toContainText('profile-trace');
  await expect(alert).toContainText('profile-corr');
  await expect(page.getByText('PRIVATE_PROFILE_DETAIL')).toHaveCount(0);
  const response = await page.request.get('/api/session');
  expect(response.status()).toBe(503);
  expect(await response.json()).toMatchObject({
    code: 'PROFILE_BACKEND_UNAVAILABLE',
    traceId: 'profile-trace',
    correlationId: 'profile-corr',
  });
});

test('formation review also accepts a zero retry delay without losing the operator reason', async ({
  page,
}) => {
  await login(page);
  await page.goto('/admin/personal-class-requests/' + id);
  await page.getByLabel('توضیح', { exact: true }).fill('دلیل اولیه بررسی کلاس');
  await page.getByRole('button', { name: 'بازبینی تصمیم', exact: true }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('دلیل این اقدام', { exact: true }).fill('بررسی درخواست تشکیل کلاس');
  await control({
    failPath: '/personal-class-requests/',
    failMethod: 'POST',
    status: 429,
    errorHeaders: { 'Retry-After': '0' },
  });
  await d.getByRole('button', { name: 'ثبت تصمیم بررسی', exact: true }).click();
  await expect(d.getByRole('alert')).toContainText('429');
  await expect(d.getByRole('button', { name: 'ثبت تصمیم بررسی', exact: true })).toBeEnabled();
  await expect(d.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'بررسی درخواست تشکیل کلاس',
  );
  expect((await inspect()).events.filter((e) => e.path.endsWith('/review'))).toHaveLength(1);
});

test('the BFF rejects an unsupported JSON command media type without reaching the backend', async ({
  page,
}) => {
  await login(page);
  const r = await page.request.post('/api/backend' + base + '/start-review', {
    headers: { ...(await headers(page)), 'Content-Type': 'text/plain' },
    data: '{}',
  });
  expect(r.status()).toBe(415);
  expect((await r.json()).code).toBe('UNSUPPORTED_MEDIA_TYPE');
  expect((await inspect()).events).toHaveLength(0);
});

test('a 405 preserves its method hint, distinct IDs and safe UI while keeping private backend details out of the browser', async ({
  page,
}) => {
  await login(page);
  await control({
    failPath: '/api/admin/v1/users',
    failMethod: 'GET',
    status: 405,
    errorHeaders: { Allow: 'PATCH', 'X-Correlation-ID': 'corr-405' },
    errorBody: {
      status: 405,
      code: 'METHOD_NOT_ALLOWED',
      traceId: 'trace-405',
      correlationId: 'corr-405',
      detail: 'PRIVATE_CONNECTION_STRING',
    },
  });
  await page.goto('/admin/users');
  const alert = page.locator('.error-state');
  await expect(alert).toContainText('405');
  await expect(alert).toContainText('METHOD_NOT_ALLOWED');
  await expect(alert).toContainText('PATCH');
  await expect(alert).toContainText('trace-405');
  await expect(alert).toContainText('corr-405');
  await expect(page.getByText('PRIVATE_CONNECTION_STRING')).toHaveCount(0);
  await expect(alert.getByRole('button', { name: 'دریافت دوباره' })).toHaveCount(0);
  const response = await page.request.get('/api/backend/api/admin/v1/users', {
    headers: await headers(page),
  });
  expect(response.headers().allow).toBe('PATCH');
  expect(await response.text()).not.toContain('PRIVATE_CONNECTION_STRING');
});

for (const status of [413, 415, 503])
  test(`an HTML proxy error keeps HTTP ${status} and header correlation without leaking its body`, async ({
    page,
  }) => {
    await login(page);
    await control({
      failPath: '/api/admin/v1/users',
      failMethod: 'GET',
      status,
      errorText: '<html>PRIVATE_PROXY_SECRET</html>',
      errorHeaders: { 'X-Correlation-ID': 'proxy-corr-' + status },
    });
    await page.goto('/admin/users');
    const alert = page.locator('.error-state');
    await expect(alert).toContainText(String(status));
    await expect(alert).toContainText('proxy-corr-' + status);
    await expect(page.getByText('PRIVATE_PROXY_SECRET')).toHaveCount(0);
  });

test('a domain conflict retains operator input and requires explicit authoritative reload', async ({
  page,
}) => {
  await login(page);
  const d = await start(page);
  await control({
    failPath: '/start-review',
    failMethod: 'POST',
    status: 409,
    code: 'PLATFORM_MODERATION_STATE_CONFLICT',
    errorOnce: true,
  });
  await d.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  await expect(d.getByRole('alert')).toContainText('وضعیت پرونده رسیدگی');
  await expect(d.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'حفظ دلیل تصمیم اپراتور',
  );
  await expect(d.getByRole('button', { name: 'شروع بررسی', exact: true })).toBeDisabled();
  await control({ moderationVersion: 'fresh-case-v2' });
  await d.getByRole('button', { name: 'دریافت نسخه تازه و حفظ ورودی' }).click();
  await expect(d.getByRole('button', { name: 'شروع بررسی', exact: true })).toBeEnabled();
  expect((await inspect()).events.filter((e) => e.path === base + '/start-review')).toHaveLength(1);
});

test('validation errors stay attached to their field with both support IDs and the existing reason', async ({
  page,
}) => {
  await login(page);
  const d = await start(page);
  await control({
    failPath: '/start-review',
    failMethod: 'POST',
    status: 400,
    errorBody: {
      status: 400,
      code: 'REQUEST_INVALID',
      traceId: 'validation-trace',
      correlationId: 'validation-corr',
      errors: {
        Reason: ['دلیل دقیق‌تری برای این تصمیم وارد کنید.'],
        request: ['درخواست را بازبینی کنید.'],
      },
      detail: 'PRIVATE_VALIDATION_DETAIL',
    },
  });
  await d.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  await expect(d.getByText('دلیل دقیق‌تری برای این تصمیم وارد کنید.')).toBeVisible();
  await expect(d.getByText('درخواست را بازبینی کنید.')).toBeVisible();
  await expect(d.getByRole('alert')).toContainText('validation-trace');
  await expect(d.getByRole('alert')).toContainText('validation-corr');
  await expect(d.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'حفظ دلیل تصمیم اپراتور',
  );
  await expect(page.getByText('PRIVATE_VALIDATION_DETAIL')).toHaveCount(0);
});

for (const [status, delay] of [
  [503, '2'],
  [429, '0'],
] as const)
  test(`a ${status} Retry-After ${delay} is honored without automatically replaying the write`, async ({
    page,
  }) => {
    await login(page);
    const d = await start(page);
    await control({
      failPath: '/start-review',
      failMethod: 'POST',
      status,
      code: status === 503 ? 'AI_SERVICE_UNAUTHORIZED' : 'RATE_LIMITED',
      errorHeaders: { 'Retry-After': delay },
    });
    await d.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
    await expect(d.getByRole('alert')).toContainText(String(status));
    if (delay === '2') await expect(d.getByRole('button', { name: /انتظار/ })).toBeDisabled();
    await expect(d.getByRole('button', { name: 'شروع بررسی', exact: true })).toBeEnabled();
    await expect(page).toHaveURL(new RegExp('/admin/moderation/' + id));
    expect((await inspect()).events.filter((e) => e.path === base + '/start-review')).toHaveLength(
      1,
    );
  });

test('a browser network failure has no fabricated HTTP status and preserves the draft without replay', async ({
  page,
}) => {
  await login(page);
  const d = await start(page);
  let attempts = 0;
  await page.route('**/api/backend' + base + '/start-review', async (route) => {
    attempts++;
    await route.abort('failed');
  });
  await d.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  await expect(d.getByRole('alert')).toContainText('پاسخ HTTP دریافت نشد');
  await expect(d.getByRole('alert')).toContainText('نتیجه اقدام نامشخص');
  await expect(d.getByRole('alert')).not.toContainText('وضعیت HTTP: 503');
  await expect(d.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'حفظ دلیل تصمیم اپراتور',
  );
  expect(attempts).toBe(1);
  expect((await inspect()).events).toHaveLength(0);
});

test('a problem inside HTTP 200 never closes a decision form or becomes a successful receipt', async ({
  page,
}) => {
  await login(page);
  const d = await start(page);
  await page.route('**/api/backend' + base + '/start-review', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/problem+json',
      body: JSON.stringify({
        status: 409,
        code: 'PLATFORM_MODERATION_STATE_CONFLICT',
        correlationId: 'inside-200',
        detail: 'PRIVATE',
      }),
    }),
  );
  await d.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  await expect(d.getByRole('alert')).toContainText('200');
  await expect(d.getByRole('alert')).toContainText('وضعیت پرونده رسیدگی');
  await expect(d.getByText('پاسخ عملیات دریافت شد. وضعیت ثبت‌شده سرور را بررسی کنید.')).toHaveCount(
    0,
  );
  await expect(d.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'حفظ دلیل تصمیم اپراتور',
  );
});

test('an accepted 202 stays pending, retains the reason and locks a second decision', async ({
  page,
}) => {
  await login(page);
  const d = await start(page);
  const detail = await (
    await page.request.get('/api/backend' + base, { headers: await headers(page) })
  ).json();
  await control({ failPath: '/start-review', failMethod: 'POST', status: 202, errorBody: detail });
  await d.getByRole('button', { name: 'شروع بررسی', exact: true }).click();
  await expect(d.getByRole('status')).toContainText('تکمیل عملیات هنوز تأیید نشده');
  await expect(d.getByRole('button', { name: 'شروع بررسی', exact: true })).toBeDisabled();
  await expect(d.getByLabel('دلیل این اقدام', { exact: true })).toHaveValue(
    'حفظ دلیل تصمیم اپراتور',
  );
  expect((await inspect()).events.filter((e) => e.path === base + '/start-review')).toHaveLength(1);
});

test('a file 416 retains its range contract instead of becoming a JSON parser failure', async ({
  page,
}) => {
  await login(page);
  await control({
    failPath: '/evidence/files/',
    failMethod: 'GET',
    status: 416,
    errorText: '',
    errorHeaders: {
      'Content-Type': 'application/octet-stream',
      'Content-Range': 'bytes */16',
      'Accept-Ranges': 'bytes',
    },
  });
  const r = await page.request.get(
    '/api/backend' + base + '/evidence/files/00000000-0000-4000-8000-000000000006',
    { headers: { ...(await headers(page)), Range: 'bytes=99-100' } },
  );
  expect(r.status()).toBe(416);
  expect(r.headers()['content-range']).toBe('bytes */16');
  expect(await r.text()).toBe('');
});

test('support metadata and method hints remain legible at 320px and desktop widths', async ({
  page,
}) => {
  await login(page);
  await control({
    failPath: '/api/admin/v1/users',
    failMethod: 'GET',
    status: 405,
    errorHeaders: { Allow: 'PATCH, DELETE' },
    errorBody: {
      status: 405,
      code: 'METHOD_NOT_ALLOWED',
      traceId: 'trace-' + 'a'.repeat(120),
      correlationId: 'corr-' + 'b'.repeat(120),
    },
  });
  await fs.mkdir('maintenance/generated/integration-f8178a4', { recursive: true });
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto('/admin/users');
    await expect(page.locator('.error-state')).toContainText('METHOD_NOT_ALLOWED');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width + 1,
    );
    await page.screenshot({
      path: `maintenance/generated/integration-f8178a4/errors-${width}.png`,
      fullPage: true,
    });
  }
});
