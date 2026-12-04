import { test, expect, login, fixture, ids } from './test';
import { text_bdce5ddbe1d3, text_974bdfc23e33 } from '../../src/content/fa';
import fa from '../../src/content/locales/fa.json';

test('closed school exam keeps its summary and own history without requesting question preview', async ({
  page,
  context,
}) => {
  await login(context);
  const api = '/api/client/backend/api/v1/academic/exams';
  await page.route('**' + api, async (route) => {
    const response = await route.fetch();
    const rows = await response.json();
    rows[0].rules.availableFromUtc = '2020-01-01T00:00:00Z';
    rows[0].rules.availableUntilUtc = '2020-02-01T00:00:00Z';
    await route.fulfill({ response, json: rows });
  });
  const denied: string[] = [];
  await page.route('**/student-preview', async (route) => {
    denied.push(route.request().url());
    await route.fulfill({ status: 403, json: { code: 'EXAM_STUDENT_PREVIEW_NOT_ALLOWED' } });
  });
  await page.goto('/personal/education/exams/' + ids.exam);
  await expect(page.getByRole('link', { name: text_bdce5ddbe1d3 })).toBeVisible({ timeout: 4000 });
  await expect(page.getByRole('button', { name: text_974bdfc23e33 })).toBeDisabled();
  expect(denied).toEqual([]);
});

test('missing school board identifies the feature, preserves the trace and offers retry on both pages', async ({
  page,
  context,
  request,
}) => {
  await login(context);
  await request.post(fixture + '/__test__/fault', {
    data: {
      method: 'GET',
      path: '/organization/official-spaces',
      status: 404,
      code: 'CONVERSATION_NOT_FOUND',
      repeat: true,
    },
  });
  for (const path of ['notices', 'official-spaces']) {
    await page.goto('/personal/education/' + path);
    const alert = page.locator('main [role=alert]');
    await expect(alert).toContainText(fa.client.boardUnavailable, { timeout: 4000 });
    await expect(alert).toContainText('fixture-error');
    await expect(alert.getByRole('button')).toBeVisible();
  }
});

test('an online 503 on independent classes shows the real error and recovers on retry', async ({
  page,
  context,
}) => {
  await login(context);
  // Keep the manual retry observable when replay would also refresh the class list.
  await page.route('**/api/v1/realtime/**', (route) =>
    route.fulfill({ status: 503, json: { status: 503 } }),
  );
  const classes = '**/api/v1/personal-classes/page?**';
  let broken = true;
  await page.route(classes, async (route) => {
    if (broken)
      await route.fulfill({ status: 503, json: { status: 503, traceId: 'test-class-outage' } });
    else await route.continue();
  });
  await page.goto('/personal/extracurricular');
  const alert = page.locator('main [role=alert]');
  await expect(alert).toContainText('test-class-outage');
  await expect(page.locator('main .connection-notice')).toHaveCount(0, { timeout: 4000 });
  broken = false;
  await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.endsWith('/personal-classes/page') && response.ok(),
    ),
    alert.getByRole('button').click({ timeout: 5000 }),
  ]);
  await expect(alert).toHaveCount(0);
});
