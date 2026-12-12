import type { Page, TestInfo } from '@playwright/test';
import fa from '../../src/content/locales/fa.json';
import { v101Ui, v6Ui } from '../../src/content/fa';
import { expect, fixture, ids, login, settleLayout, test } from './test';

const profile = '/personal/profile';
const school = '/personal/education';
const agenda = school + '/schedule';

async function capture(page: Page, info: TestInfo, name: string) {
  await settleLayout(page.locator('body'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    (page.viewportSize()?.width ?? 0) + 1,
  );
  await page.screenshot({ path: info.outputPath(name + '.png'), animations: 'disabled' });
}

for (const width of [390, 820, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`account and school routes at ${width}px in ${theme}`, async ({
      page,
      context,
      request,
    }, info) => {
      await page.setViewportSize({
        width,
        height: width === 390 ? 844 : width === 820 ? 1024 : 960,
      });
      await page.emulateMedia({ colorScheme: theme });
      await request.post(fixture + '/__test__/design');
      const session = await login(context);
      await page.clock.setFixedTime(new Date('2026-12-11T08:30:00Z'));
      await page.goto(profile);
      const html = page.locator('html');
      await expect(html).toHaveAttribute('data-theme', theme);
      const back = page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true });
      const role = page.getByRole('link', { name: fa.profile.schoolRoleAccess, exact: true });
      const support = page.locator('a[href="/personal/settings/support"]:visible');
      const finance = page.locator('a[href="/personal/subscription"]:visible');
      await expect(role).toHaveCount(1);
      const next = theme === 'light' ? 'dark' : 'light';
      const themeButton = page.getByRole('button', {
        name: next === 'dark' ? fa.profile.switchDark : fa.profile.switchLight,
      });
      await expect(themeButton).toBeVisible();
      await expect(page.locator('[data-route-pending]')).toHaveCount(0);
      const buttonBounds = (await themeButton.boundingBox())!;
      const notificationBounds = (await page
        .locator('header a[href="/personal/notifications"]:visible')
        .boundingBox())!;
      expect(buttonBounds.x + buttonBounds.width).toBeLessThanOrEqual(notificationBounds.x + 1);
      const home = page.locator('[data-client-profile]');
      const lead = home.locator('[data-profile-lead]');
      const details = home.locator('a[href="/personal/profile/details"]');
      const activeSchool = home.locator('a[href="/personal/workspaces"]');
      await expect(activeSchool).toContainText('دانش‌آموز');
      await expect(activeSchool).toContainText('آموزشگاه آفتاب');
      await expect(lead.locator('a[href="/personal/profile/edit"]')).toHaveText(
        width === 390 ? fa.common.edit : fa.profile.edit,
      );
      await settleLayout(home);
      const card =
        width === 390 ? [16, 182, 358] : width === 820 ? [22, 204, 444] : [224, 204, 560];
      const roleBounds = (await activeSchool.boundingBox())!;
      expect([roleBounds.x, roleBounds.y, roleBounds.width].map(Math.round)).toEqual(card);
      expect(Math.round(roleBounds.height)).toBe(94);
      expect((await home.boundingBox())!.width).toBeLessThanOrEqual(560);
      if (width === 390) {
        const communications = home.getByRole('navigation', {
          name: fa.profile.accountCommunications,
        });
        const services = home.getByRole('navigation', { name: fa.profile.accountServices });
        await expect(lead.locator('[data-profile-avatar]')).toBeVisible();
        await expect(lead.locator('bdi[dir=ltr]')).toHaveText('@' + session.user.username);
        await expect(communications.locator('.v5-row strong')).toHaveText([
          fa.profile.accountDetails,
          fa.sectionNav.invites,
          fa.client.contacts,
        ]);
        await expect(services.getByRole('link')).toHaveCount(3);
        await expect(support).toContainText(fa.profile.supportHomeHint);
        await expect(finance).toContainText(fa.profile.billingHint);
      } else {
        const summary = home.getByRole('region', { name: fa.profile.accountDetails });
        await expect(summary.locator('dl dd bdi[dir=ltr]')).toHaveCount(2);
        await expect(details).toHaveText(fa.profile.seeAllDetails);
        await expect(
          page.locator('[data-client-context-panel=account] [data-profile-summary]'),
        ).toBeVisible();
      }
      await capture(page, info, 'profile');
      if (width === 390) {
        const logout = home.getByRole('button', { name: 'خروج از حساب', exact: true });
        await logout.click();
        const dialog = page.getByRole('dialog');
        const stay = dialog.getByRole('button', { name: fa.profile.staySignedIn });
        const leave = dialog.getByRole('button', { name: 'خروج از حساب', exact: true });
        await expect(stay).toBeFocused();
        await settleLayout(dialog);
        expect((await stay.boundingBox())!.x).toBeGreaterThan((await leave.boundingBox())!.x);
        await capture(page, info, 'logout');
        await stay.click();
        await expect(dialog).toHaveCount(0);
        await expect(logout).toBeFocused();
        await home.getByRole('link', { name: fa.sectionNav.invites, exact: true }).click();
        await expect(page).toHaveURL('/personal/invitations');
        await page.goBack();
        await expect(page).toHaveURL(profile);
        await home.getByRole('link', { name: fa.client.contacts, exact: true }).click();
        await expect(page).toHaveURL('/personal/contacts');
        await page.goBack();
        await expect(page).toHaveURL(profile);
      }
      await details.click();
      await expect(page).toHaveURL(profile + '/details');
      await expect(page.locator('[data-profile-overview]')).toContainText(session.user.displayName);
      await expect(page.locator('[data-profile-overview]')).toContainText('دانش‌آموز');
      const personalInfo = page.getByRole('region', { name: 'مشخصات فردی' });
      await expect(personalInfo.locator('bdi[dir=ltr]')).toHaveText(session.user.phoneNumber);
      await expect(personalInfo).toContainText('تاریخ تولد');
      await expect(page.getByRole('region', { name: 'وضعیت سنی' })).toContainText('تأیید');
      await back.click();
      await expect(page).toHaveURL(profile);
      await role.click();
      await expect(page).toHaveURL('/personal/workspaces');
      await expect(page.getByRole('radio', { name: /دانش‌آموز/ })).toBeChecked();
      await capture(page, info, 'workspaces');
      await back.click();
      await expect(page).toHaveURL(profile);
      await support.click();
      await expect(page).toHaveURL('/personal/settings/support');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await page.reload();
      await expect(page.getByRole('button', { name: v101Ui.newTicket })).toBeVisible();
      await expect(page.getByText(v101Ui.noTickets, { exact: true })).toBeVisible();
      await capture(page, info, 'support');
      await back.click();
      await expect(page).toHaveURL(profile);
      await finance.click();
      await expect(page).toHaveURL('/personal/subscription');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await page.reload();
      await expect(page.getByRole('link', { name: new RegExp(v6Ui.myPayments) })).toBeVisible();
      await expect(
        page.locator('footer').getByRole('link', { name: v6Ui.availablePlans }),
      ).toHaveAttribute('href', '/personal/subscription?view=plans');
      await capture(page, info, 'subscription');
      await back.click();
      await expect(page).toHaveURL(profile);
      await themeButton.click();
      await expect(html).toHaveAttribute('data-theme', next);
      await page.reload();
      await expect(html).toHaveAttribute('data-theme', next);
      await page
        .getByRole('button', {
          name: theme === 'light' ? fa.profile.switchLight : fa.profile.switchDark,
        })
        .click();
      await expect(html).toHaveAttribute('data-theme', theme);
      await page.goto('/personal/settings');
      for (const key of [
        'phoneChangeDetail',
        'supportDetail',
        'installDetail',
        'deleteAccountDetail',
      ] as const)
        await expect(
          page.getByText(fa.profile[key], { exact: true }).filter({ visible: true }),
        ).toBeVisible();
      await capture(page, info, 'settings');
      if (width === 390) {
        await page.evaluate(() => localStorage.setItem('makan-reading', 'large'));
        await page.reload();
        await expect(html).toHaveAttribute('data-reading', 'large');
        const detail = page
          .getByText(fa.profile.deleteAccountDetail, { exact: true })
          .filter({ visible: true });
        await detail.scrollIntoViewIfNeeded();
        await expect(detail).toBeInViewport();
        await capture(page, info, 'settings-large');
        await page.evaluate(() => localStorage.removeItem('makan-reading'));
      }
      await page.goto(school);
      const rail = page.locator('[data-school-timeline] button[data-date]');
      await expect(rail).toHaveCount(7);
      await expect(rail.first()).toHaveAttribute('aria-pressed', 'true');
      await expect(rail.first()).toHaveAttribute('data-date', '2026-12-11');
      await expect(rail.last()).toHaveAttribute('data-date', '2026-12-17');
      await capture(page, info, 'school');
      await page.goto(agenda);
      const controls = page.getByRole('navigation', { name: 'جابه‌جایی هفته' });
      await expect(controls).toHaveAttribute('data-week-start', '2026-12-11');
      await expect(controls).toHaveAttribute('data-week-end', '2026-12-17');
      const prev = controls.getByRole('button', { name: 'هفتهٔ قبل' });
      const nextWeek = controls.getByRole('button', { name: 'هفتهٔ بعد' });
      expect((await prev.boundingBox())!.x).toBeGreaterThan((await nextWeek.boundingBox())!.x);
      await expect(page.locator('ol li[data-date]')).toHaveCount(7);
      await capture(page, info, 'schedule');
    });
  }
}

