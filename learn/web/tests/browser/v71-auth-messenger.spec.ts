import { test, expect, login, fixture, ids, origin } from './test';
import {
  v71Ui as t,
  v6Ui,
  messagingInvitations as invites,
  deviceContacts as phoneContacts,
} from '../../src/content/fa';
import type { BrowserContext, Page } from '@playwright/test';
import { chooseAssistantPayer } from './assistant-controls';
import fa from '../../src/content/locales/fa.json';

const from = '/personal/messages?filter=Direct&list=1';
const picker = '/personal/messages/new?kind=direct&' + new URLSearchParams({ from });
async function nativeContacts(context: BrowserContext, selection: unknown[], failure = '') {
  await context.addInitScript(
    ({ selection, failure }) => {
      const calls: unknown[] = [];
      Object.assign(window, { __makanContactPickerCalls: calls });
      Object.defineProperty(navigator, 'contacts', {
        configurable: true,
        value: {
          select: async (fields: string[], options: { multiple: boolean }) => {
            calls.push({ fields, options });
            if (failure) throw new DOMException('Synthetic permission result', failure);
            return selection;
          },
        },
      });
    },
    { selection, failure },
  );
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
}
test.beforeEach(async ({ request }) => {
  await request.post(fixture + '/__test__/design');
});

test('a slow OTP challenge returns a correlation ID and is never replayed', async ({ request }) => {
  const path = '/api/v1/auth/otp/challenges';
  await request.post(fixture + '/__test__/fault', {
    data: { path, method: 'POST', delay: 12000 },
  });
  const response = await request.post('/api/client/auth/challenge', {
    headers: { Origin: origin },
    data: { phoneNumber: '09120000101' },
  });
  expect(response.status()).toBe(504);
  const error = await response.json();
  expect(error.code).toBe('UPSTREAM_UNAVAILABLE');
  expect(error.correlationId).toMatch(/^[a-f0-9-]{36}$/);
  expect(response.headers()['x-correlation-id']).toBe(error.correlationId);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(state.requests.filter((entry: { path: string }) => entry.path === path)).toHaveLength(1);
});

test('V1 inline phone stays isolated at 320 with saved large text; national OTP validation is preserved', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/enter');
  const phone = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
  await phone.fill('۰۹۱۲۰۰۰۰۱۰۱');
  await expect(phone).toHaveValue('9120000101');
  await expect(phone).toHaveCSS('text-align', 'left');
  await expect(phone).toHaveAttribute('dir', 'ltr');
  await expect(phone).toHaveAttribute('autocomplete', 'tel-national');
  await expect(page.getByRole('combobox', { name: v6Ui.authCountry, exact: true })).toHaveCount(0);
  await expect(page.locator('[data-ui="phone-field"]')).toContainText('+98');
  await page.evaluate(() => localStorage.setItem('makan-reading', 'large'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-reading', 'large');
  await phone.fill('۰۹۱۲۰۰۰۰۱۰۱');
  await noOverflow(page);
  const geometry = await page.locator('[data-ui="phone-field"]').evaluate((el) => {
    const r = el.getBoundingClientRect();
    const prefix = el.firstElementChild!.getBoundingClientRect();
    const number = el.querySelector('input')!.getBoundingClientRect();
    return {
      height: r.height,
      prefixBeforeNumber: prefix.right < number.left,
      contained: number.right <= r.right,
    };
  });
  expect(geometry.height).toBeGreaterThanOrEqual(48);
  expect(geometry.prefixBeforeNumber).toBe(true);
  expect(geometry.contained).toBe(true);
  await phone.focus();
  await expect(phone).toBeFocused();
  await page.getByRole('button', { name: 'دریافت کد تأیید', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'کد شش‌رقمی', exact: true })).toBeVisible();
});

test('U71-02/05/10 floating pencil belongs to list, respects actual navigation and opens contacts directly', async ({
  page,
  context,
}) => {
  await login(context, 'Teacher', false);
  await page.goto(from);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [767, 844],
    [768, 900],
    [834, 1112],
    [1024, 768],
    [1199, 900],
    [1200, 900],
    [1440, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    const fab = page.getByRole('link', { name: t.newMessage, exact: true });
    await expect(fab).toBeInViewport();
    // Read both rectangles in one frame while responsive navigation may still be animating.
    const { box, pane } = await fab.evaluate((el) => {
      const panel = el.closest<HTMLElement>('[data-chat-list]')!;
      return {
        box: el.getBoundingClientRect().toJSON(),
        pane: {
          ...panel.getBoundingClientRect().toJSON(),
          borderLeft: parseFloat(getComputedStyle(panel).borderLeftWidth),
          borderBottom: parseFloat(getComputedStyle(panel).borderBottomWidth),
        },
      };
    });
    // Latest compose-only contract: one56px pencil, not a clickable text row.
    expect(box.width).toBe(56);
    expect(box.height).toBe(56);
    expect(Math.abs(box.x - pane.x - 12)).toBeLessThan(1);
    expect(box.y + box.height).toBeLessThanOrEqual(pane.y + pane.height);
    if (width < 600)
      expect(box.y + box.height).toBeLessThanOrEqual(
        (await page.locator('[data-app-navigation]:visible').boundingBox())!.y - 12,
      );
    await noOverflow(page);
  }
  await page.getByRole('button', { name: t.inboxMore, exact: true }).click();
  expect(
    await page
      .locator('[data-design-scenario="UPD71-MSG-INBOX-MORE"] .v5-row strong')
      .allTextContents(),
  ).toEqual(['جستجو', 'پیام‌های ذخیره‌شده', t.archive, t.folders, 'تنظیمات پیام‌رسان']);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: t.inboxMore, exact: true })).toBeFocused();
  await page.getByRole('link', { name: t.newMessage, exact: true }).click();
  await expect(page.getByRole('heading', { name: t.newMessage, exact: true })).toBeVisible();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(page.getByRole('link', { name: t.newGroup, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: t.newChannel, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: t.newContact, exact: true })).toBeVisible();
  await expect(page.locator('[data-composer-trigger]')).toHaveCount(0);
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect(page).toHaveURL(new RegExp('filter=Direct&list=1$'));
});

