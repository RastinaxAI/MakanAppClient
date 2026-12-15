import { apiErrorCopy } from '@/content/fa';
import fa from '@/content/locales/fa.json';
import { expect, fixture, ids, login, test } from './test';

const sessionPath = '/api/client/session';
const fixturePhone = '09120000199';

test.describe('account release checks', { tag: '@client-release' }, () => {
  for (const rejection of [
    { status: 400, code: 'OTP_INVALID', message: apiErrorCopy.otpInvalid },
    { status: 409, code: 'OTP_EXPIRED', message: apiErrorCopy.otpExpired },
    { status: 409, code: 'OTP_ALREADY_USED', message: apiErrorCopy.otpUsed },
  ]) {
    test(`OTP presents ${rejection.code} without opening a session or replaying verification`, async ({
      context,
      page,
      request,
    }) => {
      await request.post(fixture + '/__test__/fault', {
        data: { method: 'POST', path: '/auth/otp/verify', ...rejection },
      });
      await page.goto('/enter');
      await page.getByLabel('شماره همراه', { exact: true }).fill(fixturePhone);
      await page.getByRole('button', { name: 'دریافت کد تأیید', exact: true }).click();
      const code = page.getByLabel('کد شش‌رقمی', { exact: true });
      await code.fill('654321');
      const response = page.waitForResponse('**/api/client/auth/verify');
      await page.getByRole('button', { name: fa.auth.verify, exact: true }).click();
      expect((await response).status()).toBe(rejection.status);
      await expect(page.getByRole('alert').filter({ hasText: rejection.message })).toBeVisible();
      await expect(page).toHaveURL(/\/enter(?:\?|$)/);
      expect((await context.request.get(sessionPath)).status()).toBe(401);
      const { requests } = await (await request.get(fixture + '/__test__/state')).json();
      expect(
        requests.filter(({ path }: { path: string }) => path.endsWith('/otp/verify')),
      ).toHaveLength(1);
    });
  }

  test('an OTP cooldown blocks requests until it ends and retries only on explicit submit', async ({
    page,
    request,
  }) => {
    await request.post(fixture + '/__test__/fault', {
      data: {
        method: 'POST',
        path: '/auth/otp/challenges',
        status: 429,
        code: 'OTP_RATE_LIMITED',
        retryAfter: 3,
      },
    });
    await page.clock.install();
    await page.goto('/enter');
    await page.getByLabel('شماره همراه', { exact: true }).fill(fixturePhone);
    const submit = page.getByRole('button', { name: 'دریافت کد تأیید', exact: true });
    const rejected = page.waitForResponse('**/api/client/auth/challenge');
    await submit.click();
    expect((await rejected).status()).toBe(429);
    await expect(submit).toBeDisabled();
    await page.clock.fastForward(4_000);
    await expect(submit).toBeEnabled();
    const countChallenges = async () => {
      const { requests } = await (await request.get(fixture + '/__test__/state')).json();
      return requests.filter(({ path }: { path: string }) => path.endsWith('/otp/challenges'))
        .length;
    };
    expect(await countChallenges()).toBe(1);
    const accepted = page.waitForResponse('**/api/client/auth/challenge');
    await submit.click();
    expect((await accepted).status()).toBe(202);
    await expect(page.getByLabel('کد شش‌رقمی', { exact: true })).toBeVisible();
    expect(await countChallenges()).toBe(2);
  });

  test('logging out across tabs drops the first account’s conversation draft before the second account opens it', async ({
    page,
    context,
  }) => {
    const first = await login(context, 'Student', false);
    const other = await context.newPage();
    const conversation = '/personal/messages/' + ids.chat;
    const composer = other.locator('[data-ui="composer"] textarea');
    const draft = 'پیش‌نویس حساب اول';
    await other.goto(conversation);
    await composer.fill(draft);
    await expect(composer).toHaveValue(draft);
    await page.goto('/personal/profile');
    await page.getByRole('button', { name: 'خروج از حساب', exact: true }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'خروج از حساب', exact: true })
      .click();
    await expect(page).toHaveURL(/\/enter$/);
    await expect(other).toHaveURL(/\/enter/);
    await expect(composer).toHaveCount(0);
    expect((await context.request.get(sessionPath)).status()).toBe(401);

    const second = await login(context, 'Teacher', false);
    expect(second.user.id).not.toBe(first.user.id);
    await other.goto(conversation);
    await expect(composer).toBeEditable();
    await expect(composer).toHaveValue('');
    await expect(other.getByText(draft, { exact: true })).toHaveCount(0);
  });
});
