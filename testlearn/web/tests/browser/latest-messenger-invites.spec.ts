import { test, expect, login, fixture, ids, settleLayout } from './test';
import type { Page } from '@playwright/test';
import fa from '../../src/content/locales/fa.json';
import { messagingInvitations } from '../../src/content/fa';

const inbox = '/personal/messages?filter=All&list=1';
const invitations = '/api/client/backend/api/v1/messaging/invitations';
const number = (value: number) => new Intl.NumberFormat('fa-IR').format(value);
const label = (count: number) =>
  count > 0
    ? fa.messages.invitationActionLabel.replace('{{count}}', number(count))
    : fa.messages.invites;
const action = (page: Page) => page.locator('[data-messaging-invitations-entry]:visible');
const moreAction = (page: Page) =>
  page.getByRole('button', { name: fa.messages.inboxOptions, exact: true });

async function assertHeader(page: Page) {
  const header = page.locator('[data-inbox-header]:visible');
  const entry = action(page);
  await expect(header.getByRole('button', { name: /^دعوت‌ها و درخواست‌ها/ })).toHaveCount(1);
  await expect(entry).toHaveAttribute('type', 'button');
  await expect(entry.locator('button')).toHaveCount(0);
  await settleLayout(header);
  const geometry = await header.evaluate((element) => {
    const rect = (node: Element) => {
      const box = node.getBoundingClientRect();
      return {
        x: box.x,
        right: box.right,
        y: box.y,
        bottom: box.bottom,
        width: box.width,
        height: box.height,
      };
    };
    return {
      header: rect(element),
      invite: rect(element.querySelector('[data-messaging-invitations-entry]')!),
      more: rect(element.querySelector('[data-inbox-tools] button')!),
      archive: rect(element.querySelector('button')!),
      title: rect(element.querySelector('h1,h2')!),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  for (const control of [geometry.invite, geometry.more, geometry.archive]) {
    expect(control.width).toBe(44);
    expect(control.height).toBe(44);
    expect(control.x).toBeGreaterThanOrEqual(geometry.header.x);
    expect(control.right).toBeLessThanOrEqual(geometry.header.right);
    expect(control.y).toBeGreaterThanOrEqual(geometry.header.y);
    expect(control.bottom).toBeLessThanOrEqual(geometry.header.bottom);
  }
  const [left, right] = [geometry.invite, geometry.more].sort((a, b) => a.x - b.x);
  expect(right.x - left.right).toBeCloseTo(8, 0);
  expect(right.right).toBeLessThanOrEqual(geometry.title.x);
  expect(geometry.title.right).toBeLessThanOrEqual(geometry.archive.x);
  expect(geometry.title.x + geometry.title.width / 2).toBeCloseTo(
    geometry.header.x + geometry.header.width / 2,
    0,
  );
  expect(geometry.overflow).toBeLessThanOrEqual(1);
  // The only invitation entry is in the header. No retired row/hit area remains.
  await expect(
    page.locator('[data-inbox-scroll] > [data-messaging-invitations-entry]'),
  ).toHaveCount(0);
  return geometry;
}

for (const theme of ['light', 'dark'])
  for (const width of [320, 360, 390, 430, 768, 834, 1024, 1280, 1440, 1920])
    test(`INV header ${width} ${theme}: one accessible action beside More, no retired row`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/messaging-repair', {
        data: { receivedStatuses: ['Pending', 'Pending', 'PastPending', 'Accepted'] },
      });
      await login(context, 'Teacher', false);
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1112 });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.goto(inbox);
      await expect(action(page)).toHaveAccessibleName(label(2));
      const geometry = await assertHeader(page);
      await expect(action(page).locator('b')).toHaveText('۲');
      await expect(action(page).locator('b')).toHaveCSS('width', '22px');
      await expect(action(page).locator('b')).toHaveCSS('height', '22px');
      await expect(moreAction(page).locator('svg')).toHaveCSS('width', '22px');
      await expect(action(page).locator('[data-product-icon]')).toHaveCSS('width', '22px');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(action(page)).toHaveCSS(
        'background-color',
        await moreAction(page).evaluate((element) => getComputedStyle(element).backgroundColor),
      );
      await test.info().attach('header-geometry', {
        body: JSON.stringify(geometry, null, 2),
        contentType: 'application/json',
      });
      await test
        .info()
        .attach('inbox', { body: await page.screenshot(), contentType: 'image/png' });
      await test.info().attach('header', {
        body: await page.locator('[data-inbox-header]').screenshot(),
        contentType: 'image/png',
      });
    });