for (const count of [0, 1, 65])
  test(`U71-03 saved contacts ${count}: real pagination, account-only search and discoverable add`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/messaging-repair', { data: { contactCount: count } });
    await login(context, 'Teacher', false);
    await page.goto(picker);
    if (count) await expect(page.getByText('مخاطب آزمایشی 1', { exact: true })).toBeVisible();
    if (count === 65) {
      const next = page.getByRole('button', { name: 'نمایش بیشتر', exact: true });
      await next.click();
      await expect(page.getByText('مخاطب آزمایشی 31', { exact: true })).toBeVisible();
      await next.click();
      await expect(page.getByText('مخاطب آزمایشی 65', { exact: true })).toBeVisible();
      await expect(next).toHaveCount(0);
    }
    const search = page.getByRole('textbox', { name: t.searchContacts, exact: true });
    await search.fill('وجود ندارد');
    await search.press('Enter');
    await expect(page.getByRole('link', { name: t.newContact, exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: t.newGroup, exact: true })).toHaveCount(0);
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter((r: { path: string }) => r.path === '/api/v1/people/search'),
    ).toHaveLength(0);
    expect(
      state.requests.some(
        (r: { path: string; query: { q?: string } }) =>
          r.path === '/api/v1/contacts' && r.query.q === 'وجود ندارد',
      ),
    ).toBe(true);
  });

test('U71-03 contact failure retries explicitly without replacing saved data by public people', async ({
  page,
  context,
}) => {
  await login(context, 'Teacher', false);
  await page.route('**/api/client/backend/api/v1/contacts?**', (route) =>
    route.fulfill({ status: 503, json: { code: 'FIXTURE_CONTACTS_UNAVAILABLE' } }),
  );
  await page.goto(picker);
  const error = page.locator('[data-recipient-picker]').getByRole('alert');
  await expect(error).toBeVisible();
  const retry = error.getByRole('button', { name: 'دریافت دوباره', exact: true });
  const again = page.waitForRequest((value) => value.url().includes('/api/v1/contacts?'));
  await retry.click();
  await again;
  await expect(error).toBeVisible();
  await page.unroute('**/api/client/backend/api/v1/contacts?**');
  await retry.click();
  await expect(error).toHaveCount(0);
  await expect(page.getByRole('heading', { name: t.contacts, exact: true })).toBeVisible();
});

test('U71-04 all three actions use existing flows and contact save refreshes the account picker', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/messaging-repair', { data: { contactCount: 0 } });
  await login(context, 'Teacher', false);
  await page.goto(picker);
  for (const [label, field] of [
    [t.newGroup, 'نام گروه'],
    [t.newChannel, 'نام کانال'],
  ]) {
    await page.getByRole('link', { name: label, exact: true }).first().click();
    await expect(page.getByLabel(field, { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  }
  await page.getByRole('link', { name: t.newContact, exact: true }).first().click();
  await page.getByLabel(v6Ui.contactName, { exact: true }).fill('مخاطب ذخیره‌شدهٔ جدید');
  await page.getByLabel('شماره همراه', { exact: true }).fill('۰۹۱۲۰۰۰۰۱۰۱');
  await page.getByRole('button', { name: v6Ui.saveContact, exact: true }).click();
  await expect(page.getByText('مخاطب ذخیره‌شدهٔ جدید', { exact: true })).toBeVisible();
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (r: { path: string; method: string }) => r.path === '/api/v1/contacts' && r.method === 'POST',
    ),
  ).toHaveLength(1);
  expect(
    state.requests.filter(
      (r: { path: string; method: string }) =>
        /conversations\/(groups|channels)$/.test(r.path) && r.method === 'POST',
    ),
  ).toHaveLength(0);
});

