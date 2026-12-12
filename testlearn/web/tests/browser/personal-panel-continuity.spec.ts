import { test, expect, login, settleLayout } from './test';
import type { Locator } from '@playwright/test';
import { v103Ui } from '../../src/content/fa';
import fa from '../../src/content/locales/fa.json';

test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: 'wait' });
});

async function bounds(node: Locator) {
  await settleLayout(node);
  return node.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x, y, width, height };
  });
}

test('school and profile keep the same panel and content edges across client navigation and refresh', async ({
  page,
  context,
}) => {
  await login(context);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/personal/education');
  const school = page.locator('[data-client-context-panel=school]');
  const week = page.locator('[data-school-timeline]');
  const days = week.locator('button[data-date]');
  await expect(days).toHaveCount(7);
  const dayBoxes = await days.evaluateAll((items) =>
    items.map((item) => item.getBoundingClientRect().y),
  );
  expect(new Set(dayBoxes).size).toBe(1);
  const shell = page.locator('main .rx-workspace:visible').first();
  const homeBody = await bounds(shell);
  expect((await bounds(week)).width).toBeCloseTo(homeBody.width, 0);
  const schoolHeader = await bounds(school.locator('header'));
  const allClasses = school.getByRole('link', { name: fa.client.allClasses });
  const classesBox = await bounds(allClasses);
  await allClasses.click();
  await expect(
    page.getByRole('heading', { name: fa.sectionNav.classes, exact: true }).first(),
  ).toBeVisible();
  expect(await bounds(school.locator('header'))).toEqual(schoolHeader);
  expect(await bounds(allClasses)).toEqual(classesBox);
  expect((await bounds(shell)).width).toEqual(homeBody.width);
  await page.reload();
  await expect(allClasses).toHaveAttribute('aria-current', 'page');
  expect(await bounds(school.locator('header'))).toEqual(schoolHeader);
  await page.goto('/personal/profile');
  const identity = page.locator('[data-client-context-panel=account] [data-profile-summary]');
  const profileIdentity = await bounds(identity);
  const profileWidth = (await bounds(shell)).width;
  const account = page.locator('[data-client-context-panel=account]');
  const edit = account.locator('[data-menu-item=editProfile]');
  const menu = account.locator('[data-menu-item]:not([data-menu-item=workspaces])');
  const menuKeys = () =>
    menu.evaluateAll((items) => items.map((item) => item.getAttribute('data-menu-item')));
  const profileKeys = await menuKeys();
  const editBox = await bounds(edit);
  await edit.click();
  await expect(page).toHaveURL(/\/personal\/profile\/edit$/);
  for (const refresh of [false, true]) {
    if (refresh) await page.reload();
    await expect(edit).toHaveAttribute('aria-current', 'page');
    expect(await bounds(identity)).toEqual(profileIdentity);
    expect(await bounds(edit)).toEqual(editBox);
    expect(await menuKeys()).toEqual(profileKeys);
    expect((await bounds(shell)).width).toEqual(profileWidth);
  }
  await page.locator('[data-client-context-panel=account] [data-menu-item=workspaces]').click();
  await expect(page).toHaveURL(/\/personal\/workspaces$/);
  expect(await bounds(identity)).toEqual(profileIdentity);
  expect((await bounds(shell)).width).toEqual(profileWidth);
  await page.reload();
  expect(await bounds(identity)).toEqual(profileIdentity);
});

test('mobile profile opens the unified workspace page and preserves the theme across navigation', async ({
  page,
  context,
}) => {
  await login(context);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/profile');
  const account = page.getByRole('link', { name: fa.profile.schoolRoleAccess, exact: true });
  const switchDark = page.getByRole('button', { name: fa.profile.switchDark });
  const switchLight = page.getByRole('button', { name: fa.profile.switchLight });
  await expect(account).toHaveCount(1);
  await switchDark.click();
  await expect(switchLight).toBeVisible();
  await account.click();
  await expect(page).toHaveURL('/personal/workspaces');
  await expect(page.locator('[data-school-context-picker]')).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect(page).toHaveURL('/personal/profile');
  await expect(switchLight).toBeVisible();
});

