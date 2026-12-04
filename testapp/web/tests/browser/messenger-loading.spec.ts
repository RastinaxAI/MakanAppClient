import { expect, fixture, ids, login, test } from './test';

const inboxPath = '/api/client/backend/api/v1/conversations/account';
const foldersPath = '/api/client/backend/api/v1/messaging/folders';
const roomPath = '/personal/messages/' + ids.chat;
const historyPath = '/api/client/backend/api/v1/conversations/' + ids.chat + '/messages';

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
  const folders = page.waitForRequest((pending) => new URL(pending.url()).pathname === foldersPath);
  await inbox.getByRole('button', { name: 'بیشترِ فهرست پیام‌ها', exact: true }).click();
  await folders;
  await expect(page.getByRole('link', { name: 'پوشه‌ها', exact: true })).toBeVisible();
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
    await page.unroute(matchesPage);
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