test('U71-06 the unified presets use documented filters and preserve official cursor traversal', async ({
  page,
  context,
  request,
}) => {
  await login(context, 'Teacher', false);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/personal/messages?list=1');
  const nav = page.getByRole('navigation', { name: 'نوع گفتگوها', exact: true });
  await expect(nav.getByRole('button')).toHaveText([
    'همه',
    'نخوانده',
    'رسمی',
    'مستقیم',
    'گروه‌ها',
    'کانال‌ها',
  ]);
  for (const [label, filter] of [
    ['مستقیم', 'Direct'],
    ['گروه‌ها', 'Group'],
    ['کانال‌ها', 'Channel'],
    ['نخوانده', 'Unread'],
    ['همه', 'All'],
    ['رسمی', 'All'],
  ]) {
    const button = nav.getByRole('button', { name: label, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(new URL(page.url()).searchParams.get('filter')).toBe(filter);
    await expect(nav.locator('[aria-pressed=true]')).toHaveCount(1);
    await noOverflow(page);
  }
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.some((r: { query: { Filter?: string } }) => r.query?.Filter === 'Official'),
  ).toBe(false);
});

for (const name of [
  'نام فارسی طولانی برای بررسی هویت مخاطب',
  'English Contact With A Very Long Name',
  'Sara سارا 2026 کلاس',
])
  test(`U71-07 header identity stays RTL and keeps avatar: ${name}`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/chat-kind', { data: { displayName: name } });
    await login(context, 'Teacher', false);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/messages/' + ids.chat);
    const header = page.locator('[data-chat-header]'),
      identity = page.locator('[data-chat-identity]');
    await expect(identity.getByRole('heading', { name, exact: true })).toBeVisible();
    const geometry = await header.evaluate((el) => {
      const bounds = (node: Element) => {
        const r = node.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      const identity = el.querySelector('[data-chat-identity]')!;
      return {
        back: bounds(el.firstElementChild!),
        avatar: bounds(identity.firstElementChild!),
        name: bounds(identity.querySelector('h1')!),
        more: bounds(el.lastElementChild!),
      };
    });
    expect(geometry.avatar.width).toBe(44);
    expect(geometry.avatar.height).toBe(44);
    expect(geometry.back.x).toBeGreaterThan(geometry.avatar.x);
    expect(geometry.avatar.x).toBeGreaterThan(geometry.name.x);
    expect(geometry.more.x).toBeLessThan(geometry.name.x);
    await expect(identity.getByRole('heading')).toHaveCSS('text-align', 'start');
    await expect(identity.getByRole('heading')).toHaveCSS('direction', 'rtl');
    await page.evaluate(() => (document.documentElement.dataset.reading = 'large'));
    await noOverflow(page);
    await expect(page.getByRole('textbox', { name: 'متن پیام', exact: true })).toBeInViewport();
    await identity.click();
    await expect(page).toHaveURL(new RegExp(ids.chat + '/info'));
  });

test('U71-08 invitations entry counts only valid pending received items, retains terminal states and never auto-accepts', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/messaging-repair', {
    data: {
      receivedStatuses: [
        'Pending',
        'Pending',
        'PastPending',
        'Revoked',
        'Accepted',
        'Declined',
        'Expired',
      ],
    },
  });
  await login(context, 'Teacher', false);
  await page.goto(from);
  const entry = page.locator('[data-messaging-invitations-entry]');
  await expect(entry).toHaveAccessibleName(
    fa.messages.invitationActionLabel.replace('{{count}}', '۲'),
  );
  await expect(entry.locator('b')).toHaveText('۲');
  await entry.click();
  await expect(page.getByRole('heading', { name: invites.title, exact: true })).toBeVisible();
  await expect(page.locator('[data-invitation-status]')).toHaveCount(7);
  await expect(page.getByRole('button', { name: invites.accept, exact: true })).toHaveCount(2);
  await expect(page.locator('[data-invitation-status=Expired]')).toHaveCount(2);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (r: { path: string; method: string }) =>
        /messaging\/invitations\/.+\/(accept|decline)/.test(r.path) && r.method === 'POST',
    ),
  ).toHaveLength(0);
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect(page).toHaveURL(new RegExp('filter=Direct&list=1$'));
});

test('U71-08 unknown invitation count and a failed decision never announce success or remove the card', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/messaging-repair', {
    data: { receivedStatuses: ['Pending'] },
  });
  await login(context, 'Teacher', false);
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/messaging/invitations', method: 'GET', status: 503 },
  });
  await page.goto(from);
  await expect(page.locator('[data-messaging-invitations-entry]')).toHaveAttribute(
    'aria-label',
    fa.messages.invites,
  );
  await expect(page.locator('[data-messaging-invitations-entry] b')).toHaveCount(0);
  await page.locator('[data-messaging-invitations-entry]').click();
  const retry = page.getByRole('button', { name: invites.refresh, exact: true });
  await retry.click();
  await expect(page.locator('[data-invitation-status=Pending]')).toHaveCount(1);
  await request.post(fixture + '/__test__/fault', {
    data: {
      path: '/messaging/invitations/00000000-0000-4000-8000-000000021000/accept',
      method: 'POST',
      status: 503,
    },
  });
  await page.getByRole('button', { name: invites.accept, exact: true }).click();
  await expect(page.locator('[data-messaging-invitations]').getByRole('alert')).toBeVisible();
  await expect(page.locator('[data-invitation-status=Pending]')).toHaveCount(1);
  await expect(page).toHaveURL(/messages\/invitations/);
});

