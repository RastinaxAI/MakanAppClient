import { expect, fixture, ids, login, settleLayout, test } from './test';
import type { Locator, Page, TestInfo } from '@playwright/test';
import fa from '../../src/content/locales/fa.json';
import { deviceContacts } from '../../src/content/fa';

const messages = '/personal/messages';
const profile = '/personal/profile';
const names = ['همه', 'شخصی', 'گروه‌ها', 'کانال‌ها', 'نخوانده', 'رسمی'];
const pane = (page: Page) => page.locator('[data-chat-list]:visible');
const tabs = (page: Page) => pane(page).locator('[data-conversation-folders] button');
const compose = (page: Page) => pane(page).getByRole('link', { name: 'پیام جدید', exact: true });
const header = (page: Page) => pane(page).locator('[data-inbox-header]');
const newFrom = (from: string) => messages + '/new?kind=direct&' + new URLSearchParams({ from });
const inboxApi = '**/api/client/backend/api/v1/conversations/account?**';

async function capture(page: Page, info: TestInfo, file: string) {
  await settleLayout(page.locator('body'));
  await page.mouse.move(1, 1);
  await page.screenshot({
    path: info.outputPath(file + '.png'),
    animations: 'disabled',
    style: '.fixture-indicator { visibility: hidden }',
  });
}

