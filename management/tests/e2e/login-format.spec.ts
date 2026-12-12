import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import type { APIRequestContext } from '@playwright/test';

async function configure(request: APIRequestContext, data: Record<string, unknown>) {
  const result = await request.post('http://127.0.0.1:4100/__control', { data });
  expect(result.ok()).toBe(true);
}

test('deployment identifies the management service without a session or backend request', async ({
  request,
}) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ application: 'makan-management-panel', status: 'ok' });
  expect(response.headers()['cache-control']).toContain('no-store');
  expect(response.headers()['set-cookie']).toBeUndefined();
});

test.beforeEach(async ({ request }) => {
  await configure(request, { reset: true });
});

test('the root opens the canonical entry page and protected pages return there', async ({
  request,
}) => {
  const root = await request.get('/', { maxRedirects: 0 });
  expect(root.status()).toBe(307);
  expect(root.headers().location).toBe('/login');
  const entry = await request.get('/login', { maxRedirects: 0 });
  expect(entry.status()).toBe(200);
  expect(await entry.text()).toContain('شماره همراه');
  const protectedPage = await request.get('/admin', { maxRedirects: 0 });
  expect(protectedPage.status()).toBe(307);
  expect(protectedPage.headers().location).toBe('/login');
});

test('both entry links render the owner login without permanent redirect loops', async ({
  request,
}) => {
  for (const path of ['/login', '/enter']) {
    const response = await request.get(path + '?access=owner-required', { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers().location).toBeUndefined();
    const html = await response.text();
    expect(html).toContain('data-application="makan-management-panel"');
    expect(html).toContain('data-screen="owner-login"');
    expect(html).toContain('/design/admin/login-brand-mark.svg');
    expect(html).not.toContain('به ماکان خوش آمدید');
  }
});

test('one LTR input supports mixed-digit paste, selection and editing in the six OTP cells', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/login');
  const phone = page.getByLabel('شماره همراه', { exact: true });
  await expect(phone).toHaveCSS('direction', 'ltr');
  await expect(phone).toHaveCSS('text-align', 'left');
  await phone.focus();
  await page.keyboard.insertText('۰9۱20000010');
  await phone.press('ArrowLeft');
  await phone.press('Backspace');
  await page.keyboard.insertText('۰');
  expect(await phone.evaluate((input: HTMLInputElement) => input.selectionStart)).toBe(10);
  await expect(phone).toHaveValue('۰9۱200000۰0');
  await phone.selectText();
  await page.evaluate(() => navigator.clipboard.writeText('۰۹1۲ ۰۰0 000۰'));
  await phone.press('Control+v');
  await expect(phone).toHaveValue('09120000000');
  await page.getByRole('button', { name: 'دریافت کد ورود' }).click();
  const code = page.getByLabel('کد ورود', { exact: true });
  await expect(code).toBeFocused();
  await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
  await expect(code).toHaveCSS('direction', 'ltr');
  const destination = page.locator('#login-destination');
  await expect(destination).toHaveText('0912 000 0000');
  await expect(destination).toHaveCSS('text-align', 'left');
  await page.evaluate(() => navigator.clipboard.writeText('۱۲۳ 4۵6'));
  await code.press('Control+v');
  await expect(code).toHaveValue('123456');
  const slots = page.locator('.login-otp-slot');
  await expect(slots).toHaveText(['۱', '۲', '۳', '۴', '۵', '۶']);
  await code.press('Home');
  await code.press('ArrowRight');
  await code.press('ArrowRight');
  await expect(slots.nth(2)).toHaveAttribute('data-active', 'true');
  await code.press('Delete');
  await page.keyboard.insertText('۳');
  await expect(code).toHaveValue('12۳456');
  const inputBox = (await code.boundingBox())!;
  const clickedCell = (await slots.nth(4).boundingBox())!;
  await code.click({ position: { x: clickedCell.x - inputBox.x + clickedCell.width / 2, y: 25 } });
  expect(await code.evaluate((input: HTMLInputElement) => input.selectionStart)).toBe(4);
  const verified = page.waitForRequest((request) => request.url().endsWith('/api/auth/verify'));
  await page.getByRole('button', { name: 'تأیید و ورود' }).click();
  expect((await verified).postDataJSON()).toMatchObject({
    phoneNumber: '09120000000',
    code: '123456',
  });
  await expect(page).toHaveURL(/\/admin$/);
});

test('a service error is recoverable and an expired code requires resend or changing the number', async ({
  page,
  request,
}) => {
  await configure(request, {
    failPath: '/api/v1/auth/otp/challenges',
    failMethod: 'POST',
    status: 503,
    errorOnce: true,
    otpExpiresInMs: 10000,
    otpResendDelayMs: 2000,
  });
  await page.clock.install();
  await page.goto('/login');
  const phone = page.getByLabel('شماره همراه', { exact: true });
  const receive = page.getByRole('button', { name: 'دریافت کد ورود' });
  await phone.fill('09120000000');
  await receive.click();
  const alert = page.getByRole('main').getByRole('alert');
  await expect(alert).toContainText('سرویس ارسال کد ورود');
  await expect(alert).toHaveCSS('direction', 'rtl');
  await expect(phone).toHaveValue('09120000000');
  await receive.click();
  const code = page.getByLabel('کد ورود', { exact: true });
  await expect(code).toBeVisible();
  await code.fill('123456');
  await page.clock.fastForward(12000);
  await expect(page.getByRole('main').getByRole('status')).toContainText('اعتبار کد تمام شده است');
  await expect(page.getByRole('button', { name: 'تأیید و ورود' })).toBeDisabled();
  await configure(request, { otpExpiresInMs: 300000 });
  const resent = page.waitForResponse((response) => response.url().endsWith('/api/auth/challenge'));
  await page.getByRole('button', { name: 'ارسال دوباره کد' }).click();
  expect((await resent).ok()).toBe(true);
  await expect(code).toHaveValue('');
  await expect(page.getByRole('button', { name: 'تأیید و ورود' })).toBeEnabled();
  await page.getByRole('button', { name: 'تغییر شماره همراه' }).click();
  await expect(phone).toBeFocused();
  await expect(code).toHaveCount(0);
  const next = page.waitForRequest((request) => request.url().endsWith('/api/auth/challenge'));
  await phone.fill('09120000001');
  await receive.click();
  expect((await next).postDataJSON().phoneNumber).toBe('09120000001');
  await expect(page.locator('#login-destination')).toHaveText('0912 000 0001');
});

