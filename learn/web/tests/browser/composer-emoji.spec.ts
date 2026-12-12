import type { Request } from '@playwright/test';
import { expect, fixture, ids, login, settleLayout, test } from './test';

const composers = [
  {
    feature: 'assistant',
    path: '/personal/assistant',
    input: 'سؤال از دستیار',
    attach: 'attach',
  },
  { feature: 'messenger', path: '/personal/messages/' + ids.chat, input: 'متن پیام' },
] as const;
const initial = 'آغاز متن پایان';
const caret = 'آغاز '.length;

for (const [width, height] of [
  [390, 844],
  [820, 1024],
  [1440, 960],
]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`composer emoji in both routes at ${width} ${theme}`, async ({
      context,
      page,
      request,
    }, info) => {
      await request.post(fixture + '/__test__/ai-integration', {
        data: { usageMode: 'Unmetered' },
      });
      await login(context, 'Student', false);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);

      for (const config of composers) {
        const emojiRequests: string[] = [];
        const trackEmojiRequest = (incoming: Request) => {
          const path = new URL(incoming.url()).pathname;
          if (path === '/emoji/catalog.json' || path === '/emoji/Noto-COLRv1.woff2')
            emojiRequests.push(path);
        };
        page.on('request', trackEmojiRequest);
        await page.goto(config.path);
        const editor = page.getByRole('textbox', { name: config.input, exact: true });
        const composer = page.locator('form[data-ui=composer]').filter({ has: editor });
        const picker = composer.getByRole('button', { name: 'انتخاب ایموجی', exact: true });
        const panel = page.locator('[data-composer-emoji-panel]');
        const sendIcon = composer.locator('[data-composer-send]');
        const attach =
          'attach' in config
            ? composer.locator('[data-assistant-control="attach"]')
            : composer.getByRole('button', { name: 'افزودن پیوست', exact: true });
        await expect(editor).toBeEditable();
        await settleLayout(composer);
        const input = (await editor.boundingBox())!;
        const send = (await sendIcon.boundingBox())!;
        expect(send.x + send.width).toBeLessThan(input.x);
        expect((await attach.boundingBox())!.x).toBeGreaterThan(input.x + input.width - 1);
        const sendButton = (await composer
          .locator('button:has([data-composer-send])')
          .boundingBox())!;
        expect(sendButton.x - (await composer.boundingBox())!.x).toBeLessThan(16);
        await expect(editor).toHaveCSS('text-align', 'right');
        const [horizontal, vertical] = await sendIcon.evaluate((svg) => {
          const transform = new DOMMatrix(getComputedStyle(svg).transform);
          return [transform.a, transform.d];
        });
        expect(horizontal).toBeLessThan(0);
        expect(vertical).toBeGreaterThan(0);

        expect(emojiRequests).toEqual([]);
        await picker.click();
        const categories = panel.getByRole('group', { name: 'دسته‌های ایموجی' });
        await expect(categories.getByRole('button')).toHaveCount(10);
        await expect(panel).toBeInViewport();
        await page.evaluate(() => document.fonts.ready);
        const box = (await panel.boundingBox())!;
        const isRoom = config.feature === 'messenger';
        const search = panel.getByRole('textbox', { name: 'جست‌وجوی ایموجی' });
        if (isRoom) {
          const room = (await page.locator('[data-message-room]').boundingBox())!;
          const dock = (await page.locator('[data-chat-composer-area]').boundingBox())!;
          expect(box.x).toBeCloseTo(room.x, 0);
          expect(box.width).toBeCloseTo(room.width, 0);
          expect(Math.abs(box.y + box.height - dock.y)).toBeLessThanOrEqual(1);
          expect(box.height).toBe(width === 390 ? 448 : width === 820 ? 456 : 480);
          await expect(search).toBeVisible();
          const appearance = categories.getByRole('button', { name: 'رنگ و مو' });
          await expect(appearance.locator('[aria-hidden="true"]')).toHaveText('🧑🏽‍🦱');
          const glyph = (await appearance.locator('[aria-hidden="true"]').boundingBox())!;
          const label = (await appearance.getByText('رنگ و مو', { exact: true }).boundingBox())!;
          expect(glyph.x).toBeGreaterThan(label.x);
          await expect(panel.locator('[data-emoji-group]')).toHaveCount(10);
        } else {
          expect(box.width).toBe(292);
          expect(box.height).toBe(368);
        }
        const faces = panel.getByRole('heading', { name: 'شکلک‌ها و احساسات' });
        await expect(faces.locator('[aria-hidden="true"]')).toHaveText('😀');
        await page.screenshot({
          path: info.outputPath(config.feature + '.png'),
          style: '.fixture-indicator { visibility:hidden }',
        });
        await page.keyboard.press('Escape');
        await expect(picker).toBeFocused();
        await editor.fill(initial);
        await editor.evaluate(
          (node, at) => (node as HTMLTextAreaElement).setSelectionRange(at, at),
          caret,
        );
        await picker.click();
        if (!isRoom)
          await panel.getByRole('button', { name: 'جست‌وجوی ایموجی', exact: true }).click();
        const flag = panel.getByRole('button', { name: 'پرچم: ایران / flag: Iran', exact: true });
        await search.fill('flag iran');
        await expect(flag).toBeVisible();
        await search.fill('پرچم ايران');
        await search.press('Enter');
        await expect(editor).toHaveValue(initial);
        await expect(flag.locator('span')).toHaveCSS('font-size', isRoom ? '36px' : '32px');
        const tile = (await flag.boundingBox())!;
        expect(tile.width).toBeGreaterThanOrEqual(48);
        expect(tile.height).toBeGreaterThanOrEqual(48);
        await flag.dblclick();
        await expect(panel).toBeVisible();
        await expect(flag).toBeFocused();
        await expect(search).toHaveValue('پرچم ايران');
        await expect(editor).toHaveValue('آغاز 🇮🇷🇮🇷متن پایان');
        await expect
          .poll(() =>
            editor.evaluate((node) => {
              const field = node as HTMLTextAreaElement;
              return [field.selectionStart, field.selectionEnd];
            }),
          )
          .toEqual([caret + '🇮🇷🇮🇷'.length, caret + '🇮🇷🇮🇷'.length]);
        const astronaut = panel.getByRole('button', {
          name: 'فضانورد: پوست طلایی / astronaut: medium skin tone',
          exact: true,
        });
        await search.fill('فضانورد پوست طلایی');
        await expect(astronaut).toBeVisible();
        await search.fill('ASTRONAUT medium skin tone');
        await astronaut.focus();
        await page.keyboard.press('Enter');
        await expect(editor).toHaveValue('آغاز 🇮🇷🇮🇷🧑🏽‍🚀متن پایان');
        await expect(panel).toBeVisible();
        await editor.click();
        await expect(panel).toHaveCount(0);
        await page.reload();
        await expect(editor).toHaveValue('آغاز 🇮🇷🇮🇷🧑🏽‍🚀متن پایان');
        page.off('request', trackEmojiRequest);
      }
    });
  }
}

