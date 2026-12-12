import type { Locator, Page, Route, TestInfo } from '@playwright/test';
import { expect, fixture, ids, login, settleLayout, test } from './test';

const backend = '/api/client/backend';
const sessionPath = '/api/client/session';
const shimmer = '[data-loading-shimmer]';

function pause() {
  let release = () => {};
  const pending = new Promise<void>((complete) => {
    release = complete;
  });
  return { pending, release };
}

async function hold(
  page: Page,
  path: string,
  reply: (route: Route) => Promise<void> = (route) => route.continue(),
) {
  const gate = pause();
  const seen = pause();
  const matches = (url: URL) => url.pathname === path;
  const handler = async (route: Route) => {
    seen.release();
    await gate.pending;
    await reply(route).catch(() => {});
  };
  await page.route(matches, handler);
  return {
    seen: seen.pending,
    release: gate.release,
    stop: () => {
      gate.release();
      return page.unroute(matches, handler);
    },
  };
}

async function capture(page: Page, target: Locator, info: TestInfo, file: string) {
  await expect(target.first()).toBeVisible();
  await settleLayout(target.first());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
  await page.screenshot({
    path: info.outputPath(file + '.png'),
    style: '.fixture-indicator { visibility: hidden }',
  });
}

async function fixedMotion(page: Page, shape: Locator) {
  const animation = () =>
    shape.first().evaluate((el) => getComputedStyle(el, '::after').animationName);
  await expect.poll(animation).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(animation).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    document.documentElement.dataset.motion = 'reduce';
  });
  await expect.poll(animation).toBe('none');
  await page.evaluate(() => {
    delete document.documentElement.dataset.motion;
  });
}

const gatewayError = (route: Route) =>
  route.fulfill({
    status: 503,
    json: { status: 503, code: 'SERVICE_UNAVAILABLE' },
  });
const emptyPage = (route: Route) =>
  route.fulfill({
    json: { items: [], page: 1, pageSize: 30, totalCount: 0 },
  });