test('U71-09 inbox scroll and filter return from picker; the open room draft survives resize, theme and picker round-trip', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/inbox-pages', {
    data: { personal: 31, organization: 0 },
  });
  await login(context, 'Teacher', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(from);
  await expect(page.getByText('گفتگوی حساب 1', { exact: true })).toBeVisible();
  await page.locator('[data-inbox-scroll]').evaluate((el) => {
    el.scrollTop = 500;
    el.dispatchEvent(new Event('scroll'));
  });
  const scroll = await page.locator('[data-inbox-scroll]').evaluate((el) => el.scrollTop);
  expect(scroll).toBeGreaterThan(300);
  await page.getByRole('link', { name: t.newMessage, exact: true }).click();
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect
    .poll(() => page.locator('[data-inbox-scroll]').evaluate((el) => el.scrollTop))
    .toBeCloseTo(scroll, 0);
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.goto('/personal/messages/' + ids.chat + '?filter=Direct');
  const composer = page.getByRole('textbox', { name: 'متن پیام', exact: true });
  await composer.fill('پیش‌نویس ثابت فارسی Latin 2026');
  await page.getByRole('link', { name: t.newMessage, exact: true }).click();
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.evaluate(() => {
    localStorage.setItem('makan-theme', 'dark');
    window.dispatchEvent(new Event('makan-theme-changed'));
  });
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect(composer).toHaveValue('پیش‌نویس ثابت فارسی Latin 2026');
  await expect(page.locator('[data-chat-identity]')).toBeVisible();
  const fab = (await page.locator('[data-composer-trigger]').boundingBox())!,
    list = (await page.locator('[data-chat-list]').boundingBox())!,
    room = (await page.locator('[data-message-room]').boundingBox())!;
  expect(fab.x).toBeGreaterThanOrEqual(list.x);
  expect(fab.x + fab.width).toBeLessThanOrEqual(list.x + list.width);
  expect(fab.x).toBeGreaterThanOrEqual(room.x + room.width);
  await page.setViewportSize({ width: 390, height: 540 });
  await expect(page.locator('[data-composer-trigger]')).not.toBeVisible();
  await expect(composer).toBeInViewport();
});

for (const theme of ['light', 'dark'])
  test(`U71-10/11 ${theme}: 200% text, short landscape, keyboard-sized viewport and open menus keep controls accessible`, async ({
    page,
    context,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Teacher', false);
    for (const [width, height] of [
      [320, 568],
      [390, 420],
      [834, 540],
      [1024, 540],
      [1440, 700],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(from);
      await page.evaluate(() => (document.documentElement.dataset.reading = 'large'));
      await noOverflow(page);
      const nav = page.locator('[data-app-navigation]:visible');
      const fab = page.getByRole('link', { name: t.newMessage, exact: true });
      await expect(fab).toBeInViewport();
      if (width < 600)
        expect((await fab.boundingBox())!.y + 44).toBeLessThanOrEqual(
          (await nav.boundingBox())!.y - 12,
        );
      await page.getByRole('button', { name: t.inboxMore, exact: true }).click();
      const preferences = page.getByRole('link', { name: 'تنظیمات پیام‌رسان', exact: true });
      await preferences.scrollIntoViewIfNeeded();
      await expect(preferences).toBeInViewport();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: t.inboxMore, exact: true })).toBeFocused();
      await fab.click();
      const search = page.getByRole('textbox', { name: t.searchContacts, exact: true });
      await search.scrollIntoViewIfNeeded();
      await expect(search).toBeInViewport();
      await search.fill('یافت نمی‌شود');
      await search.press('Enter');
      await page.getByRole('link', { name: t.newContact, exact: true }).scrollIntoViewIfNeeded();
      await expect(page.getByRole('link', { name: t.newContact, exact: true })).toBeInViewport();
      await noOverflow(page);
    }
  });

test('U71-06 folders retain their selected name and back destination without becoming a type filter', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/rich-messaging', { data: {} });
  await login(context, 'Student', false);
  await page.goto('/personal/messages/folders?' + new URLSearchParams({ from }));
  await page.getByRole('button', { name: 'آموزشگاه', exact: true }).click();
  await expect(
    page.locator('[data-active-folder]').getByRole('heading', { name: 'آموزشگاه', exact: true }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get('folder')).toBeTruthy();
  await page.reload();
  await expect(
    page.locator('[data-active-folder]').getByRole('heading', { name: 'آموزشگاه', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: t.allFolders, exact: true }).click();
  await expect(page.locator('[data-active-folder]')).toHaveCount(0);
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect(page).toHaveURL(new RegExp('filter=Direct&list=1$'));
});

test('U71-11 keyboard focus clears the inbox header, including 200% text and a short screen', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/inbox-pages', {
    data: { personal: 31, organization: 0 },
  });
  await login(context, 'Teacher', false);
  await page.goto('/personal/messages?list=1');
  await expect(page.getByText('گفتگوی حساب 6', { exact: true })).toBeVisible();
  for (const [width, height, large] of [
    [390, 844, false],
    [834, 1112, true],
    [390, 420, true],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      (large) => (document.documentElement.dataset.reading = large ? 'large' : 'standard'),
      large,
    );
    await expect
      .poll(() =>
        page.locator('[data-inbox-scroll]').evaluate((scroll) => {
          const header = scroll.querySelector<HTMLElement>('[data-inbox-header]');
          const controls = header?.parentElement;
          const overlay = controls && getComputedStyle(controls).position === 'sticky';
          // Header, search and folders share one pinned block. When it cannot
          // fit a short pane it scrolls naturally and reserves no overlay inset.
          const inset = overlay ? controls.getBoundingClientRect().height : 0;
          return Math.abs(parseFloat(getComputedStyle(scroll).scrollPaddingBlockStart) - inset) < 1;
        }),
      )
      .toBe(true);
    const visible = await page.locator('[data-inbox-scroll]').evaluate((scroll) => {
      const links = scroll.querySelectorAll<HTMLAnchorElement>('a[href*="/personal/messages/000"]');
      const target = links[5];
      target.blur();
      scroll.scrollTop = 0;
      scroll.scrollTop =
        target.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 10;
      target.focus();
      const r = target.getBoundingClientRect();
      return target.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
    expect(visible).toBe(true);
    await noOverflow(page);
  }
});