async function floatingPosition(panel: Locator) {
  return panel.locator('[data-panel-action=compose]').evaluate((action) => {
    const parent = action.closest('[data-chat-list]')!.getBoundingClientRect();
    const box = action.getBoundingClientRect();
    return {
      left: Math.round(box.left - parent.left),
      bottom: Math.round(parent.bottom - box.bottom),
      size: [box.width, box.height],
    };
  });
}

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`inbox and profile chrome ${width} ${theme}`, async ({ page, context, request }, info) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme });
      await request.post(fixture + '/__test__/design');
      await login(context);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      let releaseInitial!: () => void;
      const initial = new Promise<void>((complete) => {
        releaseInitial = complete;
      });
      const holdInitial = async (route: import('@playwright/test').Route) => {
        await initial;
        await route.continue().catch(() => {});
      };
      await page.route(inboxApi, holdInitial);
      await page.goto(messages);
      await expect(pane(page).locator('[data-inbox-skeleton]')).toBeVisible();
      await capture(page, info, 'inbox-skeleton');
      releaseInitial();
      await page.unroute(inboxApi, holdInitial);
      await expect(pane(page).locator('[data-inbox-row]').first()).toBeVisible();
      await settleLayout(header(page));
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(tabs(page)).toHaveText(names);
      await expect(tabs(page).first()).toHaveAttribute('aria-pressed', 'true');
      await expect(compose(page)).toHaveCount(1);
      await expect(
        pane(page).locator('[data-panel-action=contacts], [role=search], input[type=search]'),
      ).toHaveCount(0);
      await expect(compose(page)).toHaveAttribute('href', newFrom(messages));
      expect(await floatingPosition(pane(page))).toEqual({ left: 16, bottom: 16, size: [52, 52] });
      if (width < 600)
        expect((await compose(page).boundingBox())!.y + 52).toBeLessThanOrEqual(
          (await page.locator('[data-app-navigation]:visible').boundingBox())!.y - 16,
        );
      await capture(page, info, 'inbox');

      await page.evaluate(() => document.documentElement.style.setProperty('--text-scale', '2'));
      await tabs(page).last().focus();
      await expect(tabs(page).last()).toBeInViewport({ ratio: 0.9 });
      await tabs(page).last().press('Enter');
      await expect(tabs(page).last()).toHaveAttribute('aria-pressed', 'true');
      await expect(page).toHaveURL((url) => url.searchParams.get('view') === 'official');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await header(page).getByRole('button', { name: 'گزینه‌های پیام‌رسان', exact: true }).click();
      const options = page.getByRole('dialog', { name: 'گزینه‌های پیام‌رسان' });
      await expect(options.locator('.v5-row strong')).toHaveText([
        fa.messages.invites,
        fa.messages.saved,
        fa.messages.inboxArchive,
        fa.messages.inboxFolders,
        fa.messages.inboxSettings,
      ]);
      await expect(options.locator('.v5-row small')).toHaveText([
        fa.messages.invitesHint,
        fa.messages.inboxSavedHint,
        fa.messages.inboxArchiveHint,
        fa.messages.inboxFoldersHint,
        fa.messages.inboxSettingsHint,
      ]);
      await expect(options.locator('.v5-row svg').first()).toBeVisible();
      const settings = options.getByRole('link', { name: fa.messages.inboxSettings, exact: true });
      await settings.focus();
      await expect(settings).toBeInViewport({ ratio: 0.9 });
      await page.evaluate(() => document.documentElement.style.removeProperty('--text-scale'));
      await settleLayout(options);
      if (width >= 390) {
        expect((await options.boundingBox())!.width).toBe(width === 390 ? 354 : 388);
        await options.screenshot({
          path: info.outputPath('inbox-options-panel.png'),
          animations: 'disabled',
        });
      }
      await page.keyboard.press('Escape');
      await expect(options).toBeHidden();
      await expect(
        header(page).getByRole('button', { name: fa.messages.inboxOptions }),
      ).toBeFocused();
      await compose(page).click();
      await expect(
        page
          .getByRole('searchbox', { name: 'جستجوی مخاطبین' })
          .or(page.getByRole('textbox', { name: 'جستجوی مخاطبین' })),
      ).toBeVisible();
      const picker = page.locator('[data-recipient-picker]');
      await expect(picker.locator('aside .v5-row strong')).toHaveText([
        fa.messages.createGroupAction,
        fa.messages.createChannelAction,
        fa.messages.createContactAction,
      ]);
      await expect(picker.locator('aside .v5-row')).toHaveCount(3);
      await page.getByRole('button', { name: fa.messages.recipientOptions, exact: true }).click();
      const devicePicker = page.getByRole('menuitem', { name: deviceContacts.title, exact: true });
      await expect(devicePicker).toBeVisible();
      if (width === 390 && theme === 'light') {
        await devicePicker.click();
        await expect(page.locator('[data-device-contacts]')).toBeVisible();
        await page
          .locator('[data-device-contacts]')
          .getByRole('button', { name: fa.common.back, exact: true })
          .click();
        await expect(page.locator('[data-device-contacts]')).toHaveCount(0);
      } else {
        await page.keyboard.press('Escape');
      }
      if (width !== 320) await capture(page, info, 'recipient');
      await page
        .getByRole('link', { name: 'بازگشت', exact: true })
        .filter({ visible: true })
        .click();
      await expect(tabs(page).last()).toHaveAttribute('aria-pressed', 'true');

      let releaseProfile!: () => void;
      const profilePending = new Promise<void>((complete) => {
        releaseProfile = complete;
      });
      const profileSession = '**/api/client/session';
      const holdProfile = async (route: import('@playwright/test').Route) => {
        await profilePending;
        await route.continue().catch(() => {});
      };
      await page.route(profileSession, holdProfile);
      await page.goto(profile);
      const body = page.locator('[data-client-profile]');
      await expect(body.locator('[data-profile-context-skeleton]')).toBeVisible();
      await capture(page, info, 'profile-skeleton');
      releaseProfile();
      await page.unroute(profileSession, holdProfile);
      await expect(body.locator('[data-profile-context-skeleton]')).toHaveCount(0);
      const profileHeader = page.locator(
        width < 768
          ? 'header[data-web-page-header]:visible'
          : '[data-profile-header-tools]:visible',
      );
      const themeButton = page.locator('[data-profile-theme]:visible');
      await expect(themeButton).toHaveCount(1);
      const bar = profileHeader.filter({ has: themeButton });
      const placements = await bar.evaluate((el) => {
        const bell = el.querySelector('a[href="/personal/notifications"]')!.getBoundingClientRect();
        const title = el.querySelector('h1,h2')!.getBoundingClientRect();
        const theme = el.querySelector('[data-profile-theme]')!.getBoundingClientRect();
        const bounds = el.getBoundingClientRect();
        return [
          bell.x > title.x,
          theme.x < title.x,
          Math.abs((title.left + title.right - bounds.left - bounds.right) / 2),
        ];
      });
      expect(placements.slice(0, 2)).toEqual([true, true]);
      expect(placements[2]).toBeLessThanOrEqual(1);
      const logout = body.getByRole('button', { name: 'خروج از حساب', exact: true });
      await expect(logout).toHaveAccessibleDescription(fa.profile.logoutRowHint);
      await expect(body.locator('.v5-row').filter({ hasNot: page.locator('small') })).toHaveCount(
        0,
      );
      await capture(page, info, 'profile');
      if (width === 390) {
        await logout.scrollIntoViewIfNeeded();
        await capture(page, info, 'profile-logout-row');
      }
      await logout.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: fa.profile.staySignedIn }).click();
      await expect(logout).toBeFocused();
      if (width >= 768) {
        const panel = page.locator('[data-client-context-panel=account]');
        const captions = panel.locator('[data-menu-item]');
        const order = await captions.evaluateAll((items) =>
          items.map((item) => item.getAttribute('data-menu-item')),
        );
        await body.locator('a[href="/personal/profile/edit"]').click();
        await expect(page).toHaveURL(profile + '/edit');
        await expect
          .poll(() =>
            captions.evaluateAll((items) =>
              items.map((item) => item.getAttribute('data-menu-item')),
            ),
          )
          .toEqual(order);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('tabs select real filters and do not show late or cross-tab data', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  const loginState = await login(context, 'Teacher', false);
  await page.setViewportSize({ width: 390, height: 844 });
  type Summary =
    import('../../src/generated/api/schema').components['schemas']['ConversationSummaryResult'];
  const reply = await context.request.get(
    '/api/client/backend/api/v1/conversations/account?Filter=All&Limit=30',
    {
      headers: { 'X-Makan-Context': loginState.revision },
    },
  );
  expect(reply.ok()).toBe(true);
  const base = (await reply.json()).items[0] as Summary;
  const direct: Summary = {
    ...base,
    title: 'مخاطب یک',
    scope: 'Personal',
    type: 'Direct',
    organizationId: null,
    official: null,
    isOfficial: false,
    isArchived: false,
    unreadCount: 1,
  };
  const make = (n: string, type: 'Group' | 'Channel', title: string): Summary => ({
    ...direct,
    conversationId: '00000000-0000-4000-8000-0000000000' + n,
    type,
    title,
    otherParticipant: null,
    unreadCount: 0,
  });
  const group = make('61', 'Group', 'گروه عادی');
  const channel = make('62', 'Channel', 'کانال عادی');
  const invalid = { ...make('63', 'Group', 'متادیتای نامعتبر'), isOfficial: true };
  const official: Summary = {
    ...make('64', 'Group', 'گروه رسمی آزمون'),
    scope: 'Organization',
    organizationId: ids.org,
    isOfficial: true,
    official: {
      sourceKind: 'Class',
      sourceId: ids.class,
      organizationId: ids.org,
      purpose: 'Group',
      displayLabel: 'رسمی',
      version: '1',
    },
  };
  const all = [direct, group, channel, invalid, official];
  let releaseGroup!: () => void;
  let finishGroup!: () => void;
  const late = new Promise<void>((done) => {
    releaseGroup = done;
  });
  const settled = new Promise<void>((done) => {
    finishGroup = done;
  });
  let first = true;
  const filters: string[] = [];
  await page.route(inboxApi, async (route) => {
    const filter = new URL(route.request().url()).searchParams.get('Filter')!;
    filters.push(filter);
    if (filter === 'Group' && first) {
      first = false;
      await late;
      await route
        .fulfill({ json: { items: [group], hasMore: false, nextCursor: null } })
        .catch(() => {});
      finishGroup();
      return;
    }
    const items =
      filter === 'All'
        ? all
        : filter === 'Unread'
          ? [direct]
          : all.filter((row) => row.type === filter);
    await route.fulfill({ json: { items, hasMore: false, nextCursor: null } });
  });
  await page.goto(messages + '?list=1');
  const rows = pane(page).locator('[data-inbox-row]');
  await expect(rows).toHaveCount(5);
  for (const [index, filter, visible] of [
    [1, 'Direct', ['مخاطب یک']],
    [3, 'Channel', ['کانال عادی']],
    [4, 'Unread', ['مخاطب یک']],
  ] as const) {
    await tabs(page).nth(index).click();
    await expect(page).toHaveURL((url) => url.searchParams.get('filter') === filter);
    await expect(rows.locator('strong')).toHaveText([...visible]);
  }
  await tabs(page).nth(2).click();
  await expect(pane(page).locator('[data-inbox-skeleton]')).toBeVisible();
  await expect(rows).toHaveCount(0);
  await tabs(page).last().click();
  await expect(page).toHaveURL(/filter=All.*view=official/);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('گروه رسمی آزمون');
  releaseGroup();
  await settled;
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('گروه رسمی آزمون');
  await tabs(page).nth(2).click();
  await expect(rows).toHaveCount(3);
  await expect(tabs(page).nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(pane(page).locator('[aria-pressed=true][data-filter-key]')).toHaveCount(1);
  await tabs(page).first().click();
  await expect(rows).toHaveCount(5);
  expect([...new Set(filters)].sort()).toEqual(['All', 'Channel', 'Direct', 'Group', 'Unread']);
});

test('legacy contacts replace into the searchable picker and preserve inbox scroll, focus and origin', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/inbox-pages', {
    data: { personal: 36, organization: 0 },
  });
  const session = await login(context, 'Teacher', false);
  await page.setViewportSize({ width: 390, height: 844 });
  const from = messages + '?filter=Direct&list=1';
  await page.goto(from);
  const list = pane(page).locator('[data-inbox-scroll]');
  await expect(pane(page).locator('[data-inbox-row]').first()).toBeVisible();
  const top = await list.evaluate((node) => {
    node.scrollTop = 500;
    node.dispatchEvent(new Event('scroll'));
    return node.scrollTop;
  });
  expect(top).toBeGreaterThan(300);
  expect(await floatingPosition(pane(page))).toEqual({ left: 16, bottom: 16, size: [52, 52] });
  await compose(page).click();
  await expect(page).toHaveURL(newFrom(from));
  await page.goBack();
  await expect(page).toHaveURL(from);
  await expect.poll(() => list.evaluate((node) => node.scrollTop)).toBe(top);
  await page.goto('/personal/contacts?' + new URLSearchParams({ from }));
  await expect(page).toHaveURL(newFrom(from));
  const search = page.getByRole('textbox', { name: 'جستجوی مخاطبین', exact: true });
  const records = await (
    await context.request.get(
      '/api/client/backend/api/v1/contacts?page=1&pageSize=30&favoritesOnly=false',
      {
        headers: { 'X-Makan-Context': session.revision },
      },
    )
  ).json();
  const receiver = records.items.find((item: { profile: { userId: string } }) =>
    item.profile.userId.endsWith('000101'),
  );
  const name = receiver.savedName || receiver.profile.displayName;
  await search.fill(name);
  await search.press('Enter');
  const target = page.getByRole('button', { name: new RegExp(name) });
  await expect(target).toBeEnabled();
  await target.click();
  await expect(page).toHaveURL((url) => url.pathname === messages + '/' + ids.chat);
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.some(
      (r: { path: string; query?: { q?: string } }) =>
        r.path === '/api/v1/contacts' && r.query?.q === name,
    ),
  ).toBeTruthy();
  await page.goto(profile);
  await page
    .locator('[data-client-profile]')
    .getByRole('link', { name: 'مخاطبین', exact: true })
    .click();
  await expect(page).toHaveURL('/personal/contacts');
  await expect(page.locator('[data-contacts-directory]')).toBeVisible();
});

