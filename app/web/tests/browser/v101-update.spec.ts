import { test, expect, login, fixture, origin, ids, settleLayout } from './test';
import { v101Ui as t, v6Ui } from '../../src/content/fa';
import { auth_verify, text_515ee981f4a0, text_7f941e8233a2 } from '../../src/content/fa';
import { mkdir } from 'node:fs/promises';

test('Unmetered handles an unset 204 context, sends without a billing choice and changes only the assistant context', async ({
  page,
  context,
  request,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    // The isolated backend deliberately has no SignalR transport. All other
    // console errors, including an undefined React Query result, must fail.
    if (message.type() === 'error' && !message.location().url.includes('/api/client/hub/'))
      errors.push(message.text());
  });
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant?view=chat');
  await expect(page.locator('[data-assistant-unmetered]')).toContainText(t.unmetered);
  const question = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
  await question.fill('پرسش ایزولهٔ حالت بدون سهمیه');
  await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
  await expect(page.locator('[data-assistant-result]')).toContainText(
    'پاسخ واقعی قرارداد در محیط آزمون',
  );
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /اعتبار|اشتراک/ })).toHaveCount(0);
  await page
    .getByRole('banner')
    .getByRole('button', { name: t.assistantContext, exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('combobox', { name: t.assistantContext, exact: true }),
  ).toBeVisible();
  const choice = await dialog
    .locator('option')
    .evaluateAll((nodes) =>
      nodes
        .map((node) => (node as HTMLOptionElement).value)
        .find((value) => value.endsWith(':Student')),
    );
  expect(choice).toBeTruthy();
  await dialog.getByRole('combobox').selectOption(choice!);
  await dialog.getByRole('button', { name: t.save, exact: true }).click();
  await expect(dialog).toContainText(t.contextUnavailable);
  const session = await (await context.request.get(origin + '/api/client/session')).json();
  expect(session.context.workspaceType).toBe('Personal');
  expect(session.context.organizationId).toBeNull();
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (row: { path: string; method: string }) =>
        row.path === '/api/v1/workspaces/select' && row.method === 'POST',
    ),
  ).toHaveLength(0);
  expect(
    state.requests.filter(
      (row: { path: string; method: string }) =>
        row.path === '/api/v1/ai/chat/stream' && row.method === 'POST',
    ),
  ).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('phone change keeps the verified request on reload and an invalid OTP never changes the account', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/personal/settings/phone');
  await page.getByRole('textbox', { name: t.newPhone, exact: true }).fill('+989125550199');
  await page.getByRole('button', { name: t.phoneChangeAction, exact: true }).click();
  const code = page.getByRole('textbox', { name: 'کد شش‌رقمی', exact: true });
  await code.fill('000000');
  await page.getByRole('button', { name: auth_verify, exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await page.reload();
  await expect(code).toBeVisible();
  await expect(code).toHaveValue('');
  let state = await (await request.get(fixture + '/__test__/state')).json();
  const requests = state.requests.filter(
    (row: { path: string }) => row.path === '/api/v1/me/phone-change/requests',
  );
  expect(requests).toHaveLength(1);
  expect(requests[0].body.newPhoneNumber).toBe('09125550199');
  await code.fill('۱۲۳۴۵۶');
  await page.getByRole('button', { name: auth_verify, exact: true }).click();
  await expect(page.getByText(t.phoneChanged, { exact: true })).toBeVisible();
  const session = await (await context.request.get(origin + '/api/client/session')).json();
  expect(session.user.phoneNumber).toBe('09125550199');
  state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (row: { path: string }) =>
        row.path.endsWith('/verify') && row.path.includes('/phone-change/'),
    ),
  ).toHaveLength(2);
});

test('notifications reauthorize before navigating and a revoked target cannot open a stale resource', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student');
  await page.goto('/personal/notifications');
  await page.getByRole('button', { name: text_515ee981f4a0, exact: true }).click();
  await expect(page).toHaveURL('/personal/education/assignments/' + ids.assignment);
  let state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((row: { path: string }) => row.path.endsWith('/target')),
  ).toHaveLength(1);
  await page.goto('/personal/notifications');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/target', method: 'GET', status: 404, code: 'NOT_FOUND' },
  });
  await page.getByRole('button', { name: text_515ee981f4a0, exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL('/personal/notifications');
});