test('foreground use renews a persistent 30-day cookie; passive and cross-origin reads cannot extend it', async ({
  page,
  context,
}) => {
  await login(context, 'Student', false);
  const cookie = (await context.cookies()).find((item) => item.name === 'makan_client_session')!;
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.sameSite).toBe('Strict');
  expect(cookie.expires - Date.now() / 1000).toBeGreaterThan(29.9 * 86400);
  // An older browser deadline must be renewed on verified return, rather than keeping the original login date.
  await context.addCookies([{ ...cookie, expires: Date.now() / 1000 + 120 }]);
  const renewed = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/client/session') && response.request().method() === 'POST',
  );
  await page.goto('/personal/profile');
  expect((await renewed).status()).toBe(200);
  const current = (await context.cookies()).find((item) => item.name === cookie.name)!;
  expect(current.expires - Date.now() / 1000).toBeGreaterThan(29.9 * 86400);
  expect(current.expires - Date.now() / 1000).toBeLessThanOrEqual(30 * 86400);
  const passive = await context.request.get('/api/client/session');
  expect(passive.status()).toBe(200);
  expect(passive.headers()['set-cookie']).toBeUndefined();
  const forged = await context.request.post('/api/client/session', {
    headers: { Origin: 'https://external.invalid' },
  });
  expect(forged.status()).toBe(403);
  expect(forged.headers()['set-cookie']).toBeUndefined();
  const peer = await context.newPage();
  await peer.goto('/personal/messages?list=1');
  await expect(
    peer.getByRole('banner').getByRole('heading', { name: 'گفتگوها', exact: true }),
  ).toBeVisible();
});

test('live inbox conversation filtering and header public search stay distinct; new-message header has no More menu', async ({
  page,
  context,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/messages?list=1');
  const conversationSearch = page.getByRole('textbox', { name: 'جستجوی گفتگو', exact: true });
  await expect(conversationSearch).toBeVisible();
  await conversationSearch.fill('مریم');
  await conversationSearch.press('Enter');
  await expect(page).toHaveURL(/filter=All&q=/);
  await expect(conversationSearch).toHaveValue('مریم');
  await page.getByRole('button', { name: t.inboxMore, exact: true }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'جستجو', exact: true }).click();
  const search = page.getByRole('textbox', { name: 'جستجوی گفتگوها', exact: true });
  await expect(search).toBeVisible();
  await expect(page.locator('[data-inbox-header]')).toContainText('جستجو');
  expect(await search.evaluate((element) => !!element.closest('[data-inbox-header]'))).toBe(true);
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await search.fill('سارا');
  await search.press('Enter');
  await expect(page).toHaveURL(/q=/);
  await noOverflow(page);
  await page.goto(picker);
  await expect(page.locator('[data-recipient-picker]')).toBeVisible();
  await expect(
    page.getByRole('banner').getByRole('button', { name: 'گزینه‌های بیشتر', exact: true }),
  ).toHaveCount(0);
});

for (const type of ['Group', 'Channel']) {
  test(`${type} empty conversation centers its identity, explanation and actions`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/conversation-details', { data: { type } });
    await login(context, 'Student', false);
    await page.goto('/personal/messages/00000000-0000-4000-8000-000000000950');
    const hero = page.getByRole('region', { name: 'شروع گفتگو', exact: true });
    await expect(hero).toBeVisible();
    for (const width of [320, 390, 834, 1440]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
      const offsets = await hero.evaluate((element) => {
        const root = element.getBoundingClientRect();
        return [...element.children]
          .filter((node) => node.getBoundingClientRect().width)
          .map((node) => {
            const r = node.getBoundingClientRect();
            return Math.abs(r.x + r.width / 2 - root.x - root.width / 2);
          });
      });
      expect(Math.max(...offsets)).toBeLessThanOrEqual(2);
      await noOverflow(page);
    }
  });
  test(`${type} library changes local panels without replacing its header, search draft or media filter`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/conversation-details', { data: { type } });
    await login(context, 'Student', false);
    const base = '/personal/messages/00000000-0000-4000-8000-000000000950/media';
    await page.goto(base);
    const tabs = page.getByRole('tablist', { name: 'بخش‌های گفتگو', exact: true });
    await expect(tabs).toBeVisible();
    await tabs.getByRole('tab', { name: 'رسانه', exact: true }).click();
    await page.getByRole('banner').evaluate((element) => {
      element.dataset.testInstance = 'same-library-header';
    });
    const search = page.getByRole('textbox', { name: 'جستجو در گفتگو', exact: true });
    await search.fill('پیش‌نویس جستجوی رسانه');
    await page.getByRole('button', { name: 'نوع رسانه', exact: true }).click();
    await page.getByRole('combobox', { name: 'نوع رسانه', exact: true }).selectOption('Image');
    for (const name of ['سنجاق‌ها', 'پیوندها', 'اعضا', 'رسانه']) {
      await tabs.getByRole('tab', { name, exact: true }).click();
      await expect(tabs.getByRole('tab', { name, exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(page.getByRole('banner')).toHaveAttribute(
        'data-test-instance',
        'same-library-header',
      );
      expect(new URL(page.url()).pathname).toBe(base);
    }
    await expect(search).toHaveValue('پیش‌نویس جستجوی رسانه');
    await page.getByRole('button', { name: 'نوع رسانه', exact: true }).click();
    await expect(page.getByRole('combobox', { name: 'نوع رسانه', exact: true })).toHaveValue(
      'Image',
    );
    await tabs.getByRole('tab', { name: 'اعضا', exact: true }).click();
    await page.getByRole('textbox', { name: 'نام یا شناسه عضو', exact: true }).fill('مالک');
    await tabs.getByRole('tab', { name: 'رسانه', exact: true }).click();
    await tabs.getByRole('tab', { name: 'اعضا', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'نام یا شناسه عضو', exact: true })).toHaveValue(
      'مالک',
    );
    await noOverflow(page);
  });
}

