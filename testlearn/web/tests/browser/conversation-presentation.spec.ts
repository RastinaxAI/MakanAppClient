import type { Route } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { expect, fixture, ids, login, settleLayout, test } from './test';

const direct = '/personal/messages/' + ids.chat;
const groupId = '00000000-0000-4000-8000-000000000950';
const group = '/personal/messages/' + groupId;
const threadApi = '/api/client/backend/api/v1/conversations/';
const longName = 'سحر نادری — Development Teacher With A Very Long Name برای آزمون هدر';

test('the room header searches only this conversation through the existing service', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(direct);
  await page
    .locator('[data-chat-header]')
    .getByRole('link', { name: 'جستجو در گفتگو', exact: true })
    .click();
  const search = page.getByRole('textbox', { name: 'جستجو در گفتگو', exact: true });
  await search.fill('معادله');
  const response = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname.endsWith('/api/v1/messages/search') &&
      url.searchParams.get('conversationId') === ids.chat &&
      url.searchParams.get('q') === 'معادله' &&
      response.ok()
    );
  });
  await search.press('Enter');
  await response;
  await expect(
    page.locator('[data-message-search-results]').getByRole('link').first(),
  ).toBeVisible();
});

function gate() {
  let release = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { pending, release };
}

for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`room header, attachment anchor and independent loading at ${width} ${theme}`, async ({
      context,
      page,
      request,
    }, info) => {
      await request.post(fixture + '/__test__/design', { data: { messageCount: 28 } });
      await request.post(fixture + '/__test__/chat-kind', { data: { displayName: longName } });
      await request.post(fixture + '/__test__/conversation-details', {
        data: { systemMessages: true },
      });
      await login(context, 'Student', false);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme });
      const summaryGate = gate();
      const historyGate = gate();
      const presenceGate = gate();
      const refreshGate = gate();
      const refreshStarted = gate();
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const holdSummary = async (route: Route) => {
        await summaryGate.pending;
        await route.continue().catch(() => {});
      };
      await page.route(
        (url) =>
          new Set([threadApi + ids.chat + '/summary', threadApi + 'account']).has(url.pathname),
        holdSummary,
      );
      const historyPath = (url: URL) => url.pathname === threadApi + ids.chat + '/messages';
      let watchRefresh = false;
      await page.route(historyPath, async (route) => {
        if (!watchRefresh) {
          await historyGate.pending;
        } else {
          refreshStarted.release();
          await refreshGate.pending;
        }
        await route.continue().catch(() => {});
      });
      await page.route('**/api/client/backend/api/v1/people/*/presence', async (route) => {
        await presenceGate.pending;
        await route.continue().catch(() => {});
      });
      const room = page.locator('[data-message-room]');
      const header = room.locator('[data-chat-header]');
      const avatar = header.locator('[data-chat-identity] > :first-child');
      const heading = header.getByRole('heading', { name: longName });
      const history = room.locator('[data-chat-history]');
      const field = room.getByRole('textbox', { name: 'متن پیام', exact: true });
      const clip = room.getByRole('button', { name: 'افزودن پیوست', exact: true });
      const sheet = page.getByRole('dialog', { name: 'انتخاب پیوست' });
      try {
        await page.goto(direct, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const skeleton = room.locator('[data-chat-loading="identity"]');
        await expect(skeleton).toBeVisible();
        const shimmer = skeleton.locator('[data-chat-loading="avatar"] > span');
        await expect
          .poll(() => shimmer.evaluate((el) => getComputedStyle(el, '::after').animationDuration))
          .toBe('1.15s');
        await page.screenshot({ path: info.outputPath('room-shimmer.png') });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await expect
          .poll(() => shimmer.evaluate((el) => getComputedStyle(el, '::after').animationName))
          .toBe('none');
        await page.screenshot({ path: info.outputPath('room-initial.png') });
        await page.emulateMedia({ reducedMotion: 'no-preference' });

        summaryGate.release();
        await expect(heading).toBeVisible();
        await expect(room.locator('[data-chat-loading="status"]')).toBeVisible();
        await expect(room.locator('[data-chat-loading="history"]')).toBeVisible();
        await expect(room.locator('[data-chat-loading="composer"]')).toBeVisible();
        presenceGate.release();
        await expect(room.locator('[data-chat-loading="status"]')).toHaveCount(0);
        await expect(room.locator('[data-chat-loading="history"]')).toBeVisible();
        historyGate.release();
        await expect(field).toBeEnabled();
        watchRefresh = true;
        await expect(room.locator('[data-chat-loading]')).toHaveCount(0);
        await settleLayout(header);
        await expect(
          header.getByRole('link', { name: 'جستجو در گفتگو', exact: true }),
        ).toHaveAttribute('href', direct + '/media?library=messages');
        const headerRect = (await header.boundingBox())!;
        const avatarRect = (await avatar.boundingBox())!;
        expect(avatarRect.y - headerRect.y).toBe(16);
        expect(avatarRect.width).toBe(44);
        expect(avatarRect.height).toBe(44);
        expect(headerRect.x + headerRect.width - avatarRect.x - avatarRect.width).toBe(60);
        expect(await heading.evaluate((el) => getComputedStyle(el.parentElement!).rowGap)).toBe(
          '1px',
        );
        expect(await heading.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThan(
          avatarRect.x,
        );

        const draft = 'پیش‌نویس تست پیوست\nخط دوم';
        await field.fill(draft);
        // Simulate the visual viewport that a virtual keyboard leaves available.
        await page.evaluate(() => {
          const viewport = window.visualViewport!;
          Object.defineProperty(viewport, 'height', { configurable: true, value: 430 });
          viewport.dispatchEvent(new Event('resize'));
        });
        await expect(page.locator('[data-keyboard-open]')).toBeVisible();
        await expect(field).toBeInViewport();
        await expect
          .poll(async () => room.evaluate((el) => el.getBoundingClientRect().bottom))
          .toBeLessThanOrEqual(430);
        await history.evaluate((el) => {
          el.scrollTop = 90;
        });
        await expect.poll(() => history.evaluate((el) => el.scrollTop)).toBe(90);
        await clip.click();
        await expect(sheet).toBeVisible();
        await expect
          .poll(async () => sheet.evaluate((el) => el.getBoundingClientRect().bottom))
          .toBeLessThanOrEqual(430);
        await expect(sheet.locator('button').first()).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(sheet.locator(':focus')).toHaveCount(1);
        await page.keyboard.press('Escape');
        await expect(sheet).toHaveCount(0);
        await expect(clip).toBeFocused();
        await expect(field).toHaveValue(draft);
        expect(await history.evaluate((el) => el.scrollTop)).toBe(90);

        await page.evaluate(() => {
          const viewport = window.visualViewport!;
          Reflect.deleteProperty(viewport, 'height');
          viewport.dispatchEvent(new Event('resize'));
        });
        await expect(page.locator('[data-keyboard-open]')).toHaveCount(0);
        await page.screenshot({ path: info.outputPath('room-ready.png') });
        await field.fill('');
        await clip.click();
        await expect(sheet).toBeVisible();
        await page.mouse.move(1, 1);
        await expect(sheet.locator('button, a').allTextContents()).resolves.toEqual([
          '',
          'عکس یا ویدیو',
          'فایل از دستگاه',
          'ضبط پیام صوتی',
          'کارت مخاطب',
          'چک‌لیست یا نظرسنجی',
        ]);
        await settleLayout(sheet);
        const metrics = await sheet.evaluate((el) => {
          const room = el.closest('[data-message-room]')!;
          const rect = el.getBoundingClientRect();
          const pane = room.getBoundingClientRect();
          const bar = room.querySelector('[data-chat-composer-area]')!.getBoundingClientRect();
          const clip = room.querySelector('[aria-label="افزودن پیوست"]')!.getBoundingClientRect();
          return {
            width: rect.width,
            height: rect.height,
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
            paneLeft: pane.left,
            paneRight: pane.right,
            paneBottom: pane.bottom,
            gap: bar.top - rect.bottom,
            clipOffset: clip.right - rect.right,
          };
        });
        if (width < 768) {
          expect(metrics.width).toBe(width);
          expect(metrics.left).toBe(0);
          expect(metrics.bottom).toBeCloseTo(metrics.paneBottom, 1);
          expect(metrics.height).toBe(336);
        } else {
          expect(metrics.width).toBe(352);
          expect(metrics.height).toBe(328);
          expect(metrics.left).toBeGreaterThan(metrics.paneLeft);
          expect(metrics.gap).toBeCloseTo(8, 1);
          expect(metrics.clipOffset).toBeCloseTo(0, 1);
        }
        await writeFile(
          info.outputPath('measurements.json'),
          JSON.stringify(
            { viewport: { width, height }, theme, headerRect, avatarRect, panel: metrics },
            null,
            2,
          ),
        );
        await page.screenshot({ path: info.outputPath('room-attachment.png') });
        await sheet.getByRole('button', { name: 'بستن', exact: true }).click();
        await field.fill(draft);
        await refreshStarted.pending;
        await expect(history.locator('[data-message-id]').first()).toBeVisible();
        await expect(room.locator('[data-chat-loading="history"]')).toHaveCount(0);
        await expect(field).toHaveValue(draft);

        // The slow old room must not paint into a newly selected room.
        if (width < 768) await header.getByRole('link', { name: 'بازگشت', exact: true }).click();
        await page
          .locator('[data-chat-list]')
          .getByRole('link')
          .filter({ hasText: 'گفتگوی آزمایشی جزئیات' })
          .click();
        await expect(
          room.getByRole('heading', { name: 'گفتگوی آزمایشی جزئیات', exact: true }),
        ).toBeVisible();
        await expect(room.getByText('عضوی گروه را ترک کرد.', { exact: true })).toBeVisible();
        refreshGate.release();
        await expect(room.getByRole('heading', { name: longName })).toHaveCount(0);
        await expect(room.getByText(/تمرین معادله‌ها را دیدم/)).toHaveCount(0);
        await expect(room.getByRole('textbox', { name: 'متن پیام', exact: true })).toHaveValue('');
        await expect(page).toHaveURL(
          (url) => url.pathname === group || url.searchParams.get('chat') === groupId,
        );
        expect(errors).toEqual([]);
      } finally {
        summaryGate.release();
        presenceGate.release();
        historyGate.release();
        refreshGate.release();
      }
    });
  }
}
