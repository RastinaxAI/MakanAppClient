import type { Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { test, expect, fixture, login, settleLayout } from './test';
import fa from '../../src/content/locales/fa.json';
import { v103Ui, v102Ui, v6Ui } from '../../src/content/fa';

async function checkRecipientWidth(page: Page, width: number) {
  const workspace = page.locator('[data-recipient-workspace]');
  await settleLayout(workspace);
  const main = (await page.getByRole('main').boundingBox())!;
  const pane = (await page.locator('[data-recipient-pane]').boundingBox())!;
  expect(Math.abs((await workspace.boundingBox())!.width - main.width)).toBeLessThan(2);
  expect(pane.width).toBe(width === 390 ? width : width === 820 ? 260 : 344);
  expect(Math.abs(pane.x + pane.width - main.x - main.width)).toBeLessThan(2);
}

async function snapshot(page: Page, name: string) {
  const out = process.env.MAKAN_CORRECTED_SCREENSHOTS;
  if (!out) return;
  await mkdir(out, { recursive: true });
  await settleLayout(page.locator('main').first());
  await page.screenshot({ path: join(out, name + '.png'), animations: 'disabled' });
}

test('public policy opens at its own URL and returns to the same phone draft and focus', async ({
  page,
}) => {
  for (const [width, height] of [
    [390, 844],
    [820, 1024],
    [1440, 960],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/enter');
    const phone = page.locator('#phone-number');
    await phone.fill('912');
    const trigger = page.locator('button[data-auth-policy]');
    await trigger.click();
    const policy = page.getByRole('dialog', { name: fa.auth.policyLabel });
    await expect(page).toHaveURL(/\/enter\?view=policy$/);
    await expect(policy).toBeVisible();
    const card = await policy.locator('details').first().locator('..').boundingBox();
    expect(card!.width).toBeCloseTo(Math.min(width - 32, 560), 0);
    expect(card!.y).toBeCloseTo(203, 0);
    await policy.getByText(fa.auth.policyPrivacy, { exact: true }).click();
    await expect(policy.getByText(fa.auth.privacyBody, { exact: true })).toBeVisible();
    await policy.getByRole('button', { name: fa.auth.returnToLogin }).click();
    await expect(policy).toHaveCount(0);
    await expect(phone).toHaveValue('912');
    await expect(trigger).toBeFocused();
    await page.goto('/enter?view=policy');
    await expect(policy).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/enter$/);
  }
});

test('school lessons and class requests keep the five mobile destinations above the safe area', async ({
  page,
  context,
}) => {
  await login(context, 'Student');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    '/personal/education/assignments',
    '/personal/extracurricular/requests/new?step=details',
  ]) {
    await page.goto(path);
    const dock = page.locator('[data-navigation-presentation=dock]:visible');
    await expect(dock.getByRole('link')).toHaveCount(5);
    await expect(dock).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  }
});