for (const theme of ['light', 'dark']) {
  for (const screen of ['messenger', 'assistant'])
    test(`multiline draft ${screen} ${theme}: Enter adds lines, grows, survives resize/reload and sends only by button`, async ({
      page,
      context,
      request,
    }) => {
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await request.post(fixture + '/__test__/ai-integration', { data: {} });
      await login(context, 'Student', false);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(
        screen === 'messenger' ? '/personal/messages/' + ids.chat : '/personal/assistant?view=chat',
      );
      if (screen === 'assistant') await chooseAssistantPayer(page, 'Individual');
      const field = page.getByRole('textbox', {
        name: screen === 'messenger' ? 'متن پیام' : 'سؤال از دستیار',
        exact: true,
      });
      const send = page.getByRole('button', {
        name: screen === 'messenger' ? 'ارسال پیام' : 'ارسال سؤال',
        exact: true,
      });
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await expect(field).toBeEnabled();
      await field.fill('خط اول');
      await field.press('End');
      await field.press('Enter');
      await field.pressSequentially('خط دوم');
      await field.press('Shift+Enter');
      await field.pressSequentially('خط سوم');
      const draft = 'خط اول\nخط دوم\nخط سوم';
      await expect(field).toHaveValue(draft);
      await expect(field).toHaveAttribute('enterkeyhint', 'enter');
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [834, 1112],
        [1440, 1000],
        [390, 420],
      ]) {
        await page.setViewportSize({ width, height });
        await expect.poll(async () => (await field.boundingBox())!.height).toBeGreaterThan(85);
        const geometry = await field.evaluate((el) => ({
          height: el.clientHeight,
          content: el.scrollHeight,
          max: parseFloat(getComputedStyle(el).maxHeight),
        }));
        expect(geometry.content).toBeLessThanOrEqual(geometry.height + 1);
        expect(geometry.height).toBeLessThanOrEqual(geometry.max + 1);
        await expect(send).toBeInViewport();
        await expect(field).toHaveValue(draft);
        await noOverflow(page);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.reload();
      await expect(field).toHaveValue(draft);
      await expect.poll(async () => (await field.boundingBox())!.height).toBeGreaterThan(85);
      await field.fill(Array.from({ length: 30 }, (_, i) => `خط بلند ${i + 1}`).join('\n'));
      await field.press('Control+End');
      await field.press('Enter');
      await field.pressSequentially(' پایان');
      const capped = await field.evaluate((el) => ({
        height: el.clientHeight,
        content: el.scrollHeight,
        max: parseFloat(getComputedStyle(el).maxHeight),
        top: el.scrollTop,
        overflow: getComputedStyle(el).overflowY,
        paddingBottom: parseFloat(getComputedStyle(el).paddingBottom),
      }));
      expect(capped.height).toBeLessThanOrEqual(capped.max + 1);
      expect(capped.content).toBeGreaterThan(capped.height);
      expect(capped.top).toBeGreaterThan(0);
      expect(capped.content - capped.height - capped.top).toBeLessThanOrEqual(
        capped.paddingBottom + 1,
      );
      expect(capped.overflow).toBe('auto');
      // Model the visual viewport shrinking while the layout viewport stays unchanged.
      await page.evaluate(() => {
        Object.defineProperty(window.visualViewport!, 'height', { configurable: true, value: 360 });
        window.visualViewport!.dispatchEvent(new Event('resize'));
      });
      await expect
        .poll(() =>
          field.evaluate((el) =>
            getComputedStyle(el).getPropertyValue('--app-viewport-height').trim(),
          ),
        )
        .toBe('360px');
      await expect
        .poll(async () => (await field.boundingBox())!.height)
        .toBeLessThanOrEqual(screen === 'messenger' ? 137 : 116);
      const action = (await send.boundingBox())!;
      expect(action.y + action.height).toBeLessThanOrEqual(361);
      await page.evaluate(() => {
        Reflect.deleteProperty(window.visualViewport!, 'height');
        window.visualViewport!.dispatchEvent(new Event('resize'));
      });
      await field.fill('متنبدونفاصله'.repeat(28) + ' MakanApp-long-filename.pdf');
      await noOverflow(page);
      await expect(send).toBeInViewport();
      await field.fill('');
      await expect.poll(async () => (await field.boundingBox())!.height).toBeLessThanOrEqual(46);
      await field.fill(draft);
      const before = await (await request.get(fixture + '/__test__/state')).json();
      const isSend = (row: { path: string; method: string }) =>
        row.method === 'POST' &&
        (screen === 'messenger'
          ? row.path === `/api/v1/conversations/${ids.chat}/messages`
          : /^\/api\/v1\/ai\/chat(\/stream)?$/.test(row.path));
      expect(before.requests.filter(isSend)).toHaveLength(0);
      await page.screenshot({
        path: test.info().outputPath(`${screen}-${theme}-multiline.png`),
        animations: 'disabled',
      });
      await send.click();
      await expect(field).toHaveValue('');
      await expect
        .poll(async () => {
          const state = await (await request.get(fixture + '/__test__/state')).json();
          return state.requests.filter(isSend).length;
        })
        .toBe(1);
      const state = await (await request.get(fixture + '/__test__/state')).json();
      const calls = state.requests.filter(isSend);
      expect(calls).toHaveLength(1);
      expect(Object.values(calls[0].body)).toContain(draft);
      expect(errors).toEqual([]);
    });

  test(`phone contacts ${theme}: chosen numbers only, privacy, deduplication and explicit save use the real directory flow`, async ({
    page,
    context,
    request,
  }) => {
    await nativeContacts(context, [
      {
        name: ['دوست ذخیره‌شده از گوشی'],
        tel: ['۰۹۱۲ ۰۰۰ ۰۱۰۱', '+989120000101', '00989120000101', 'invalid'],
        email: ['never-upload@example.invalid'],
      },
      { name: ['خود کاربر'], tel: ['09120000102'] },
      { name: ['حساب غیرقابل کشف'], tel: ['09120000103'] },
    ]);
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await request.post(fixture + '/__test__/messaging-repair', { data: { contactCount: 0 } });
    await login(context, 'Teacher', false);
    await page.setViewportSize({ width: 320, height: 568 });
    const lookups: string[] = [];
    await page.route('**/api/client/backend/api/v1/people/resolve', async (route) => {
      const phone = route.request().postDataJSON().phoneNumber;
      lookups.push(phone);
      const response = await route.fetch();
      const body = await response.json();
      if (phone === '+989120000103') {
        body.isDiscoverable = false;
        body.profile = null;
      } else if (phone === '+989120000101') body.profile.isSavedContact = false;
      await route.fulfill({ response, json: body });
    });
    await page.goto(picker);
    await page.getByRole('button', { name: phoneContacts.title, exact: true }).click();
    const dialog = page.locator('[role="dialog"][data-device-contacts]');
    await expect(dialog).toBeVisible();
    expect(lookups).toEqual([]);
    expect(
      await page.evaluate(
        () =>
          (window as unknown as { __makanContactPickerCalls: unknown[] }).__makanContactPickerCalls,
      ),
    ).toEqual([]);
    await dialog.getByRole('button', { name: phoneContacts.choose, exact: true }).click();
    await expect(dialog.getByRole('status').last()).toContainText('۱ مخاطب');
    expect(lookups).toEqual(['+989120000101', '+989120000102', '+989120000103']);
    expect(
      await page.evaluate(
        () =>
          (window as unknown as { __makanContactPickerCalls: unknown[] }).__makanContactPickerCalls,
      ),
    ).toEqual([{ fields: ['name', 'tel'], options: { multiple: true } }]);
    await expect(dialog.getByRole('listitem')).toHaveCount(1);
    const stateBefore = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      stateBefore.requests.filter(
        (row: { method: string; path: string }) =>
          row.method === 'POST' && row.path === '/api/v1/contacts',
      ),
    ).toHaveLength(0);
    await noOverflow(page);
    const avatar = dialog.locator('span[aria-label="دوست ذخیره‌شده از گوشی"]');
    await expect(avatar).toHaveCSS('width', '44px');
    await expect(avatar).toHaveCSS('height', '44px');
    await page.screenshot({
      path: `test-results/multiline-contacts/after/phone-contacts-${theme}-320.png`,
      animations: 'disabled',
    });
    await dialog.getByRole('button', { name: phoneContacts.add, exact: true }).click();
    await expect(
      dialog.getByRole('button', { name: phoneContacts.saved, exact: true }),
    ).toBeDisabled();
    const state = await (await request.get(fixture + '/__test__/state')).json();
    const saves = state.requests.filter(
      (row: { method: string; path: string }) =>
        row.method === 'POST' && row.path === '/api/v1/contacts',
    );
    expect(saves).toHaveLength(1);
    expect(saves[0].body).toEqual({
      contactUserId: '00000000-0000-4000-8000-000000000101',
      savedName: 'دوست ذخیره‌شده از گوشی',
    });
    expect(JSON.stringify(state.requests)).not.toContain('never-upload@example.invalid');
    await dialog
      .getByRole('link', { name: phoneContacts.view('دوست ذخیره‌شده از گوشی'), exact: true })
      .click();
    await expect(
      page.getByRole('button', { name: v6Ui.startPersonalConversation, exact: true }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
    await expect(page).toHaveURL(new RegExp('/messages/new\\?'));
    await expect(page.getByText('دوست ذخیره‌شده از گوشی', { exact: true })).toBeVisible();
  });
}