test('V10.1 profile uses the available workspace and independent columns in both themes', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Teacher');
  await page.goto('/personal/profile');
  await mkdir('test-results/makan-v10/v10_1/responsive', { recursive: true });
  for (const theme of ['light', 'dark'])
    for (const width of [320, 390, 768, 834, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: width < 768 ? 568 : 900 });
      await page.evaluate((theme) => {
        localStorage.setItem('makan-theme', theme);
        window.dispatchEvent(new Event('makan-theme-changed'));
      }, theme);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const profile = page.locator('[data-v6-profile]');
      await settleLayout(profile);
      const expectedWidth = width - (width >= 1100 ? 292 : width >= 600 ? 136 : 24);
      await expect
        .poll(async () => Math.abs((await profile.boundingBox())!.width - expectedWidth))
        .toBeLessThan(1);
      const box = (await profile.boundingBox())!;
      const identity = (await page
        .getByRole('link', { name: text_7f941e8233a2, exact: true })
        .boundingBox())!;
      const details = (await page
        .getByRole('region', { name: v6Ui.myDetails, exact: true })
        .boundingBox())!;
      if (box.width >= 900) {
        // V1 keeps the edit action below the identity, within the right column.
        // Native V1 places identity in the left column and account details on the right.
        expect(identity.x + identity.width).toBeLessThan(details.x);
      } else expect(details.y).toBeGreaterThan(identity.y + identity.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({
        path: `test-results/makan-v10/v10_1/responsive/profile-${theme}-${width}.png`,
      });
    }
});

test('support keeps one create/reply intent after lost acknowledgements and never reopens a resolved ticket locally', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Student', false);
  await request.post(fixture + '/__test__/support', { data: { lostCreateAck: true } });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/settings/help');
  await page.getByRole('button', { name: t.newTicket, exact: true }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByLabel(t.ticketSubject, { exact: true }).fill('درخواست ایزولهٔ بررسی');
  await dialog.getByLabel(t.ticketCategory, { exact: true }).fill('Technical');
  await dialog.getByLabel(t.ticketBody, { exact: true }).fill('شرح درخواست ایزوله');
  await dialog.getByRole('button', { name: t.sendTicket, exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel(t.ticketSubject, { exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: t.retry, exact: true }).click();
  // The old form already contains this text; wait for the acknowledged ticket view.
  dialog = page.getByRole('dialog', { name: t.myTickets, exact: true });
  await expect(dialog.getByRole('status')).toHaveText(t.ticketStatuses.Open);
  await expect(dialog.getByText('شرح درخواست ایزوله', { exact: true })).toBeVisible();
  let state = await (await request.get(fixture + '/__test__/state')).json();
  const creates = state.requests.filter(
    (row: { path: string; method: string }) =>
      row.path === '/api/v1/support/tickets' && row.method === 'POST',
  );
  expect(creates).toHaveLength(2);
  expect(creates[1].body).toEqual(creates[0].body);
  await page.keyboard.press('Escape');
  await request.post(fixture + '/__test__/support', {
    data: { resolve: true, lostReplyAck: true },
  });
  await page.reload();
  await page.getByRole('button', { name: /درخواست ایزولهٔ بررسی/ }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('status')).toHaveText(t.ticketStatuses.Resolved);
  await dialog.getByLabel(t.ticketReply, { exact: true }).fill('پاسخ ایزوله');
  await dialog.getByRole('button', { name: t.sendReply, exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel(t.ticketReply, { exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: t.retry, exact: true }).click();
  await expect(dialog.getByLabel(t.ticketReply, { exact: true })).toHaveValue('');
  await expect(dialog.getByRole('status').first()).toHaveText(t.ticketStatuses.Resolved);
  await expect(dialog.getByText('پاسخ ایزوله', { exact: true })).toHaveCount(1);
  state = await (await request.get(fixture + '/__test__/state')).json();
  const replies = state.requests.filter(
    (row: { path: string; method: string }) =>
      row.path.endsWith('/messages') &&
      row.path.startsWith('/api/v1/support/tickets/') &&
      row.method === 'POST',
  );
  expect(replies).toHaveLength(2);
  expect(replies[1].body).toEqual(replies[0].body);
});