for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  test(
    'normal entry, four server filters and both inbox actions at ' + width,
    async ({ context, page, request }) => {
      await request.post(fixture + '/__test__/design');
      await request.post(fixture + '/__test__/inbox-pages', {
        data: { personal: 40, organization: 0 },
      });
      await login(context);
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const nav = page.locator('[data-app-navigation]:visible');
      await expect(nav.locator('a')).toHaveCount(5);
      const targets = [
        '/personal/education',
        '/personal/extracurricular',
        '/personal/assistant',
        '/personal/messages',
        '/personal/profile',
      ];
      for (const href of targets) {
        const destination = nav.locator('a[href="' + href + '"]');
        await destination.click();
        await expect.poll(() => new URL(page.url()).pathname).toBe(href);
        await expect(destination).toHaveAttribute('aria-current', 'page');
        const positions = await destination.evaluate((link) => ({
          icon: link.firstElementChild!.getBoundingClientRect().bottom,
          label: link.lastElementChild!.getBoundingClientRect().top,
        }));
        expect(positions.label - positions.icon).toBeCloseTo(3, 0);
      }
      await nav.locator('a[href="/personal/messages"]').click();
      const list = page.locator('[data-chat-list]:visible').first();
      const tabs = list.locator('[data-filter-key]');
      await expect(tabs).toHaveCount(4);
      for (const key of ['Direct', 'Channel', 'Group', 'All']) {
        const tab = list.locator('[data-filter-key="' + key + '"]');
        await tab.click();
        await expect(tab).toHaveAttribute('aria-pressed', 'true');
        await expect
          .poll(async () => {
            const state = await (await request.get(fixture + '/__test__/state')).json();
            return state.requests.some(
              (r: { path: string; search?: string; query?: Record<string, string> }) =>
                r.path === '/api/v1/conversations/account' &&
                (r.query?.Filter === key || new URLSearchParams(r.search).get('Filter') === key),
            );
          })
          .toBe(true);
      }
      await expect(list.locator('[data-inbox-row]').first()).toBeVisible();
      const top = await list.locator('[data-inbox-row]').first().boundingBox();
      const rail = await list.locator('[data-inbox-controls]').boundingBox();
      expect(Math.abs(top!.y - rail!.y - rail!.height)).toBeLessThan(4);
      const contacts = list.locator('[data-panel-action=contacts]');
      const compose = list.locator('[data-panel-action=compose]');
      const upper = await contacts.boundingBox(),
        lower = await compose.boundingBox();
      expect(upper!.width).toBe(52);
      expect(lower!.height).toBe(52);
      const pane = (await list.boundingBox())!;
      expect(pane.x + pane.width - upper!.x - upper!.width).toBeCloseTo(16, 0);
      expect(pane.y + pane.height - lower!.y - lower!.height).toBeCloseTo(16, 0);
      expect(lower!.x).toBe(upper!.x);
      expect(lower!.y - upper!.y - upper!.height).toBe(8);
      const scroll = list.locator('[data-inbox-scroll]');
      await scroll.evaluate((el) => {
        el.scrollTop = 250;
      });
      await expect.poll(() => scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(180);
      await contacts.click();
      await expect(page.locator('[data-contacts-directory]')).toBeVisible();
      await checkRecipientWidth(page, width);
      await snapshot(page, 'CON-01-' + width);
      await page.goBack();
      await expect.poll(() => scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(180);
      await compose.click();
      await expect(page.locator('[data-recipient-picker]')).toBeVisible();
      await checkRecipientWidth(page, width);
      await snapshot(page, 'MSG-03-' + width);
      await page.goBack();
      await expect(list.locator('[data-filter-key=All]')).toHaveAttribute('aria-pressed', 'true');
    },
  );
}

test('two acknowledged assistant conversations keep their own questions, replies and activity order after reading and reload', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  const draft = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
  const send = page.getByRole('button', { name: 'ارسال سؤال', exact: true });
  const banner = page.locator('[data-web-page-header=assistant]');
  const questions = ['برنامهٔ مطالعهٔ درس علوم', 'مرور مسئله‌های فصل ریاضی'];
  const ids: string[] = [];
  await page.getByRole('button', { name: fa.client.suggestions.plan, exact: true }).click();
  await expect(draft).toHaveValue(fa.client.starterQuestions.plan);
  for (const [index, question] of questions.entries()) {
    await draft.fill(question);
    await send.click();
    await expect(page.locator('[data-assistant-result]')).toContainText('پاسخ واقعی قرارداد');
    const id = new URL(page.url()).searchParams.get('conversationId');
    expect(id).toMatch(/^[\da-f-]{36}$/);
    ids.push(id!);
    if (!index) await banner.getByRole('button', { name: v103Ui.newConversation }).click();
  }
  expect(new Set(ids).size).toBe(2);
  await banner.getByRole('button', { name: v102Ui.history, exact: true }).click();
  const recent = page.locator('[data-assistant-history-page]');
  await expect(recent.locator('[data-recent-id]').first()).toHaveAttribute(
    'data-recent-id',
    ids[1],
  );
  await expect(recent.locator('[data-recent-id]').last()).toContainText(questions[0]);
  await expect(recent.locator('[data-recent-id]').first()).toContainText('پاسخ واقعی قرارداد');
  await recent.getByRole('textbox').fill('علوم');
  await expect(recent.locator('[data-recent-id]')).toHaveCount(1);
  await recent.locator('[data-recent-id]').click();
  await expect(page.locator('[data-assistant-history-turn=user]')).toHaveText(
    new RegExp(questions[0]),
  );
  await expect(page.locator('[data-assistant-history-turn=assistant]')).toContainText(
    'پاسخ واقعی قرارداد',
  );
  await page.goBack();
  await expect(page).toHaveURL(/view=history/);
  await page.reload();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(recent.locator('[data-recent-id]').first()).toHaveAttribute(
    'data-recent-id',
    ids[1],
  );
  const requests = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(
    requests.filter(
      (r: { method: string; path: string }) =>
        r.method === 'POST' && r.path === '/api/v1/ai/chat/stream',
    ),
  ).toHaveLength(2);
  for (const [width, height] of [
    [390, 844],
    [820, 1024],
    [1440, 960],
  ]) {
    await page.setViewportSize({ width, height });
    await snapshot(page, 'AST-06-' + width);
  }
});

