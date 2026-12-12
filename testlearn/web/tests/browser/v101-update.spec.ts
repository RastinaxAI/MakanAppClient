import { test, expect, login, fixture, origin, ids, settleLayout } from './test';
import {
  auth_verify,
  text_515ee981f4a0,
  text_a2af9c4ab7db,
  v101Ui as t,
} from '../../src/content/fa';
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
  const group = dialog.getByRole('group', { name: t.assistantContext, exact: true });
  await expect(group).toBeVisible();
  const student = group.locator('input[type="radio"][value$=":Student"]').first();
  await student.check();
  await dialog.getByRole('button', { name: 'اعمال زمینه', exact: true }).click();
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

test('clearing an existing profile bio sends an empty string and persists after reload', async ({
  context,
  page,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  const bio = page.getByRole('textbox', { name: t.bio, exact: true });
  const save = page.getByRole('button', { name: text_a2af9c4ab7db, exact: true });
  await page.goto('/personal/profile/edit');
  await bio.fill('دربارهٔ من در حساب آزمایشی');
  await save.click();
  await expect(page).toHaveURL(/\/personal\/profile$/);
  await page.goto('/personal/profile/edit');
  await expect(bio).toHaveValue('دربارهٔ من در حساب آزمایشی');
  await bio.fill('');
  await save.click();
  await expect(page).toHaveURL(/\/personal\/profile$/);
  await page.goto('/personal/profile/edit');
  await expect(bio).toHaveValue('');
  const { requests } = await (await request.get(fixture + '/__test__/state')).json();
  const updates = requests.filter((entry: { path: string }) => entry.path === '/api/v1/me/profile');
  expect(updates.at(-1)?.body.bio).toBe('');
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

test('profile identity and account details occupy the native panels in both themes', async ({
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
      const profile = page.locator('[data-client-profile]');
      await settleLayout(profile);
      // PRO-01 (4:2430, 4:2224, 4:2018) keeps identity in the mobile list or right section panel.
      const mobile = width < 768;
      const panelWidth = width < 1200 ? 260 : 344;
      const railWidth = width < 1200 ? 72 : 88;
      const expectedWidth = mobile ? width : Math.min(560, width - railWidth - panelWidth - 32);
      await expect
        .poll(async () => Math.abs((await profile.boundingBox())!.width - expectedWidth))
        .toBeLessThan(1);
      const box = (await profile.boundingBox())!;
      const identity = page.locator('[data-profile-summary]:visible');
      await expect(identity).toHaveAttribute('href', '/personal/profile/edit');
      const card = (await identity.boundingBox())!;
      expect(card.height).toBeCloseTo(130, 0);
      if (mobile) {
        const details = profile.locator('a[href="/personal/profile/details"]');
        expect((await details.boundingBox())!.y).toBeGreaterThanOrEqual(card.y + card.height);
        expect(card.width).toBeCloseTo(width - 2, 0);
      } else {
        const panel = (await page.locator('[data-client-context-panel=account]').boundingBox())!;
        expect(panel.width).toBeCloseTo(panelWidth, 0);
        expect(card.x).toBeGreaterThanOrEqual(panel.x);
        expect(box.x + box.width).toBeLessThan(panel.x);
        await expect(profile.locator('dl')).toBeVisible();
      }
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

test('f7d0466 chooses an authorized organization class without changing the school workspace or sending an AI question', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  const session = await login(context, 'Teacher');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant?view=chat');
  await page
    .getByRole('banner')
    .getByRole('button', { name: t.assistantContext, exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[type=radio][value$=":Teacher"]').first().check();
  await dialog.getByLabel('محدودهٔ کلاس').selectOption(ids.class);
  const ack = page.waitForResponse(
    (r) => r.request().method() === 'PUT' && r.url().endsWith('/ai/assistant-context'),
  );
  await dialog.getByRole('button', { name: 'اعمال زمینه' }).click();
  const response = await ack;
  expect(response.status()).toBe(200);
  expect(response.request().postDataJSON()).toMatchObject({
    kind: 'OrganizationClass',
    role: 'Teacher',
    classId: ids.class,
    subjectOrganizationPersonId: null,
  });
  const selected = await response.json();
  expect(selected.version).toBeTruthy();
  expect((await (await context.request.get('/api/client/session')).json()).revision).toBe(
    session.revision,
  );
});

test('f7d0466 requires an authorized child for a parent assistant context', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/parent-case', { data: { foreignChild: true } });
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Parent');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant?view=chat');
  await page
    .getByRole('banner')
    .getByRole('button', { name: t.assistantContext, exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[type=radio][value$=":Parent"]').first().check();
  const apply = dialog.getByRole('button', { name: 'اعمال زمینه' });
  await expect(apply).toBeDisabled();
  const child = dialog.getByRole('combobox', { name: 'فرزند', exact: true });
  await expect(child.getByRole('option', { name: 'نازنین موسوی' })).toHaveCount(1);
  await expect(child.getByRole('option', { name: 'فرزند آموزشگاه دیگر' })).toHaveCount(0);
  await child.selectOption({ label: 'نازنین موسوی' });
  const selected = await child.inputValue();
  const ack = page.waitForResponse(
    (r) => r.request().method() === 'PUT' && r.url().endsWith('/ai/assistant-context'),
  );
  await apply.click();
  const response = await ack;
  expect(response.status()).toBe(200);
  expect(response.request().postDataJSON()).toMatchObject({
    kind: 'Organization',
    role: 'Parent',
    classId: null,
    subjectOrganizationPersonId: selected,
  });
});