for (const count of [0, 1, 2, 9, 10, 123])
  test(`INV count ${count}: authoritative pending items, capped visual and full accessible count`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/messaging-repair', {
      data: {
        receivedStatuses: [
          ...Array(count).fill('Pending'),
          'PastPending',
          'Expired',
          'Accepted',
          'Declined',
          'Revoked',
        ],
      },
    });
    await login(context, 'Teacher', false);
    await page.goto(inbox);
    await expect(action(page)).not.toHaveAttribute('aria-busy', 'true');
    await expect(action(page)).toHaveAccessibleName(label(count));
    const badge = action(page).locator('b');
    if (count === 0) await expect(badge).toHaveCount(0);
    else {
      await expect(badge).toHaveText(count > 9 ? '۹+' : number(count));
      await expect(badge).toHaveAttribute('aria-hidden', 'true');
      await expect(badge.locator('bdi')).toHaveAttribute('dir', 'ltr');
    }
    await action(page).click();
    await expect(
      page.getByRole('heading', { name: messagingInvitations.title, exact: true }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
    await expect(action(page)).toHaveAccessibleName(label(count));
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { path: string; method: string }) =>
          r.path.includes('/messaging/invitations/') && r.method === 'POST',
      ),
    ).toHaveLength(0);
  });

test('INV loading: unknown count stays usable and opens the existing loading destination', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/messaging-repair', {
    data: { receivedStatuses: ['Pending', 'Pending'] },
  });
  await login(context, 'Teacher', false);
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**' + invitations, async (route) => {
    await waiting;
    await route.continue();
  });
  try {
    await page.goto(inbox);
    await expect(action(page)).toHaveAccessibleName(label(0));
    await expect(action(page)).toHaveAttribute('aria-busy', 'true');
    await expect(action(page)).toBeEnabled();
    await expect(action(page).locator('b')).toHaveCount(0);
    await action(page).press('Enter');
    await expect(page).toHaveURL(/\/personal\/messages\/invitations\?from=/);
  } finally {
    release();
  }
  await expect(page.locator('[data-invitation-status=Pending]')).toHaveCount(2);
});

for (const status of [403, 409, 503])
  test(`INV read ${status}: unknown count is not zero, destination retry recovers without accepting`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/messaging-repair', {
      data: { receivedStatuses: ['Pending'] },
    });
    await login(context, 'Teacher', false);
    await page.route('**' + invitations, (route) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'FIXTURE_INJECTED_FAILURE', traceId: 'fixture-invites' }),
      }),
    );
    await page.goto(inbox);
    await expect(action(page)).not.toHaveAttribute('aria-busy', 'true');
    await expect(action(page)).toHaveAccessibleName(label(0));
    await expect(action(page).locator('b')).toHaveCount(0);
    await action(page).click();
    const retry = page.getByRole('button', { name: messagingInvitations.refresh, exact: true });
    await expect(retry).toBeVisible();
    await expect(page.locator('[data-invitation-status]')).toHaveCount(0);
    await page.unroute('**' + invitations);
    await retry.click();
    await expect(page.locator('[data-invitation-status=Pending]')).toHaveCount(1);
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { path: string; method: string }) =>
          r.path.includes('/messaging/invitations/') && r.method === 'POST',
      ),
    ).toHaveLength(0);
  });

test('INV failed refresh never presents cached count as a fresh zero', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/messaging-repair', {
    data: { receivedStatuses: ['Pending', 'Pending'] },
  });
  await login(context, 'Teacher', false);
  await page.goto(inbox);
  await expect(action(page)).toHaveAccessibleName(label(2));
  await page.route('**' + invitations, (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: '{"code":"FIXTURE_INJECTED_FAILURE"}',
    }),
  );
  await expect(action(page)).toHaveAccessibleName(label(0), { timeout: 20000 });
  await expect(action(page).locator('b')).toHaveCount(0);
  await action(page).click();
  await expect(
    page.getByRole('button', { name: messagingInvitations.refresh, exact: true }),
  ).toBeVisible();
});

for (const width of [320, 390, 834])
  test(`INV large reading ${width}: long RTL title and both targets stay in the header`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/messaging-repair', {
      data: { receivedStatuses: Array(12).fill('Pending') },
    });
    await login(context, 'Teacher', false);
    await page.setViewportSize({ width, height: 520 });
    await context.addInitScript(() => localStorage.setItem('makan-reading', 'large'));
    await page.goto(inbox);
    await expect(action(page)).toHaveAccessibleName(label(12));
    const title = page.locator('[data-inbox-header] :is(h1,h2)');
    await title.evaluate((element) => {
      element.textContent = 'گفتگوهای شخصی و گروهی با عنوان بسیار طولانی برای آزمون';
    });
    await expect(title).toHaveCSS('font-size', '30px');
    await expect(title).toHaveCSS('line-height', '48px');
    await assertHeader(page);
    await expect(action(page)).toBeInViewport();
    await expect(moreAction(page)).toBeInViewport();
    await test.info().attach('large-reading', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
    await action(page).focus();
    await expect(action(page)).toBeFocused();
    await action(page).press('Enter');
    await expect(page).toHaveURL(/\/personal\/messages\/invitations\?from=/);
    await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
    await expect(action(page)).toHaveAccessibleName(label(12));
  });

