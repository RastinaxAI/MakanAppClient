import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { test, expect, login, fixture, ids, settleLayout } from './test';
import type { Page } from '@playwright/test';

// QZj8BRcu2q5Z5RodsZPyXg: four native types first; preserved unread/official follow.
const labels = ['همه', 'شخصی', 'گروه', 'کانال', 'نخوانده', 'رسمی'];
const rail = (page: Page) => page.locator('[data-conversation-folders]:visible');
const preset = (page: Page, name: string) => rail(page).getByRole('button', { name, exact: true });

for (const width of [390, 834, 1440])
  for (const theme of ['light', 'dark'])
    test(`messenger headers never flash the shell or a second room header while loading: ${width} ${theme}`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/design');
      await login(context, 'Student', false);
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((theme) => {
        localStorage.setItem('makan-theme', theme);
        const frames: { shell: number; scene: number; inboxY: number | null }[] = [];
        Object.assign(window, { messengerHeaderFrames: frames });
        const visible = (element: Element | null) =>
          element &&
          element.getBoundingClientRect().height > 0 &&
          getComputedStyle(element).visibility !== 'hidden';
        function sample() {
          const inbox = document.querySelector('[data-inbox-header]');
          frames.push({
            shell: visible(
              document.querySelector('[data-reference-shell] > div:last-child > header'),
            )
              ? 1
              : 0,
            scene: visible(document.querySelector('.layout-messenger .rx-head')) ? 1 : 0,
            inboxY: visible(inbox) ? inbox!.getBoundingClientRect().y : null,
          });
          requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }, theme);
      await page.route('**/api/client/backend/api/v1/conversations/*/summary', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        await route.continue().catch(() => {});
      });
      const paths = [
        '/personal/messages',
        '/personal/messages/new',
        '/personal/messages/invitations',
        '/personal/messages/folders',
        `/personal/messages/${ids.chat}`,
        `/personal/messages/${ids.chat}/info`,
        `/personal/messages/${ids.chat}/media`,
      ];
      for (const path of paths) {
        await page.goto(path);
        if (path.endsWith(ids.chat)) await expect(page.locator('[data-chat-header]')).toBeVisible();
        else await expect(page.getByRole('banner').filter({ visible: true }).first()).toBeVisible();
        const frames = await page.evaluate(
          () =>
            (
              window as unknown as {
                messengerHeaderFrames: { shell: number; scene: number; inboxY: number | null }[];
              }
            ).messengerHeaderFrames,
        );
        expect(frames.length, path).toBeGreaterThan(0);
        expect(
          frames.some((frame) => frame.shell || frame.scene),
          path,
        ).toBe(false);
        if (path.endsWith(ids.chat) && width >= 768) {
          const top = frames.flatMap((frame) => (frame.inboxY === null ? [] : [frame.inboxY]));
          expect(top.length).toBeGreaterThan(0);
          expect(
            Math.max(...top) - Math.min(...top),
            'inbox must not jump by a header height',
          ).toBeLessThanOrEqual(1);
        }
      }
    });

