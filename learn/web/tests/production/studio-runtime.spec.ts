import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('ordinary runtime opens the connected studio, ignores demo flags and returns to the real assistant', async ({
  page,
  context,
  request,
}, info) => {
  await context.route('**/*', (route) =>
    ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
  await request.post('http://127.0.0.1:3459/__test__/reset');
  await request.post('http://127.0.0.1:3459/__test__/ai-integration', {
    data: { usageMode: 'Unmetered' },
  });
  const headers = { Origin: 'http://127.0.0.1:3159' };
  const phoneNumber = '09120000101';
  const challenge = await context.request.post('/api/client/auth/challenge', {
    headers,
    data: { phoneNumber },
  });
  expect(challenge.status()).toBe(202);
  const verified = await context.request.post('/api/client/auth/verify', {
    headers,
    data: {
      phoneNumber,
      challengeId: (await challenge.json()).challengeId,
      code: '123456',
      deviceName: 'Isolated ordinary-runtime check',
    },
  });
  expect(verified.status()).toBe(200);
  const writes: string[] = [];
  page.on('request', (req) => {
    const path = new URL(req.url()).pathname;
    if (path.includes('/api/v1/ai/') && req.method() !== 'GET') writes.push(path);
  });
  await page.goto('/personal/assistant/studio?demo=1#samples');
  const studio = page.locator('[data-assistant-studio]');
  await expect(studio.getByRole('heading', { name: 'ابزارهای آموزشی', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'دیدن منابع نمونه', exact: true })).toHaveCount(0);
  await expect(page.locator('[data-assistant-result],[data-app-render-error]')).toHaveCount(0);
  await studio.getByRole('button', { name: 'گفتگو با دستیار', exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname === '/personal/assistant' && !url.search);
  await expect(page.locator('[data-assistant-workspace-root]')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true })).toHaveValue('');
  await expect(studio).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'دیدن منابع نمونه', exact: true })).toHaveCount(0);
  await expect(page.locator('[data-assistant-response],[data-app-render-error]')).toHaveCount(0);
  expect(writes).toEqual([]);
  await page
    .getByRole('textbox', { name: 'سؤال از دستیار', exact: true })
    .fill('پرسش آزمایشی استودیو');
  await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
  await expect(page.locator('[data-assistant-result]')).toContainText(
    'پاسخ واقعی قرارداد در محیط آزمون',
  );
  await expect(page).toHaveURL(/[?&]conversationId=[0-9a-f-]{36}/);
  expect(writes.filter((path) => /\/ai\/chat(?:\/stream)?$/.test(path))).toEqual([
    '/api/client/backend/api/v1/ai/chat/stream',
  ]);
  await page.goto('/personal/assistant');
  await expect(page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true })).toBeVisible();
  await info.attach('ordinary-runtime-evidence', {
    contentType: 'application/json',
    body: Buffer.from(
      JSON.stringify({
        productBuildId: (await readFile('.next/BUILD_ID', 'utf8')).trim(),
        runtime: 'production without MAKAN_TEST_MODE; isolated fixture backend only',
        route: new URL(page.url()).pathname,
        developmentSamplesMounted: false,
        liveServiceCalls: false,
      }),
    ),
  });
  await page.screenshot({
    path: info.outputPath('ordinary-assistant.png'),
    animations: 'disabled',
  });
});