test('limited workspaces cannot be activated and a valid change updates the live account', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/v6-contexts', { data: {} });
  await login(context, 'Teacher');
  await page.goto(profile);
  await page.getByRole('link', { name: fa.profile.schoolRoleAccess, exact: true }).click();
  const confirm = page.getByRole('button', { name: fa.profile.confirmRole, exact: true });
  const access = page.locator('[data-selected-workspace-access]');
  await page.getByRole('radio', { name: 'آموزشگاه سپهر · مدرس' }).check();
  await expect(access).toContainText(fa.profile.roleRestricted);
  await expect(confirm).toBeDisabled();
  await page.getByRole('radio', { name: 'آموزشگاه سپهر · والد' }).check();
  await expect(access).toContainText(fa.profile.roleAvailable);
  await expect
    .poll(
      async () =>
        (await (await context.request.get('/api/client/session')).json()).context.activeRole,
    )
    .toBe('Teacher');
  await confirm.click();
  await expect(page).toHaveURL(profile);
  await expect
    .poll(
      async () =>
        (await (await context.request.get('/api/client/session')).json()).context.activeRole,
    )
    .toBe('Parent');
  await expect(
    page.getByText('آموزشگاه سپهر', { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.goto('/personal/workspaces?view=access');
  await expect(page.getByRole('radio', { name: 'آموزشگاه سپهر · والد' })).toBeChecked();
});

test('a personal account can review its access without any school membership', async ({
  context,
  page,
}) => {
  await login(context, 'Personal');
  await page.goto(profile);
  const card = page.getByRole('link', { name: fa.profile.schoolRoleAccess, exact: true });
  await expect(card).toContainText('فضای شخصی نمونه');
  await card.click();
  await expect(page).toHaveURL('/personal/workspaces');
  await expect(page.getByRole('radio')).toHaveCount(1);
  await expect(page.getByRole('radio')).toBeChecked();
  await expect(page.locator('[data-selected-workspace-access]')).toContainText(
    fa.profile.roleAvailable,
  );
  await expect(page.getByText(v6Ui.noAccess, { exact: true })).toBeVisible();
});

test('a narrow profile wraps a saved long name and cancelling logout restores focus and scroll', async ({
  context,
  page,
  request,
}, info) => {
  await login(context);
  const name = 'آوا صادقی‌نژاد با نام نمایشی طولانی';
  await page.setViewportSize({ width: 320, height: 520 });
  await page.goto(profile + '/edit');
  await page.getByLabel('نام نمایشی', { exact: true }).fill(name);
  await page.getByRole('button', { name: 'ذخیره تغییرات', exact: true }).click();
  await expect(page).toHaveURL(profile);
  const lead = page.locator('[data-profile-lead]');
  const identity = lead.getByRole('heading', { name, exact: true });
  await expect(identity).toBeVisible();
  expect(
    await identity.evaluate(
      (node) => node.clientHeight / parseFloat(getComputedStyle(node).lineHeight),
    ),
  ).toBeGreaterThanOrEqual(2);
  const header = page.getByRole('banner');
  const dock = page.locator('[data-navigation-presentation=dock]:visible');
  await expect(header).toBeInViewport();
  await expect(dock).toBeInViewport();
  const headerBox = await header.boundingBox();
  const dockBox = await dock.boundingBox();
  const scroll = page.locator('main .rx-content:visible');
  const logout = page.getByRole('button', { name: 'خروج از حساب', exact: true });
  await logout.scrollIntoViewIfNeeded();
  await expect.poll(() => scroll.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  expect(await header.boundingBox()).toEqual(headerBox);
  expect(await dock.boundingBox()).toEqual(dockBox);
  const savedScroll = await scroll.evaluate((node) => node.scrollTop);
  await logout.click();
  const dialog = page.getByRole('dialog');
  const stay = dialog.getByRole('button', { name: fa.profile.staySignedIn });
  await expect(stay).toBeFocused();
  await capture(page, info, 'logout-confirmation');
  await stay.click();
  await expect(dialog).toHaveCount(0);
  await expect(logout).toBeFocused();
  expect(await scroll.evaluate((node) => node.scrollTop)).toBe(savedScroll);
  await expect(page).toHaveURL(profile);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.some(
      (row: { method: string; path: string }) =>
        row.method === 'POST' && row.path.includes('logout'),
    ),
  ).toBe(false);
  await logout.click();
  await dialog.getByRole('button', { name: 'خروج از حساب', exact: true }).click();
  await expect(page).toHaveURL('/enter');
});

test('last calendar date is reachable at 320px and Tehran midnight refreshes today', async ({
  context,
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.clock.install({ time: new Date('2026-12-11T20:29:00Z') });
  await request.post(fixture + '/__test__/education-case', {
    data: {
      sessions: [
        {
          id: '00000000-0000-4000-8000-000000000841',
          classId: ids.class,
          title: 'جلسهٔ جمعه',
          startUtc: '2026-12-11T11:00:00Z',
          endUtc: '2026-12-11T11:30:00Z',
          status: 'Scheduled',
        },
        {
          id: '00000000-0000-4000-8000-000000000842',
          classId: ids.class,
          title: 'جلسهٔ پنجشنبه',
          startUtc: '2026-12-17T09:00:00Z',
          endUtc: '2026-12-17T10:00:00Z',
          status: 'Scheduled',
        },
      ],
    },
  });
  await login(context);
  await page.goto(school);
  const rail = page.locator('[data-school-timeline] button[data-date]');
  const events = page.locator('[data-school-events]');
  await expect(rail.first()).toContainText('جمعه');
  await expect(events).toContainText('جلسهٔ جمعه');
  await rail.last().scrollIntoViewIfNeeded();
  await expect(rail.last()).toBeInViewport({ ratio: 0.99 });
  await rail.last().click();
  await expect(events).toContainText('جلسهٔ پنجشنبه');
  await expect(events).not.toContainText('جلسهٔ جمعه');
  await page.clock.fastForward(61_000);
  await expect(rail.first()).toContainText('شنبه');
  await expect(rail.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(rail.last()).toHaveAttribute('data-date', '2026-12-18');
  await page.goto(agenda);
  const controls = page.getByRole('navigation', { name: 'جابه‌جایی هفته' });
  await expect(controls).toHaveAttribute('data-week-start', '2026-12-12');
  await page.clock.setFixedTime(new Date('2026-12-12T20:30:01Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(controls).toHaveAttribute('data-week-start', '2026-12-13');
});

test('week controls keep the latest selection when an earlier request finishes late', async ({
  context,
  page,
  request,
}) => {
  await page.clock.setFixedTime(new Date('2025-03-20T08:30:00Z'));
  await request.post(fixture + '/__test__/education-case', {
    data: {
      sessions: [
        {
          id: '00000000-0000-4000-8000-000000000851',
          classId: ids.class,
          title: 'قدیمیِ هفت روز قبل',
          startUtc: '2025-03-13T09:00:00Z',
          endUtc: '2025-03-13T10:00:00Z',
          status: 'Scheduled',
        },
        {
          id: '00000000-0000-4000-8000-000000000852',
          classId: ids.class,
          title: 'بازهٔ تازه',
          startUtc: '2025-03-27T09:00:00Z',
          endUtc: '2025-03-27T10:00:00Z',
          status: 'Scheduled',
        },
        {
          id: '00000000-0000-4000-8000-000000000853',
          classId: ids.class,
          title: 'جلسهٔ زودتر',
          startUtc: '2025-03-27T08:00:00Z',
          endUtc: '2025-03-27T08:30:00Z',
          status: 'Scheduled',
        },
      ],
    },
  });
  await login(context);
  await page.goto(agenda);
  const controls = page.getByRole('navigation', { name: 'جابه‌جایی هفته' });
  const prev = controls.getByRole('button', { name: 'هفتهٔ قبل' });
  const next = controls.getByRole('button', { name: 'هفتهٔ بعد' });
  const days = page.locator('ol li[data-date]');
  await expect(days).toHaveCount(7);
  await expect(controls).toHaveAttribute('data-week-start', '2025-03-20');
  await expect(controls.locator('strong')).toContainText('۳۰ اسفند ۱۴۰۳ تا ۶ فروردین ۱۴۰۴');
  await expect(days.filter({ hasText: fa.school.noScheduleForDay })).toHaveCount(7);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let completed!: () => void;
  const late = new Promise<void>((resolve) => {
    completed = resolve;
  });
  await page.route(
    (url) =>
      url.pathname.endsWith('/academic/schedule') &&
      url.searchParams.get('fromUtc') === '2025-03-12T20:30:00.000Z',
    async (route) => {
      const response = await route.fetch();
      await gate;
      try {
        await route.fulfill({ response });
      } catch {
        // The retired request can already be cancelled by React Query.
      } finally {
        completed();
      }
    },
  );
  const priorRequest = page.waitForRequest((req) => req.url().includes('2025-03-12T20%3A30'));
  try {
    await prev.click();
    await priorRequest;
    await next.evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
    await expect(controls).toHaveAttribute('data-week-start', '2025-03-27');
    await expect(days.first()).toContainText('بازهٔ تازه');
  } finally {
    release();
  }
  await late;
  await expect(days.first().getByRole('link')).toHaveText([/جلسهٔ زودتر/, /بازهٔ تازه/]);
  await expect(days.filter({ hasText: 'قدیمیِ هفت روز قبل' })).toHaveCount(0);
  await prev.click();
  await expect(days.first()).toHaveAttribute('data-date', '2025-03-20');
});
