import type { components } from '../../src/generated/api/schema';
import { expect, fixture, ids, login, test } from './test';

const inboxPath = '/api/client/backend/api/v1/conversations/account';
const foldersPath = '/api/client/backend/api/v1/messaging/folders';
const roomPath = '/personal/messages/' + ids.chat;
const historyPath = '/api/client/backend/api/v1/conversations/' + ids.chat + '/messages';

test('the inbox downloads visible photos before photos down the list', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  const photoIds = Array.from(
    { length: 30 },
    (_, index) => `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
  );
  const requested = new Set<string>();
  await page.route(
    (url) => url.pathname === inboxPath,
    async (route) => {
      const response = await route.fetch();
      const data = (await response.json()) as components['schemas']['AccountInboxPageResult'];
      const sample = data.items.find((row) => row.type === 'Direct' && row.otherParticipant);
      if (!sample?.otherParticipant) throw new Error('Inbox fixture needs a direct conversation');
      const participant = sample.otherParticipant;
      await route.fulfill({
        response,
        json: {
          items: photoIds.map((id, index) => ({
            ...sample,
            conversationId: id,
            title: `گفتگوی آزمایشی ${index + 1}`,
            otherParticipant: {
              ...participant,
              userId: id,
              profilePhoto: { fileAssetId: id, contentType: 'image/png' },
            },
          })),
          nextCursor: null,
          hasMore: false,
        },
      });
    },
  );
  await page.route('**/api/client/profile-media/*', async (route) => {
    requested.add(new URL(route.request().url()).pathname.split('/').at(-1)!);
    await route.fulfill({
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0z0AAAAASUVORK5CYII=',
        'base64',
      ),
    });
  });
  await page.goto('/personal/messages');
  const inbox = page.getByLabel('فهرست گفتگوها', { exact: true });
  await expect(inbox.getByText('گفتگوی آزمایشی 1', { exact: true })).toBeVisible();
  await expect.poll(() => requested.has(photoIds[0])).toBe(true);
  const lastPhoto = photoIds.at(-1)!;
  expect(requested.has(lastPhoto)).toBe(false);
  expect(requested.size).toBeLessThan(photoIds.length / 2);
  await inbox.getByText('گفتگوی آزمایشی 30', { exact: true }).scrollIntoViewIfNeeded();
  await expect.poll(() => requested.has(lastPhoto)).toBe(true);
});

test('changing the local official view reuses the loaded All inbox page', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/messages');
  const inbox = page.getByLabel('فهرست گفتگوها', { exact: true });
  await expect(inbox.getByText('مریم رضایی', { exact: true })).toBeVisible();
  const reads: string[] = [];
  page.on('request', (pending) => {
    const url = new URL(pending.url());
    if (url.pathname === inboxPath) reads.push(url.searchParams.get('Filter') ?? '');
  });
  await inbox.locator('[data-filter-key="Official"]').click();
  await expect(page).toHaveURL(/[?&]view=official/);
  await expect(inbox.getByText('مریم رضایی', { exact: true })).toHaveCount(0);
  await inbox.locator('[data-filter-key="All"]').click();
  await expect(inbox.getByText('مریم رضایی', { exact: true })).toBeVisible();
  expect(reads).toEqual([]);
});

test('the public config starts while inbox scripts are still downloading', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  const paths: string[] = [];
  page.on('request', (pending) => paths.push(new URL(pending.url()).pathname));
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/_next/static/**/*.js', async (route) => {
    await held;
    await route.continue();
  });
  try {
    const config = page.waitForResponse(
      (response) => new URL(response.url()).pathname === '/app-config.json' && response.ok(),
      { timeout: 5000 },
    );
    await Promise.all([page.goto('/personal/messages', { waitUntil: 'commit' }), config]);
    expect(paths).not.toContain('/api/client/session');
    expect(paths).not.toContain(inboxPath);
  } finally {
    release();
  }
  await expect(
    page.getByLabel('فهرست گفتگوها').getByText('مریم رضایی', { exact: true }),
  ).toBeVisible();
  expect(paths.filter((path) => path === '/app-config.json')).toHaveLength(1);
});

test('a mobile room loads its history and starts sidebar reads only when visible', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  const paths: string[] = [];
  page.on('request', (pending) => paths.push(new URL(pending.url()).pathname));
  await page.goto(roomPath);
  await expect(page.getByRole('textbox', { name: 'متن پیام', exact: true })).toBeVisible();
  await expect(page.locator('[data-chat-list]')).toHaveCount(0);
  expect(paths).toContain(historyPath);
  expect(paths).not.toContain(inboxPath);
  expect(paths).not.toContain(foldersPath);
  expect(paths).not.toContain('/api/client/backend/api/v1/workspaces/snapshot');
  expect(paths).not.toContain('/api/client/backend/api/v1/messaging/invitations');

  await page.setViewportSize({ width: 1024, height: 900 });
  const inbox = page.getByLabel('فهرست گفتگوها', { exact: true });
  await expect(inbox.getByText('مریم رضایی', { exact: true })).toBeVisible();
  expect(paths).toContain(inboxPath);
  expect(paths).not.toContain(foldersPath);
  await inbox.getByRole('button', { name: 'گزینه‌های پیام‌رسان', exact: true }).click();
  const foldersLink = page
    .getByRole('dialog', { name: 'گزینه‌های پیام‌رسان' })
    .getByRole('link', { name: 'پوشه‌ها', exact: true });
  await expect(foldersLink).toBeVisible();
  expect(paths).not.toContain(foldersPath);
  await Promise.all([
    page.waitForRequest((pending) => new URL(pending.url()).pathname === foldersPath),
    foldersLink.click(),
  ]);
  await expect(page).toHaveURL((url) => url.pathname === '/personal/messages/folders');
});

test('a personal deep link loads its focused history while room scripts download', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  let sessionLoaded = false;
  const historyReads: URL[] = [];
  page.on('response', (response) => {
    if (new URL(response.url()).pathname === '/api/client/session' && response.ok())
      sessionLoaded = true;
  });
  page.on('request', (pending) => {
    const url = new URL(pending.url());
    if (url.pathname === historyPath) historyReads.push(url);
  });
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  // Isolate the initial read from independent live and replay refreshes.
  await page.route(
    (url) =>
      url.pathname.startsWith('/api/client/hub') ||
      url.pathname.startsWith('/api/client/backend/api/v1/realtime/'),
    (route) => route.abort(),
  );
  await page.route('**/_next/static/**/*.js', async (route) => {
    if (sessionLoaded) await held;
    await route.continue();
  });
  const composer = page.getByRole('textbox', { name: 'متن پیام', exact: true });
  try {
    const history = page.waitForResponse(
      (response) => new URL(response.url()).pathname === historyPath && response.ok(),
      { timeout: 5000 },
    );
    await Promise.all([page.goto(roomPath + '?sequence=3', { waitUntil: 'commit' }), history]);
    await expect(composer).toHaveCount(0);
  } finally {
    release();
  }
  await expect(composer).toBeVisible();
  expect(historyReads.map((url) => url.searchParams.get('beforeSequence'))).toEqual(['4']);
});

test('opening the inbox and a personal conversation starts data reads during navigation', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/profile');

  async function checkOverlap(href: string, apiPath: string, open: () => Promise<void>) {
    const matchesPage = (url: URL) => url.pathname === href;
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(matchesPage, async (route) => {
      if (route.request().headers().rsc === '1') await held;
      await route.continue();
    });
    try {
      const read = page.waitForRequest((pending) => new URL(pending.url()).pathname === apiPath, {
        timeout: 5000,
      });
      await Promise.all([open(), read]);
      expect(new URL(page.url()).pathname).not.toBe(href);
    } finally {
      release();
    }
    await page.waitForURL(matchesPage);
  }

  await checkOverlap('/personal/messages', inboxPath, () =>
    page.locator('[data-navigation-target="/personal/messages"]:visible').click(),
  );
  const link = page
    .getByLabel('فهرست گفتگوها', { exact: true })
    .getByRole('link')
    .filter({ hasText: 'مریم رضایی' });
  await expect(link).toBeVisible();
  await checkOverlap(roomPath, historyPath, () => link.click());
  await expect(page.getByRole('textbox', { name: 'متن پیام', exact: true })).toBeVisible();
});