for (const theme of ['light', 'dark'] as const) {
  test(`request-driven loading, retry and refresh in ${theme}`, async ({
    page,
    context,
    request,
  }, info) => {
    await request.post(fixture + '/__test__/design');
    await login(context);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    let unblock!: () => void;
    const slowSession = new Promise<void>((resolve) => {
      unblock = resolve;
    });
    await page.route('**/api/client/session', async (route) => {
      await slowSession;
      await route.continue().catch(() => {});
    });
    let unblockInbox!: () => void;
    const slowInbox = new Promise<void>((resolve) => {
      unblockInbox = resolve;
    });
    let dropNetwork = false;
    await page.route(inboxApi, async (route) => {
      await slowInbox;
      if (dropNetwork) return route.abort('internetdisconnected');
      await route.continue().catch(() => {});
    });

    await page.goto(messages);
    await expect(page.locator('[data-route-pending] [data-inbox-skeleton]')).toBeVisible();
    const before = await Promise.all([
      header(page).boundingBox(),
      tabs(page).first().boundingBox(),
      compose(page).boundingBox(),
    ]);
    await expect(
      pane(page).getByRole('status', { name: '' }).filter({ hasText: fa.common.loading }),
    ).toHaveCount(1);
    expect(
      await pane(page)
        .locator('[data-inbox-skeleton] span')
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
    await capture(page, info, 'inbox-session-loading');
    unblock();
    await expect(page.locator('[data-route-pending]')).toHaveCount(0);
    await expect(pane(page).locator('[data-inbox-skeleton]')).toBeVisible();
    await capture(page, info, 'inbox-loading');
    unblockInbox();
    await expect(pane(page).locator('[data-inbox-row]').first()).toBeVisible();
    expect(
      await Promise.all([
        header(page).boundingBox(),
        tabs(page).first().boundingBox(),
        compose(page).boundingBox(),
      ]),
    ).toEqual(before);

    // Polling for the same filter can fail while valid rows are still visible.
    dropNetwork = true;
    const row = pane(page).locator('[data-inbox-row]').first();
    await expect(row).toBeVisible();
    const stale = pane(page).getByRole('alert');
    await expect(stale).toBeVisible();
    await expect(row).toBeVisible();
    await expect(pane(page).locator('[data-inbox-skeleton], [data-inbox-empty]')).toHaveCount(0);
    await tabs(page).nth(3).click();
    await expect(pane(page).getByRole('alert')).toBeVisible();
    await expect(pane(page).locator('[data-inbox-row]')).toHaveCount(0);
    await expect(pane(page).locator('[data-inbox-empty]')).toHaveCount(0);
    await capture(page, info, 'inbox-error');
    dropNetwork = false;
    await pane(page).getByRole('button', { name: 'دریافت دوباره', exact: true }).click();
    await expect(pane(page).getByRole('alert')).toHaveCount(0);
    await tabs(page).last().click();
    await expect(pane(page).locator('[data-inbox-empty]')).toBeVisible();
    await capture(page, info, 'inbox-empty');

    await page.unroute('**/api/client/session');
    let readyProfile!: () => void;
    const slowProfile = new Promise<void>((resolve) => {
      readyProfile = resolve;
    });
    await page.route('**/api/client/session', async (route) => {
      await slowProfile;
      await route.continue().catch(() => {});
    });
    await page.goto(profile);
    const card = page.locator('[data-profile-context-skeleton]');
    await expect(
      page.locator('[data-route-pending] [data-profile-context-skeleton]'),
    ).toBeVisible();
    await capture(page, info, 'profile-loading');
    const beforeProfile = await page.locator('[data-profile-lead]').boundingBox();
    readyProfile();
    await expect(card).toHaveCount(0);
    expect(await page.locator('[data-profile-lead]').boundingBox()).toEqual(beforeProfile);
    await expect(page.locator('[data-client-profile] h2')).toBeVisible();
  });
}

test('saved messages resolve to the inbox account’s actual saved conversation', async ({
  context,
  page,
}) => {
  await login(context, 'Teacher', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(messages + '?filter=Unread');
  await header(page).getByRole('button', { name: fa.messages.inboxOptions, exact: true }).click();
  const saved = page
    .getByRole('dialog')
    .getByRole('button', { name: fa.messages.saved, exact: true });
  await expect(saved).toHaveAccessibleDescription(fa.messages.inboxSavedHint);
  const receipt = page.waitForResponse('**/api/client/backend/api/v1/conversations/saved');
  await saved.click();
  const result = await receipt;
  expect(result.ok()).toBe(true);
  const { conversationId } = await result.json();
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === messages + '/' + conversationId &&
      url.searchParams.get('from') === messages + '?filter=Unread',
  );
  await expect(page.locator('[data-chat-header]')).toBeVisible();
});

test('switching accounts while inbox is open clears the previous account before the next response', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(messages);
  const rows = pane(page).locator('[data-inbox-row]');
  const oldName = rows.first().locator('strong');
  await expect(oldName).toBeVisible();
  const previous = await oldName.innerText();
  let unblock!: () => void;
  const wait = new Promise<void>((complete) => {
    unblock = complete;
  });
  const active = await login(context, 'Teacher', false);
  await page.route(inboxApi, async (route) => {
    if (route.request().headers()['x-makan-context'] === active.revision) await wait;
    await route.continue().catch(() => {});
  });
  const peer = await context.newPage();
  await peer.goto('/enter');
  await peer.evaluate(() => {
    const channel = new BroadcastChannel('makan-client-session');
    channel.postMessage('changed');
    channel.close();
  });
  await page.bringToFront();
  await expect(pane(page).locator('[data-inbox-skeleton]')).toBeVisible();
  await expect(rows).toHaveCount(0);
  unblock();
  await expect(rows.first()).toBeVisible();
  await expect(oldName).not.toHaveText(previous);
});