for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`client shimmer ${width} ${theme}`, () => {
      test.beforeEach(async ({ page, request }) => {
        await request.post(fixture + '/__test__/design');
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme: theme });
        await page.addInitScript((name) => localStorage.setItem('makan-theme', name), theme);
      });

      test('school loads agenda before dashboard and distinguishes class error from empty', async ({
        context,
        page,
      }, info) => {
        await login(context, 'Student');
        const dashboard = await hold(page, backend + '/api/v1/dashboards/student');
        try {
          await page.goto('/personal/education', { waitUntil: 'domcontentloaded' });
          const hero = page.locator('[data-loading-shimmer="school-session"]');
          await capture(page, hero, info, 'school-home');
          const calendar = page.locator('[data-school-timeline]');
          await expect(calendar.locator('button[data-date]')).toHaveCount(7);
          await expect(calendar.locator(shimmer)).toHaveCount(0);
          await expect(hero).toBeVisible();
          dashboard.release();
          await expect(hero).toHaveCount(0);
          await expect(calendar.locator('button[data-date][aria-pressed=true]')).toHaveCount(1);
        } finally {
          await dashboard.stop();
        }

        const classesPath = backend + '/api/v1/academic/classes';
        const classes = await hold(page, classesPath, gatewayError);
        try {
          await page.goto('/personal/education/classes', { waitUntil: 'domcontentloaded' });
          const body = page.locator('main');
          await capture(page, body.locator(shimmer), info, 'school-classes');
          await expect(body.getByRole('textbox').first()).toBeVisible();
          classes.release();
          const error = body
            .getByRole('alert')
            .filter({ has: page.getByRole('button') })
            .last();
          await expect(error).toBeVisible();
          await expect(body.locator(shimmer)).toHaveCount(0);
          await page.route(
            (url) => url.pathname === classesPath,
            (route) => route.fulfill({ json: [] }),
          );
          await error.getByRole('button').first().click();
          await expect(error).toHaveCount(0);
          await expect(body.locator('h3').filter({ hasText: /کلاس/ }).last()).toBeVisible();
        } finally {
          await classes.stop();
        }
      });

      test('independent class chrome stays live while class list and requests load', async ({
        context,
        page,
        request,
      }, info) => {
        await request.post(fixture + '/__test__/personal-class');
        await login(context, 'Personal', false);
        const classes = await hold(page, backend + '/api/v1/personal-classes/page', emptyPage);
        try {
          await page.goto('/personal/extracurricular', { waitUntil: 'domcontentloaded' });
          const home = page.locator('[data-loading-shimmer="extra-class"]');
          await capture(page, home, info, 'independent-home');
          await expect(
            page
              .locator('main')
              .getByRole('link')
              .filter({ hasText: /درخواست تشکیل کلاس/ })
              .first(),
          ).toBeVisible();
          classes.release();
          await expect(home).toHaveCount(0);
        } finally {
          await classes.stop();
        }
        const requests = await hold(page, backend + '/api/v1/personal-class-requests', emptyPage);
        try {
          await page.goto('/personal/extracurricular/requests', { waitUntil: 'domcontentloaded' });
          const state = page.locator('[data-class-formation-pending]').locator(shimmer);
          await capture(page, state, info, 'independent-requests');
          requests.release();
          await expect(state).toHaveCount(0);
        } finally {
          await requests.stop();
        }
      });

      test('assistant independently loads starter and library while retaining the draft', async ({
        context,
        page,
      }, info) => {
        await login(context, 'Student', false);
        const policy = await hold(page, backend + '/api/v1/commerce/ai/simple-text/preflight');
        const draft = page.locator('form[data-ui="composer"] textarea');
        try {
          await page.goto('/personal/assistant', { waitUntil: 'domcontentloaded' });
          const starter = page.locator('[data-loading-shimmer="assistant-starter"]');
          await capture(page, starter, info, 'assistant-home');
          await fixedMotion(page, starter.locator('span[aria-hidden="true"]'));
          await draft.fill('پیش‌نویس هنگام دریافت منابع');
          policy.release();
          await expect(starter).toHaveCount(0);
          await expect(draft).toHaveValue('پیش‌نویس هنگام دریافت منابع');
        } finally {
          await policy.stop();
        }
        const catalogPath = backend + '/api/v1/sources';
        const sources = await hold(page, catalogPath, gatewayError);
        try {
          await page.goto('/personal/assistant?view=sources', { waitUntil: 'domcontentloaded' });
          const catalog = page.locator('[data-assistant-sources-page]');
          await capture(page, catalog.locator(shimmer), info, 'assistant-sources');
          sources.release();
          const error = catalog
            .getByRole('alert')
            .filter({ has: page.getByRole('button') })
            .last();
          await expect(error).toBeVisible();
          await expect(catalog.locator(shimmer)).toHaveCount(0);
          await page.route((url) => url.pathname === catalogPath, emptyPage);
          await error.getByRole('button').first().click();
          await expect(catalog.locator('[data-source-list]')).toBeVisible();
          await expect(catalog.locator(shimmer)).toHaveCount(0);
          await page.goto('/personal/assistant');
          await expect(draft).toHaveValue('پیش‌نویس هنگام دریافت منابع');
        } finally {
          await sources.stop();
        }
      });

      test('inbox keeps navigation and conversation deep links use the room shimmer', async ({
        context,
        page,
      }, info) => {
        await login(context, 'Student', false);
        const rows = await hold(page, backend + '/api/v1/conversations/account');
        try {
          await page.goto('/personal/messages?list=1', { waitUntil: 'domcontentloaded' });
          const list = page.locator('[data-chat-list]');
          const loading = list.locator('[data-inbox-skeleton]');
          await capture(page, loading, info, 'messages-inbox');
          const header = list.locator('[data-inbox-header]');
          const previous = await header.boundingBox();
          await fixedMotion(page, loading.locator('[class*="skeletonAvatar"]'));
          rows.release();
          await expect(list.locator('[data-inbox-row]').first()).toBeVisible();
          expect(await header.boundingBox()).toEqual(previous);
          await list.getByRole('button', { name: 'گروه‌ها', exact: true }).click();
          await expect(list.locator('[data-inbox-empty]')).toBeVisible();
        } finally {
          await rows.stop();
        }
        const messages = await hold(
          page,
          backend + '/api/v1/conversations/' + ids.chat + '/messages',
        );
        try {
          await page.goto('/personal/messages/' + ids.chat, { waitUntil: 'domcontentloaded' });
          await capture(page, page.locator('[data-chat-loading="history"]'), info, 'messages-room');
          messages.release();
          await expect(page.locator('[data-chat-history] [data-message-id]').first()).toBeVisible();
        } finally {
          messages.release();
          await page.unrouteAll({ behavior: 'wait' });
        }
      });

      test('profile preserves shell and edited fields across a session recheck', async ({
        context,
        page,
      }, info) => {
        await login(context, 'Student', false);
        const home = await hold(page, sessionPath);
        try {
          await page.goto('/personal/profile', { waitUntil: 'domcontentloaded' });
          const pending = page.locator('[data-route-pending] [data-client-profile]');
          await capture(page, pending, info, 'profile-home');
          home.release();
          await expect(page.locator('[data-route-pending]')).toHaveCount(0);
          await expect(page.locator('[data-client-profile]')).toBeVisible();
        } finally {
          await home.stop();
        }
        const profile = await hold(page, sessionPath);
        try {
          await page.goto('/personal/profile/edit', { waitUntil: 'domcontentloaded' });
          await capture(
            page,
            page.locator('[data-loading-shimmer="profile-edit"]'),
            info,
            'profile-edit',
          );
          await expect(
            page.getByRole('link', { name: 'بازگشت به پروفایل', exact: true }).first(),
          ).toBeVisible();
          profile.release();
          const name = page.locator('[data-profile-form] input[autocomplete="given-name"]');
          await expect(name).toHaveValue('سارا');
          await name.fill('نام در حال ویرایش');
          const recheck = await hold(page, sessionPath, gatewayError);
          try {
            await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
            await recheck.seen;
            await expect(name).toHaveValue('نام در حال ویرایش');
            const failedRenewal = page.waitForResponse(
              (response) =>
                new URL(response.url()).pathname === sessionPath && response.status() === 503,
            );
            recheck.release();
            await failedRenewal;
            await expect(name).toHaveValue('نام در حال ویرایش');
            await expect(page.locator('[data-loading-shimmer="profile-edit"]')).toHaveCount(0);
          } finally {
            await recheck.stop();
          }
        } finally {
          await profile.stop();
        }
      });
    });
  }
}