test('INV keyboard: More closes with Escape, then Tab reaches invitation action independently', async ({
  page,
  context,
}) => {
  await login(context, 'Teacher', false);
  await page.goto(inbox);
  const more = moreAction(page);
  await expect(more).toBeEnabled();
  await more.focus();
  await expect(more).toBeFocused();
  await more.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(more).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(action(page)).toBeFocused();
});

test('INV desktop return retains selected conversation, query and its multiline draft', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Teacher', false);
  await page.setViewportSize({ width: 1440, height: 1000 });
  const from = `/personal/messages/${ids.chat}?filter=Direct&q=${encodeURIComponent('سارا')}`;
  await page.goto(from);
  const composer = page.getByRole('textbox', { name: 'متن پیام', exact: true });
  const draft = 'پیش‌نویس شخصی\nخط دوم بدون ارسال';
  await composer.fill(draft);
  await action(page).click();
  await expect(page).toHaveURL(/\/personal\/messages\/invitations\?from=/);
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/personal/messages/${ids.chat}\\?filter=Direct&q=`));
  await expect(composer).toHaveValue(draft);
  await expect(
    page.locator('[data-conversation-folders] [data-filter-key=Direct]'),
  ).toHaveAttribute('aria-pressed', 'true');
  expect(new URL(page.url()).searchParams.get('q')).toBe('سارا');
});

test('INV account isolation: a different account does not inherit the previous pending badge', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/messaging-repair', {
    data: { receivedStatuses: ['Pending', 'Pending'] },
  });
  await login(context, 'Teacher', false);
  await page.goto(inbox);
  await expect(action(page)).toHaveAccessibleName(label(2));
  await login(context, 'Student', false);
  await page.goto(inbox);
  await expect(action(page)).not.toHaveAttribute('aria-busy', 'true');
  await expect(action(page)).toHaveAccessibleName(label(0));
  await expect(action(page).locator('b')).toHaveCount(0);
});

test('INV mobile return keeps inbox scroll and folder with pagination', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/inbox-pages', {
    data: { personal: 31, organization: 0 },
  });
  await request.post(fixture + '/__test__/messaging-repair', {
    data: { receivedStatuses: ['Pending', 'Pending'] },
  });
  await login(context, 'Teacher', false);
  await page.setViewportSize({ width: 390, height: 844 });
  const from = '/personal/messages?filter=Direct&list=1';
  await page.goto(from);
  const scroll = page.locator('[data-inbox-scroll]');
  await expect(page.getByText('گفتگوی حساب 1', { exact: true })).toBeVisible();
  await settleLayout(scroll);
  await scroll.evaluate((element) => {
    element.scrollTop = 500;
    element.dispatchEvent(new Event('scroll'));
  });
  const before = await scroll.evaluate((element) => element.scrollTop);
  expect(before).toBeGreaterThan(300);
  await action(page).click();
  await expect(
    page.getByRole('heading', { name: messagingInvitations.title, exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect.poll(() => scroll.evaluate((element) => element.scrollTop)).toBeCloseTo(before, 0);
  expect(new URL(page.url()).searchParams.get('filter')).toBe('Direct');
  await expect(page.locator('[data-filter-key=Direct]')).toHaveAttribute('aria-pressed', 'true');
  await expect(action(page)).toHaveAccessibleName(label(2));
});

test('INV unauthenticated direct route retains the login guard without private requests', async ({
  page,
  request,
}) => {
  await page.goto('/personal/messages/invitations?from=' + encodeURIComponent(inbox));
  await expect(page).toHaveURL(/\/enter(?:\?|$)/);
  await expect(page.locator('[data-messaging-invitations]')).toHaveCount(0);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((r: { path: string }) => r.path === '/api/v1/messaging/invitations'),
  ).toHaveLength(0);
});

for (const theme of ['light', 'dark'])
  for (const width of [834, 1440])
    test(`INV selected workspace ${width} ${theme}: shared inbox inset and action preserve the open draft`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/design');
      await request.post(fixture + '/__test__/messaging-repair', {
        data: { receivedStatuses: ['Pending', 'Pending'] },
      });
      await login(context, 'Teacher', false);
      await page.setViewportSize({ width, height: width === 834 ? 1112 : 1000 });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.goto(`/personal/messages/${ids.chat}?filter=All`);
      const composer = page.getByRole('textbox', { name: 'متن پیام', exact: true });
      await composer.fill('پیش‌نویس فضای گفتگو\nبدون ارسال');
      await expect(action(page)).toHaveAccessibleName(label(2));
      const geometry = await assertHeader(page);
      const pane = (await page.locator('[data-chat-list]').boundingBox())!;
      expect(geometry.header.x - pane.x).toBe(12);
      expect(geometry.header.y - pane.y).toBe(16);
      expect(geometry.header.width).toBe(pane.width - 24);
      await action(page).click();
      await expect(
        page.getByRole('heading', { name: messagingInvitations.title, exact: true }),
      ).toBeVisible();
      await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
      await expect(composer).toHaveValue('پیش‌نویس فضای گفتگو\nبدون ارسال');
    });