test('the full catalog remains reachable through the flags category in a narrow composer', async ({
  context,
  page,
  request,
}) => {
  await login(context, 'Student', false);
  const asset = await request.get('/emoji/catalog.json');
  expect(asset.ok()).toBe(true);
  const { groups, items } = (await asset.json()) as {
    groups: string[];
    items: [string, number, string, string, string][];
  };
  expect(items).toHaveLength(3972);
  expect(new Set(items.map(([glyph]) => glyph)).size).toBe(items.length);
  expect(items.every(([, group, fa, en]) => groups[group] && fa && en)).toBe(true);
  await page.setViewportSize({ width: 320, height: 600 });
  await page.goto('/personal/messages/' + ids.chat);
  await page.getByRole('button', { name: 'انتخاب ایموجی', exact: true }).click();
  const panel = page.locator('[data-composer-emoji-panel]');
  await expect(panel.getByRole('heading', { name: groups[0], exact: true })).toBeInViewport();
  const renderedTiles = panel.locator('[data-emoji-group] button[title]');
  expect(await renderedTiles.count()).toBeGreaterThan(0);
  expect(await renderedTiles.count()).toBeLessThan(400);

  const nextChunk = panel
    .locator('[data-emoji-chunk]')
    .filter({
      has: page.locator('[data-emoji-continuation]'),
    })
    .first();
  await nextChunk
    .locator('[data-emoji-continuation]')
    .evaluate((node) => (node as HTMLButtonElement).focus({ preventScroll: true }));
  await expect(renderedTiles.and(page.locator(':focus'))).toHaveCount(1);

  await panel.getByRole('button', { name: 'پرچم‌ها', exact: true }).click();
  const flagGroup = panel.locator('[data-emoji-group="9"]');
  await expect(flagGroup.getByRole('heading', { name: 'پرچم‌ها', exact: true })).toBeInViewport();
  const [glyph, , fa, en] = items.filter(([, group]) => group === 9).at(-1)!;
  const lastFlag = flagGroup.getByRole('button', { name: fa + ' / ' + en, exact: true });
  await flagGroup.locator('[data-emoji-chunk]').last().scrollIntoViewIfNeeded();
  await lastFlag.scrollIntoViewIfNeeded();
  await expect(lastFlag).toBeInViewport({ ratio: 1 });
  const flagPosition = (await lastFlag.boundingBox())!.y;
  await lastFlag.dblclick();
  await expect(lastFlag).toBeInViewport();
  expect((await lastFlag.boundingBox())!.y).toBeCloseTo(flagPosition);
  await expect(page.getByRole('textbox', { name: 'متن پیام', exact: true })).toHaveValue(
    glyph.repeat(2),
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