test('the first streamed text replaces the answer skeleton before completion', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', {
    data: { usageMode: 'Unmetered', streamDelay: 1000 },
  });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/assistant');
  await page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true }).fill('پرسش آزمایشی');
  await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
  const skeleton = page.locator('[data-loading-shimmer="answer"]');
  const partial = page.locator('[data-assistant-partial]');
  const result = page.locator('[data-assistant-result]');
  await expect(skeleton).toBeVisible();
  await expect(partial).toContainText('پاسخ واقعی');
  await expect(skeleton).toHaveCount(0);
  await expect(result).toHaveCount(0);
  await expect(result).toContainText('پاسخ واقعی قرارداد در محیط آزمون');
  await expect(partial).toHaveCount(0);
});

test('older messages preserve the on-screen position and current draft', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design', { data: { messageCount: 75 } });
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/messages/' + ids.chat);
  const history = page.locator('[data-chat-history]');
  const field = page.getByRole('textbox', { name: 'متن پیام', exact: true });
  await field.fill('پیش‌نویس در تاریخچه');
  const older = history.getByRole('button', { name: /پیام‌های قدیمی‌تر/ });
  await older.scrollIntoViewIfNeeded();
  const first = history.locator('[data-message-id]').first();
  const original = history.locator(
    `[data-message-id="${await first.getAttribute('data-message-id')}"]`,
  );
  const top = (await original.boundingBox())!.y;
  await older.click();
  await expect.poll(() => history.locator('[data-message-id]').count()).toBeGreaterThan(30);
  await expect.poll(async () => Math.abs((await original.boundingBox())!.y - top)).toBeLessThan(3);
  await expect(field).toHaveValue('پیش‌نویس در تاریخچه');
});