for (const [size, width, height, formWidth, formTop] of [
  ['mobile', 390, 844, 358, 102],
  ['tablet', 820, 1024, 456, 256],
  ['desktop', 1440, 960, 456, 240],
] as const) {
  test(`admin login matches the phone and OTP frame geometry on ${size}`, async ({
    page,
    request,
  }) => {
    await configure(request, { otpResendDelayMs: 84000 });
    await fs.mkdir('reports/admin-login/actual', { recursive: true });
    await page.setViewportSize({ width, height });
    await page.goto('/login');
    await page.evaluate(() => document.fonts.ready);
    const form = page.locator('.login-form-wrap');
    const heading = page.getByRole('heading', { level: 1 });
    const header = page.locator('.login-header');
    const phone = page.getByLabel('شماره همراه', { exact: true });
    const submit = page.getByRole('button', { name: 'دریافت کد ورود' });
    const headingHeight = size === 'mobile' ? 67 : 76;
    await expect(heading).toHaveText('ورود به پنل مدیریت');
    expect(await header.boundingBox()).toMatchObject({ x: 0, y: 0, width, height: 60 });
    expect(await form.boundingBox()).toMatchObject({
      x: (width - formWidth) / 2,
      y: formTop,
      width: formWidth,
    });
    expect(await phone.boundingBox()).toMatchObject({
      y: formTop + headingHeight + 51,
      height: 48,
    });
    expect(await submit.boundingBox()).toMatchObject({
      y: formTop + headingHeight + 127,
      height: 44,
    });
    await page.screenshot({ path: `reports/admin-login/actual/${size}-phone.png` });
    await phone.fill('09120000000');
    await submit.click();
    const otp = page.getByLabel('کد ورود', { exact: true });
    const cells = page.locator('.login-otp-slot');
    await expect(heading).toHaveText('کد ورود را وارد کنید');
    await expect(otp).toHaveValue('');
    expect(await cells.first().boundingBox()).toMatchObject({
      x: (width - 352) / 2,
      y: formTop + headingHeight + 86,
      width: 52,
      height: 57,
    });
    expect(await cells.last().boundingBox()).toMatchObject({ x: (width - 352) / 2 + 300 });
    const confirm = page.getByRole('button', { name: 'تأیید و ورود' });
    expect(await confirm.boundingBox()).toMatchObject({
      y: formTop + headingHeight + 198,
      height: 44,
    });
    await otp.fill('۴۲۸۵۱۹');
    await page.locator('.login-heading h1').click();
    await page.screenshot({ path: `reports/admin-login/actual/${size}-otp.png` });
  });
}

test('login constrains the national mobile and six-digit OTP before sending', async ({ page }) => {
  let challenges = 0,
    verifications = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/auth/challenge')) challenges++;
    if (r.url().endsWith('/api/auth/verify')) verifications++;
  });
  await page.goto('/login');
  const phone = page.getByLabel('شماره همراه', { exact: true });
  await expect(phone).toHaveAttribute('maxlength', '11');
  for (const value of ['08120000105', '0912000010']) {
    await phone.fill(value);
    await page.getByRole('button', { name: 'دریافت کد ورود', exact: true }).click();
    await expect(page.locator('.field-error')).toContainText('۱۱ رقم');
  }
  expect(challenges).toBe(0);
  await phone.fill('۰۹۱۲۰۰۰۰۰۰۰');
  await page.getByRole('button', { name: 'دریافت کد ورود', exact: true }).click();
  const code = page.getByLabel('کد ورود', { exact: true });
  await expect(code).toHaveAttribute('maxlength', '6');
  for (const value of ['12345', 'abcdef']) {
    await code.fill(value);
    await page.getByRole('button', { name: 'تأیید و ورود', exact: true }).click();
    await expect(page.locator('.field-error')).toContainText('دقیقاً ۶ رقم');
  }
  expect(verifications).toBe(0);
  await code.fill('۱۲۳۴۵۶');
  await page.getByRole('button', { name: 'تأیید و ورود', exact: true }).click();
  await expect(page.locator('main h1')).toHaveText('مدیریت پلتفرم ماکان');
  expect(challenges).toBe(1);
  expect(verifications).toBe(1);
});

test('direct auth requests cannot bypass mobile and OTP length rules', async ({
  request,
  baseURL,
}) => {
  const headers = { Origin: baseURL! };
  for (const phoneNumber of ['08120000105', '0912000010', '091200001050', '+989120000105']) {
    const response = await request.post('/api/auth/challenge', { headers, data: { phoneNumber } });
    expect(response.status()).toBe(400);
  }
  for (const code of ['12345', '1234567', 'abcdef']) {
    const response = await request.post('/api/auth/verify', {
      headers,
      data: {
        phoneNumber: '09120000000',
        challengeId: '00000000-0000-4000-8000-000000000001',
        code,
      },
    });
    expect(response.status()).toBe(400);
  }
});