test('phone contacts: unsupported desktop falls back to the existing phone form; D is spaced outside the contact card', async ({
  page,
  context,
}) => {
  await context.addInitScript(() =>
    Object.defineProperty(navigator, 'contacts', { configurable: true, value: undefined }),
  );
  await login(context, 'Student', false);
  await page.route('**/api/client/backend/api/v1/contacts?**', async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.items = body.items.filter((row: { contactUserId: string }) =>
      row.contactUserId.endsWith('102'),
    );
    body.items[0].savedName = 'Development Teacher';
    await route.fulfill({ response, json: body });
  });
  await page.goto(picker);
  for (const width of [320, 390, 834, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const heading = page.getByRole('heading', { name: 'D', exact: true });
    await expect(heading).toBeVisible();
    const measured = await heading.evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      gap: el.nextElementSibling!.getBoundingClientRect().top - el.getBoundingClientRect().bottom,
      align: getComputedStyle(el).textAlign,
    }));
    expect(measured).toEqual({ height: 24, gap: 8, align: 'right' });
    await noOverflow(page);
  }
  await page.getByRole('button', { name: phoneContacts.title, exact: true }).click();
  const dialog = page.locator('[role="dialog"][data-device-contacts]');
  await expect(dialog).toContainText(phoneContacts.unsupported);
  await expect(dialog.getByRole('button', { name: phoneContacts.choose, exact: true })).toHaveCount(
    0,
  );
  await dialog.getByRole('button', { name: phoneContacts.manual, exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'شماره همراه', exact: true })).toBeVisible();
});