test('mobile account navigation stays on the account home and the section drawer provides a labeled class request', async ({
  context,
  page,
}) => {
  await login(context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/profile');
  const shortcuts = page.getByRole('navigation', { name: fa.profile.accountCommunications });
  await page.getByRole('link', { name: fa.common.edit, exact: true }).click();
  await expect(page).toHaveURL(/\/personal\/profile\/edit$/);
  await expect(page.locator('[data-navigation-presentation=dock]:visible')).toBeInViewport();
  await expect(shortcuts).toHaveCount(0);
  await page.goto('/personal/extracurricular');
  await page.locator('[data-section-trigger=extra]:visible').click();
  const extra = page.getByRole('dialog').locator('[data-section-navigation=extra]');
  const create = extra.locator('[data-panel-action=createRequest]');
  await expect(create).toHaveAccessibleName('درخواست تشکیل کلاس');
  await expect(create).toBeInViewport();
  await create.click();
  await expect(page).toHaveURL(/requests\/new\?step=details/);
});

test('panel shortcuts stay at the bottom when sources open or extracurricular tabs change', async ({
  page,
  context,
}) => {
  await login(context);
  await page.setViewportSize({ width: 1440, height: 720 });
  await page.goto('/personal/assistant');
  const sidebar = page.locator('[data-assistant-context-panel]:visible');
  const sources = sidebar.getByRole('button', { name: fa.client.selectSources });
  const status = sidebar.getByRole('button', { name: fa.client.serviceStatus });
  const anchor = await bounds(status);
  expect(anchor.y + anchor.height).toBeGreaterThan(720 - 85);
  await sources.click();
  await expect(sidebar.locator('[data-assistant-source-list]')).toBeVisible();
  expect(await bounds(status)).toEqual(anchor);
  await sidebar.getByRole('button', { name: fa.client.allThreads }).click();
  await expect(page.locator('[data-assistant-history-page]')).toBeVisible();
  expect(await bounds(status)).toEqual(anchor);
  await expect(page.locator('[data-panel-actions] [data-panel-action]:visible')).toHaveCount(1);
  const newChat = await bounds(sidebar.locator('[data-panel-action]'));
  expect(Math.abs(newChat.x - (await bounds(sidebar)).x - 16)).toBeLessThan(2);
  await expect(page.getByPlaceholder(fa.client.threadSearch)).toHaveCount(1);
  await page.goto('/personal/extracurricular');
  const extra = page.locator('[data-client-context-panel=extra]');
  await expect(page.locator('[data-panel-action=createRequest]')).toHaveCount(0);
  const create = extra.locator('a[href*="/requests/new"]');
  await expect(create).toHaveCount(1);
  await expect(create).toBeInViewport();
  const archived = extra.getByRole('link', { name: fa.client.archivedClasses });
  const footer = await bounds(archived);
  expect(footer.y + footer.height).toBeGreaterThan(720 - 85);
  await extra.getByRole('link', { name: fa.client.myRequests }).click();
  await expect(page).toHaveURL(/tab=requests/);
  expect(await bounds(archived)).toEqual(footer);
  await archived.click();
  await expect(page).toHaveURL(/filter=archived/);
  await expect(archived).toHaveAttribute('aria-current', 'page');
  expect(await bounds(archived)).toEqual(footer);
});

for (const width of [390, 1440]) {
  test(
    'assistant source shortcut opens the full catalog, preserves the draft and supports direct entry at ' +
      width,
    async ({ page, context }) => {
      await login(context);
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/personal/assistant');
      const draft = page.locator('form[data-ui="composer"] textarea');
      await draft.fill('پرسش دربارهٔ درس امروز');
      const panel = page.locator('[data-assistant-context-panel]:visible');
      if (width < 768)
        await page.getByRole('button', { name: v103Ui.openContext, exact: true }).click();
      await panel.getByRole('button', { name: fa.client.mySources, exact: true }).click();
      const catalog = page.locator('main [data-assistant-sources-page]');
      await expect(page).toHaveURL(/view=sources/);
      await expect(catalog.locator('[data-source-list]')).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(draft).toBeHidden();
      await page.goBack();
      await expect(draft).toHaveValue('پرسش دربارهٔ درس امروز');
      await page.goForward();
      await page.reload();
      await expect(catalog.locator('[data-source-list]')).toBeVisible();
    },
  );
}

test('assistant history offers the actual catalog for an account without a plan on mobile', async ({
  page,
  context,
}) => {
  await login(context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant?view=history');
  const card = page.getByRole('region', { name: fa.client.personalPlan });
  await expect(card).toContainText(fa.client.noActivePlan);
  await card.getByRole('link', { name: fa.client.shopPlans }).click();
  await expect(page).toHaveURL(/\/personal\/subscription\?view=plans$/);
  await expect(page.getByRole('heading', { name: 'پلن آزمون محلی' })).toBeVisible();
});

test('assistant history shows the purchased plan and links past paid orders to their own receipts', async ({
  page,
  context,
}) => {
  await login(context);
  const planId = '12345678-0000-4000-8000-000000000001';
  const orderId = '12345678-0000-4000-8000-000000000002';
  await page.route('**/commerce/personal/subscription', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      json: {
        ...(await response.json()),
        state: 'Active',
        planDisplayName: 'اشتراک آموزشی',
        planVersionId: planId,
        subscriptionId: orderId,
        periodEndsAtUtc: '2027-01-03T00:00:00Z',
      },
    });
  });
  await page.route('**/commerce/personal/orders?**', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            orderId,
            planVersionId: planId,
            status: 'Paid',
            currency: 'IRR',
            amount: 100,
            createdAtUtc: '2026-12-01T10:00:00Z',
            paidAtUtc: '2026-12-01T10:00:01Z',
            fulfillmentState: 'SubscriptionActivated',
            latestPaymentStatus: 'Succeeded',
          },
        ],
      },
    }),
  );
  await page.goto('/personal/assistant?view=history');
  const card = page.getByRole('region', { name: fa.client.personalPlan });
  await expect(card.locator('[data-subscription-state=Active]')).toContainText('اشتراک آموزشی');
  await expect(card.getByRole('link', { name: fa.client.shopPlans })).toHaveCount(0);
  await card.locator('summary').click();
  await expect(card.getByRole('link', { name: /اشتراک آموزشی/ })).toHaveAttribute(
    'href',
    '/personal/subscription?view=payments&orderId=' + orderId,
  );
});