test('conversation loading failures retain back/retry without revealing the hidden shell header', async ({
  page,
  context,
}) => {
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/client/backend/api/v1/conversations/*/summary', (route) =>
    route.fulfill({ status: 503, json: { code: 'SERVICE_UNAVAILABLE' } }),
  );
  await page.goto(`/personal/messages/${ids.chat}/info`);
  await expect(page.getByRole('button', { name: 'دریافت دوباره', exact: true })).toBeVisible();
  const back = page.getByRole('link', { name: 'بازگشت', exact: true }).filter({ visible: true });
  await expect(back).toBeVisible();
  await expect(page.locator('[data-reference-shell] > div:last-child > header')).toBeHidden();
  await back.click();
  await expect(page).toHaveURL(new RegExp(`/personal/messages/${ids.chat}$`));
});

test('one RTL rail is shared by list and room in both themes, without the old reserved space', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const theme of ['light', 'dark']) {
    await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    for (const [device, width, height] of [
      ['mobile', 390, 844],
      ['tablet', 834, 1112],
      ['desktop', 1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      for (const mode of ['list', 'chat']) {
        await page.goto(
          mode === 'list'
            ? '/personal/messages?list=1'
            : `/personal/messages/${ids.chat}?filter=All`,
        );
        if (mode === 'chat' && width < 768) {
          await expect(rail(page)).toHaveCount(0);
          continue;
        }
        await expect(rail(page)).toHaveCount(1);
        await expect(rail(page).getByRole('button')).toHaveText(labels);
        await expect(preset(page, 'همه')).toHaveAttribute('aria-pressed', 'true');
        await settleLayout(rail(page));
        const geometry = await rail(page).evaluate((el) => ({
          direction: getComputedStyle(el).direction,
          scrollbar: getComputedStyle(el).scrollbarWidth,
          overflow: getComputedStyle(el).overflowX,
          gap: getComputedStyle(el).gap,
          top: el.parentElement!.getBoundingClientRect().height,
          width: el.getBoundingClientRect().width,
          buttons: [...el.querySelectorAll('button')].map((b) => {
            const r = b.getBoundingClientRect();
            const text = document.createRange();
            text.selectNodeContents(b);
            return {
              x: r.x,
              y: r.y,
              width: r.width,
              height: r.height,
              weight: getComputedStyle(b).fontWeight,
              labelWidth: text.getBoundingClientRect().width,
              underlineHeight: parseFloat(getComputedStyle(b, '::before').height),
              underlineColor: getComputedStyle(b, '::before').backgroundColor,
            };
          }),
        }));
        expect(geometry.scrollbar).toBe('none');
        expect(geometry.overflow).toBe('auto');
        expect(geometry.gap).toBe('0px');
        // Current native frame has one 44px underlined rail. Search opens from the header.
        expect(geometry.top).toBeCloseTo(44, 0);
        expect(new Set(geometry.buttons.map((b) => b.y)).size).toBe(1);
        // Four primary types each occupy a quarter of the rail; retained filters scroll.
        expect(geometry.direction).toBe('rtl');
        expect(geometry.buttons[0].x).toBeGreaterThan(geometry.buttons[1].x);
        expect(geometry.buttons[0].weight).toBe('600');
        expect(geometry.buttons[1].weight).toBe('400');
        expect(geometry.buttons[0].underlineColor).not.toBe('rgba(0, 0, 0, 0)');
        expect(geometry.buttons[1].underlineColor).toBe('rgba(0, 0, 0, 0)');
        for (const b of geometry.buttons) {
          expect(b.height).toBeCloseTo(44, 0);
          expect(b.underlineHeight).toBeCloseTo(3, 0);
          expect(b.width).toBeCloseTo(Math.max(geometry.width / 4, b.labelWidth + 24), 0);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        const out = 'test-results/makan-v10/inbox-after';
        await mkdir(out, { recursive: true });
        await page.evaluate(() => document.fonts.ready);
        await page.mouse.move(1, 1);
        await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
        const name = `${device}-${theme}-${mode}`;
        await page.screenshot({
          path: `${out}/${name}.png`,
          animations: 'disabled',
          style: '.fixture-indicator{visibility:hidden!important}',
        });
        const bounds = await rail(page).boundingBox();
        await writeFile(
          `${out}/${name}.json`,
          JSON.stringify(
            {
              viewport: { width, height },
              theme,
              mode,
              build: (await readFile('.next/BUILD_ID', 'utf8')).trim(),
              synthetic: true,
              geometry,
              bounds,
              errors,
            },
            null,
            2,
          ),
        );
      }
    }
  }
  expect(errors).toEqual([]);
});

test('combined origin/type and search retain the current URL and traverse the server cursor', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/inbox-pages', {
    data: { personal: 31, organization: 31, officialLast: true },
  });
  await login(context, 'Teacher');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(
    '/personal/messages?filter=Group&view=official&list=1&from=%2Fpersonal%2Fmessages%2Ffolders',
  );
  await expect(preset(page, 'گروه')).toHaveAttribute('aria-pressed', 'true');
  await expect(preset(page, 'رسمی')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('گفتگوی رسمی 31', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'گفتگوهای بیشتر', exact: true }).click();
  await expect(page.getByText('گفتگوی رسمی 31', { exact: true })).toBeVisible();
  const search = page.getByRole('textbox', { name: 'جستجوی گفتگو', exact: true });
  if (!(await search.isVisible()))
    await page.getByRole('button', { name: 'جستجوی گفتگو', exact: true }).click();
  await search.fill('گفتگوی رسمی');
  await search.press('Enter');
  await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'گفتگوی رسمی');
  const url = new URL(page.url());
  expect(url.searchParams.get('filter')).toBe('Group');
  expect(url.searchParams.get('view')).toBe('official');
  expect(url.searchParams.get('list')).toBe('1');
  expect(url.searchParams.get('from')).toBe('/personal/messages/folders');
  expect(url.searchParams.get('q')).toBe('گفتگوی رسمی');
  await preset(page, 'رسمی').click();
  await expect(page).toHaveURL((url) => !url.searchParams.has('view'));
  expect(new URL(page.url()).searchParams.get('view')).toBeNull();
  expect(new URL(page.url()).searchParams.get('filter')).toBe('Group');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/api/v1/conversations/account', delay: 1200 },
  });
  await preset(page, 'نخوانده').click();
  await preset(page, 'شخصی').click();
  await expect(preset(page, 'شخصی')).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(1400);
  expect(new URL(page.url()).searchParams.get('filter')).toBe('Direct');
  await expect(preset(page, 'نخوانده')).toHaveAttribute('aria-pressed', 'false');
  const state = await (await request.get(fixture + '/__test__/state')).json();
  const calls = state.requests.filter(
    (r: { path: string }) => r.path === '/api/v1/conversations/account',
  );
  expect(
    calls.some(
      (r: { query: { Cursor?: string; Filter: string } }) =>
        r.query.Cursor && r.query.Filter === 'Group',
    ),
  ).toBe(true);
  expect(
    calls.some(
      (r: { query: { Search?: string; Filter: string } }) =>
        r.query.Search === 'گفتگوی رسمی' && r.query.Filter === 'Group',
    ),
  ).toBe(true);
  expect(
    calls.every(
      (r: { query: { Filter: string; view?: string } }) =>
        r.query.Filter !== 'Official' && !r.query.view,
    ),
  ).toBe(true);
});

test('a filtered-out inline conversation retains its history, reply and draft', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/personal/messages/' + ids.chat);
  await expect(page.getByRole('textbox', { name: 'متن پیام', exact: true })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'ناوبری حساب شخصی', exact: true })
    .getByRole('link', { name: 'پیام‌ها', exact: true })
    .click();
  await expect(page).toHaveURL(/\/personal\/messages$/);
  const input = page.getByRole('textbox', { name: 'متن پیام', exact: true });
  await expect(input).toBeVisible();
  await input.fill('پیش‌نویس ثابت هنگام تغییر معیارها');
  await page
    .locator('[data-message-direction="incoming"]')
    .first()
    .getByRole('button', { name: /گزینه‌های پیام/ })
    .click();
  await page
    .locator('[data-design-scenario="MSG-07"]')
    .getByRole('button', { name: 'پاسخ به پیام', exact: true })
    .click();
  await expect(page.getByRole('button', { name: 'لغو پاسخ', exact: true })).toBeVisible();
  const history = page.locator('[aria-label="پیام‌های گفتگو"]');
  const text = await history.textContent();
  await preset(page, 'نخوانده').click();
  await expect(input).toHaveValue('پیش‌نویس ثابت هنگام تغییر معیارها');
  await expect(history).toHaveText(text!);
  await expect(page.getByRole('button', { name: 'لغو پاسخ', exact: true })).toBeVisible();
  await preset(page, 'گروه').click();
  await expect(input).toHaveValue('پیش‌نویس ثابت هنگام تغییر معیارها');
  await preset(page, 'همه').click();
  await expect(input).toHaveValue('پیش‌نویس ثابت هنگام تغییر معیارها');
  const before = await history.evaluate((el) => el.scrollTop);
  await rail(page).getByRole('button', { name: 'کانال', exact: true }).focus();
  expect(await history.evaluate((el) => el.scrollTop)).toBe(before);
});

test('custom folders keep their stable identifiers and narrow rails support drag, keyboard and large text', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/rich-messaging', { data: {} });
  await login(context, 'Student', false);
  await page.addInitScript(() => {
    localStorage.setItem('makan-reading', 'large');
    localStorage.setItem('makan-motion', 'reduce');
  });
  await page.goto('/personal/messages?filter=All&list=1');
  const folder = rail(page).locator('[data-folder-id="00000000-0000-4000-8000-000000001900"]');
  await expect(folder).toHaveText('آموزشگاه');
  for (const width of [320, 360, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 620 });
    await folder.focus();
    await expect(folder).toBeInViewport();
    await preset(page, 'همه').focus();
    await expect(preset(page, 'همه')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(
      await rail(page).evaluate((el) =>
        [...el.children].every((c) => c.scrollWidth <= c.clientWidth + 1),
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 620 });
  const box = (await rail(page).boundingBox())!;
  const rtlTrack = await rail(page).evaluate((el) => getComputedStyle(el).direction === 'rtl');
  await page.mouse.move(box.x + (rtlTrack ? 40 : 250), box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + (rtlTrack ? 250 : 40), box.y + 20, { steps: 12 });
  await page.mouse.up();
  await expect(page).toHaveURL(/filter=All&list=1/);
  await expect
    .poll(() => rail(page).evaluate((el) => Math.abs(el.scrollLeft)))
    .toBeGreaterThan(100);
  await folder.click();
  await expect(page).toHaveURL(
    /\/personal\/messages\/folders\?.*folder=00000000-0000-4000-8000-000000001900/,
  );
  await expect(
    page.locator('[data-active-folder]').getByRole('heading', { name: 'آموزشگاه', exact: true }),
  ).toBeVisible();
});