test('grade details, finance choices and editable support topics use the selected row and original account', async ({
  context,
  page,
}) => {
  await login(context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/education/reports');
  const grade = page
    .getByRole('button', { name: 'تمرین فصل دوم', exact: true })
    .filter({ visible: true });
  await grade.click();
  let dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading')).toHaveText('تمرین فصل دوم');
  await expect(dialog).toContainText(fa.client.releasedGrade);
  await snapshot(page, 'grade-detail-390');
  await page.keyboard.press('Escape');
  await expect(grade).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/personal/profile');
  const menu = page.locator('[data-client-context-panel=account]');
  await menu.getByRole('button', { name: fa.sectionNav.plans, exact: true }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('link', { name: new RegExp(v6Ui.myPayments) })).toBeVisible();
  await snapshot(page, 'finance-options-1440');
  await dialog.getByRole('link', { name: new RegExp(v6Ui.restorePurchase) }).click();
  await expect(page).toHaveURL(/subscription\?view=restore/);
  await expect(dialog).toHaveCount(0);
  await page.goBack();
  await menu.getByRole('button', { name: fa.sectionNav.support, exact: true }).click();
  await dialog.getByRole('button', { name: fa.client.supportSubjects.grades, exact: true }).click();
  await expect(dialog.locator('output')).toHaveText(fa.client.supportSubjects.grades);
  await snapshot(page, 'support-topic-1440');
  await dialog.getByRole('button', { name: fa.common.continue, exact: true }).click();
  await expect(dialog.locator('input:not([type=hidden])').first()).toHaveValue(
    fa.client.supportSubjects.grades,
  );
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/personal\/profile$/);
});