for (const failure of ['AbortError', 'NotAllowedError'])
  test(`phone contacts: ${failure} reads no numbers and saves no contacts`, async ({
    page,
    context,
    request,
  }) => {
    await nativeContacts(context, [], failure);
    await login(context, 'Student', false);
    await page.goto(picker);
    await page.getByRole('button', { name: phoneContacts.title, exact: true }).click();
    const dialog = page.locator('[role="dialog"][data-device-contacts]');
    await dialog.getByRole('button', { name: phoneContacts.choose, exact: true }).click();
    await expect(dialog.getByRole('status')).toContainText(
      failure === 'AbortError' ? phoneContacts.cancelled : phoneContacts.denied,
    );
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (row: { path: string; method: string }) =>
          row.method === 'POST' &&
          ['/api/v1/contacts', '/api/v1/people/resolve'].includes(row.path),
      ),
    ).toHaveLength(0);
  });

test('phone contacts: a rate limit stops discovery without retries or automatic save', async ({
  page,
  context,
}) => {
  await nativeContacts(context, [{ name: ['فقط تست'], tel: ['09120000101', '09120000102'] }]);
  await login(context, 'Student', false);
  let calls = 0;
  await page.route('**/api/client/backend/api/v1/people/resolve', (route) => {
    calls++;
    return route.fulfill({
      status: 429,
      json: { code: 'RATE_LIMITED' },
      headers: { 'Retry-After': '30' },
    });
  });
  await page.goto(picker);
  await page.getByRole('button', { name: phoneContacts.title, exact: true }).click();
  const dialog = page.locator('[role="dialog"][data-device-contacts]');
  await dialog.getByRole('button', { name: phoneContacts.choose, exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(
    dialog.getByRole('button', { name: phoneContacts.choose, exact: true }),
  ).toBeEnabled();
  expect(calls).toBe(1);
  await expect(dialog.getByRole('listitem')).toHaveCount(0);
});

test('phone contacts: the contacts-directory entry preserves saved aliases and returns focus after closing', async ({
  page,
  context,
  request,
}) => {
  await nativeContacts(context, [
    { name: ['نباید نام ذخیره‌شده را عوض کند'], tel: ['09120000102'] },
  ]);
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/contacts');
  const trigger = page.getByRole('button', { name: new RegExp(phoneContacts.title) });
  await trigger.click();
  const dialog = page.locator('[role="dialog"][data-device-contacts]');
  await expect(
    dialog.getByRole('heading', { name: 'همگام‌سازی مخاطبین', exact: true }).first(),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'انتخاب مخاطبین', exact: true }).click();
  await dialog.getByRole('button', { name: phoneContacts.choose, exact: true }).click();
  await expect(
    dialog.getByRole('button', { name: phoneContacts.saved, exact: true }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (row: { path: string; method: string }) =>
        row.path === '/api/v1/contacts' && row.method !== 'GET',
    ),
  ).toHaveLength(0);
});

test('phone contacts: an oversized selection is explained before any number lookup', async ({
  page,
  context,
  request,
}) => {
  await nativeContacts(context, [
    {
      name: ['فقط شماره‌های ساختگی'],
      tel: Array.from({ length: 51 }, (_, i) => '+98912' + String(1000101 + i)),
    },
  ]);
  await login(context, 'Student', false);
  await page.goto(picker);
  await page.getByRole('button', { name: phoneContacts.title, exact: true }).click();
  const dialog = page.locator('[role="dialog"][data-device-contacts]');
  await dialog.getByRole('button', { name: phoneContacts.choose, exact: true }).click();
  await expect(dialog.getByRole('status')).toHaveText(phoneContacts.limit);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter((row: { path: string }) => row.path === '/api/v1/people/resolve'),
  ).toHaveLength(0);
});