test('a lapsed personal plan offers renewal and an unsettled payment opens payment tracking', async ({
  context,
  page,
}) => {
  await login(context);
  let pending = false;
  await page.route('**/commerce/personal/subscription', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      json: {
        ...(await response.json()),
        state: pending ? 'PendingPayment' : 'Expired',
        planDisplayName: 'اشتراک پیشین',
        hasPendingPayment: pending,
      },
    });
  });
  await page.goto('/personal/assistant?view=history');
  const card = page.getByRole('region', { name: fa.client.personalPlan });
  await expect(card.locator('[data-subscription-state=Expired]')).toContainText('اشتراک پیشین');
  await expect(card.getByRole('link', { name: fa.client.shopPlans })).toHaveAttribute(
    'href',
    '/personal/subscription?view=plans',
  );
  pending = true;
  await page.reload();
  await expect(card.locator('[data-subscription-state=PendingPayment]')).toBeVisible();
  await expect(card.getByRole('link', { name: fa.client.shopPlans })).toHaveCount(0);
  await expect(card.getByRole('link', { name: fa.client.trackPayment })).toHaveAttribute(
    'href',
    '/personal/subscription?view=payments',
  );
});

test('a failed subscription lookup does not advertise an unverified purchase', async ({
  context,
  page,
}) => {
  await login(context);
  await page.route('**/commerce/personal/subscription', (route) =>
    route.fulfill({ status: 403, json: { code: 'FORBIDDEN' } }),
  );
  await page.goto('/personal/assistant?view=history');
  const history = page.locator('[data-assistant-history-page]');
  await expect(history.getByRole('alert')).toBeVisible();
  await expect(history.getByRole('link', { name: fa.client.shopPlans })).toHaveCount(0);
  await expect(history.locator('[data-subscription-state]')).toHaveCount(0);
});