test('the second class owns its join command and receipt after opening a different class', async ({
  context,
  page,
  request,
}) => {
  const { classId } = await (
    await request.post(fixture + '/__test__/personal-class', { data: {} })
  ).json();
  const session = await login(context, 'Student', false);
  const api = '/api/v1/personal-classes';
  const base = await (
    await context.request.get('/api/client/backend' + api + '/' + classId, {
      headers: { 'X-Makan-Context': session.revision },
    })
  ).json();
  const firstId = '00000000-0000-4000-8000-000000001895';
  const classes = [
    { ...base, id: firstId, title: 'کارگاه هنر', capacity: 8 },
    { ...base, title: 'باشگاه علوم', capacity: 13 },
  ].map((c) => ({
    ...c,
    isHost: false,
    capabilities: { ...c.capabilities, canViewOwnResults: false, canManageMembers: false },
  }));
  const read = async (path: string, body: unknown) =>
    expect(
      (
        await request.post(fixture + '/__test__/fault', {
          data: { path, method: 'GET', status: 200, repeat: true, testResponseBody: body },
        })
      ).ok(),
    ).toBe(true);
  await read(api + '/page', { items: classes, page: 1, pageSize: 30, totalCount: 2 });
  for (const c of classes) await read(api + '/' + c.id, c);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/extracurricular');
  await page.getByRole('link', { name: classes[1].title, exact: true }).click();
  await page.getByRole('link', { name: 'درخواست عضویت', exact: true }).click();
  await expect(page.getByRole('main')).toContainText(classes[1].title);
  await expect(page.getByRole('main')).toContainText('۱۳');
  const join = page.getByRole('button', { name: 'درخواست عضویت', exact: true });
  await join.click();
  const follow = page.getByRole('link', { name: fa.client.followJoin, exact: true });
  await expect(follow).toBeVisible();
  await snapshot(page, 'EXC-join-second-390');
  await follow.click();
  const rows = page.locator('[data-account-class-join-requests]');
  await expect(rows.getByRole('link')).toContainText(classes[1].title);
  await page.goto('/personal/extracurricular');
  await page.getByRole('link', { name: classes[0].title, exact: true }).click();
  await page.getByRole('link', { name: 'درخواست عضویت', exact: true }).click();
  await expect(join).toBeEnabled();
  await expect(follow).toHaveCount(0);
  await page.goto('/personal/extracurricular?tab=requests');
  await rows.getByRole('link').click();
  await expect(page).toHaveURL(new RegExp(classId + '$'));
  await expect(join).toBeDisabled();
  const calls = (await (await request.get(fixture + '/__test__/state')).json()).requests;
  expect(
    calls
      .filter(
        (r: { method: string; path: string }) =>
          r.method === 'POST' && r.path.endsWith('/join-requests'),
      )
      .map((r: { path: string }) => r.path),
  ).toEqual([api + '/' + classId + '/join-requests']);
});

test('cancelling support creates no ticket and confirming sends the chosen topic only once', async ({
  context,
  page,
  request,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/personal/profile');
  const trigger = page
    .locator('[data-client-context-panel=account]')
    .getByRole('button', { name: fa.sectionNav.support, exact: true });
  const dialog = page.getByRole('dialog');
  const submissions = async () =>
    (
      (await (await request.get(fixture + '/__test__/state')).json()).requests as {
        method: string;
        path: string;
        body: { subject?: string; category?: string };
      }[]
    ).filter((r) => r.method === 'POST' && r.path.endsWith('/tickets'));
  await trigger.click();
  await dialog.getByRole('button', { name: fa.client.supportSubjects.grades, exact: true }).click();
  await dialog.getByRole('button', { name: fa.common.cancel, exact: true }).click();
  expect(await submissions()).toHaveLength(0);
  await trigger.click();
  await dialog
    .getByRole('button', { name: fa.client.supportSubjects.classAccess, exact: true })
    .click();
  await dialog.getByRole('button', { name: fa.common.continue, exact: true }).click();
  await dialog.locator('textarea').fill('شرح مشکل دسترسی به کلاس برای آزمون محلی.');
  await dialog.getByRole('button', { name: fa.common.back, exact: true }).click();
  await expect(dialog.locator('output')).toHaveText(fa.client.supportSubjects.classAccess);
  expect(await submissions()).toHaveLength(0);
  await dialog.getByRole('button', { name: fa.common.continue, exact: true }).click();
  await expect(dialog.locator('textarea')).toHaveValue('شرح مشکل دسترسی به کلاس برای آزمون محلی.');
  await dialog.locator('button[type=submit]').click();
  await expect(page).toHaveURL(/settings\/support\?ticket=/);
  await expect(
    page.getByRole('dialog').getByRole('heading', { name: fa.client.supportSubjects.classAccess }),
  ).toBeVisible();
  expect((await submissions()).map((r) => r.body.category)).toEqual([
    fa.client.supportSubjects.classAccess,
  ]);
});
