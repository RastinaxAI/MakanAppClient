import { test, expect, login, fixture, ids, settleLayout } from './test';
import { v71Ui, text_51dd685556b8 } from '../../src/content/fa';
import type { Page } from '@playwright/test';

const inbox = '/personal/messages?filter=All&list=1';
const pencil = (page: Page) => page.locator('[data-composer-trigger]:visible');

async function assertPencil(page: Page) {
  const action = pencil(page);
  await expect(action).toHaveCount(1);
  await expect(action).toHaveAccessibleName(v71Ui.newMessage);
  await expect(action).toHaveText('');
  await expect(action).toHaveAttribute('href', /^\/personal\/messages\/new\?kind=direct&from=/);
  await expect(action.locator('a,button')).toHaveCount(0);
  await expect(action.locator(':scope > [data-icon-name="compose-action"]')).toHaveCount(1);
  await expect(action.locator('[data-icon-name]')).toHaveAttribute('aria-hidden', 'true');
  await settleLayout(action);
  const geometry = await action.evaluate((element) => {
    const pane = element.closest<HTMLElement>('[data-chat-list]')!;
    const scroll = pane.querySelector<HTMLElement>('[data-inbox-scroll]')!;
    const box = element.getBoundingClientRect();
    const outer = pane.getBoundingClientRect();
    const glyph = element.querySelector<HTMLElement>('[data-icon-name]')!.getBoundingClientRect();
    const blank = document.elementFromPoint(outer.right - 20, box.y + box.height / 2);
    return {
      box: box.toJSON(),
      pane: outer.toJSON(),
      scroll: scroll.getBoundingClientRect().toJSON(),
      glyph: glyph.toJSON(),
      radius: getComputedStyle(element).borderRadius,
      blankActivatesCompose: !!blank?.closest('[data-composer-trigger]'),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  expect(geometry.box.width).toBe(56);
  expect(geometry.box.height).toBe(56);
  expect(geometry.radius).toBe('999px');
  expect(geometry.glyph.width).toBe(24);
  expect(geometry.glyph.height).toBe(24);
  expect(Math.abs(geometry.box.x - geometry.pane.x - 12)).toBeLessThan(1);
  expect(Math.abs(geometry.pane.bottom - geometry.box.bottom - 16)).toBeLessThan(1);
  expect(geometry.scroll.bottom).toBeLessThanOrEqual(geometry.box.y);
  expect(geometry.blankActivatesCompose).toBe(false);
  expect(geometry.overflow).toBeLessThanOrEqual(1);
  return geometry;
}

for (const theme of ['light', 'dark'])
  for (const width of [320, 360, 390, 430, 768, 834, 1024, 1280, 1440, 1920])
    test(`COMPOSE ${width} ${theme}: one56px pencil, no text or retired hit area, one local search`, async ({
      page,
      context,
      request,
    }, info) => {
      await request.post(fixture + '/__test__/design');
      await login(context, 'Teacher', false);
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1112 });
      await page.goto(inbox);
      const geometry = await assertPencil(page);
      await expect(page.getByRole('textbox', { name: 'جستجوی گفتگو', exact: true })).toHaveCount(1);
      await expect(page.locator('[data-messaging-invitations-entry]:visible')).toHaveCount(1);
      const action = pencil(page);
      await action.focus();
      await expect(action).toBeFocused();
      await info.attach('compose-geometry', {
        body: JSON.stringify(geometry),
        contentType: 'application/json',
      });
      await info.attach(`compose-${width}-${theme}`, {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
    });

for (const theme of ['light', 'dark'])
  for (const width of [834, 1440])
    test(`COMPOSE selected ${width} ${theme}: inbox pencil and44px message send have independent owners`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/design');
      await login(context, 'Teacher', false);
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.setViewportSize({ width, height: 1112 });
      await page.goto(`/personal/messages/${ids.chat}?filter=All`);
      const draft = page.getByRole('textbox', { name: 'متن پیام', exact: true });
      await draft.fill('پیش‌نویس چندخطی\nMixed text 2026');
      await assertPencil(page);
      const send = page
        .locator('[data-message-room]')
        .getByRole('button', { name: text_51dd685556b8, exact: true });
      await settleLayout(send);
      const box = (await send.boundingBox())!;
      expect(box.width).toBe(44);
      expect(box.height).toBe(44);
      await pencil(page).click();
      await expect(
        page.getByRole('heading', { name: v71Ui.newMessage, exact: true }),
      ).toBeVisible();
      await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
      await expect(draft).toHaveValue('پیش‌نویس چندخطی\nMixed text 2026');
      await assertPencil(page);
      await page.setViewportSize({ width: 390, height: 600 });
      await expect(pencil(page)).toHaveCount(0);
      await expect(draft).toHaveValue('پیش‌نویس چندخطی\nMixed text 2026');
    });

for (const theme of ['light', 'dark'])
  for (const width of [390, 834, 1440])
    test(`COMPOSE empty ${width} ${theme}: empty folder keeps its single accessible pencil`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/design');
      await request.post(fixture + '/__test__/inbox-pages', {
        data: { personal: 0, organization: 0 },
      });
      await login(context, 'Teacher', false);
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.setViewportSize({ width, height: 844 });
      await page.goto(inbox);
      await expect(page.locator('[data-inbox-empty]')).toBeVisible();
      await assertPencil(page);
      await pencil(page).press('Enter');
      await expect(
        page.getByRole('heading', { name: v71Ui.newMessage, exact: true }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: /گروه جدید/ })).toBeVisible();
      await expect(page.getByRole('link', { name: /کانال جدید/ })).toBeVisible();
      await expect(page.getByRole('link', { name: /مخاطب جدید/ })).toBeVisible();
    });

for (const theme of ['light', 'dark'])
  test(`COMPOSE long list ${theme}: last row, focused pencil and saved filter remain reachable in a short200% view`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await request.post(fixture + '/__test__/inbox-pages', {
      data: { personal: 24, organization: 0 },
    });
    await login(context, 'Teacher', false);
    await context.addInitScript((value) => {
      localStorage.setItem('makan-theme', value);
      localStorage.setItem('makan-reading', 'large');
    }, theme);
    await page.setViewportSize({ width: 320, height: 460 });
    await page.goto('/personal/messages?filter=Direct&list=1');
    await expect(page.locator('html')).toHaveAttribute('data-reading', 'large');
    await assertPencil(page);
    const rows = page.locator('[data-inbox-scroll] [data-inbox-row]');
    await expect(rows.first()).toBeVisible();
    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows.last()).toBeInViewport();
    // Row identity/content can grow asynchronously. Verify the reachable end
    // of the actual scroll owner, not the browser's earlier centered position.
    const end = await page.locator('[data-inbox-scroll]').evaluate((scroll) => {
      scroll.scrollTop = scroll.scrollHeight;
      const last = [...scroll.querySelectorAll('[data-inbox-row]')].at(-1)!;
      return {
        rowBottom: last.getBoundingClientRect().bottom,
        scrollBottom: scroll.getBoundingClientRect().bottom,
      };
    });
    expect(end.rowBottom).toBeLessThanOrEqual(end.scrollBottom + 1);
    await pencil(page).focus();
    await pencil(page).press('Enter');
    await expect(page.getByRole('heading', { name: v71Ui.newMessage, exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
    expect(new URL(page.url()).searchParams.get('filter')).toBe('Direct');
    await assertPencil(page);
  });

for (const role of ['Student', 'Teacher', 'Parent', 'Manager'] as const)
  test(`COMPOSE ${role}: existing authorized recipient flow retains all three actions without creating messages`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await login(context, role, false);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/messages?filter=Direct&list=1&q=مریم');
    await assertPencil(page);
    const before = page.url();
    await pencil(page).click();
    for (const name of [/گروه جدید/, /کانال جدید/, /مخاطب جدید/])
      await expect(page.getByRole('link', { name })).toBeVisible();
    await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
    await expect(page).toHaveURL(before);
    await expect(page.getByRole('textbox', { name: 'جستجوی گفتگو', exact: true })).toHaveValue(
      'مریم',
    );
    const model = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      model.requests.filter(
        (row: { method: string; path: string }) =>
          row.method === 'POST' &&
          /\/conversations\/(direct|groups|channels)$|\/messages$/.test(row.path),
      ),
    ).toHaveLength(0);
  });

for (const theme of ['light', 'dark'])
  test(`COMPOSE ${theme}: shared hover, press, focus and reduced motion preserve geometry and keyboard action`, async ({
    page,
    context,
  }) => {
    await login(context, 'Teacher', false);
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 834, height: 600 });
    await page.goto(inbox);
    await assertPencil(page);
    await pencil(page).hover();
    await page.mouse.down();
    await assertPencil(page);
    await page.mouse.move(1, 1);
    await page.mouse.up();
    await pencil(page).focus();
    // A prior mouse interaction intentionally suppresses :focus-visible.
    // Use real keyboard navigation to verify the keyboard focus indicator.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(pencil(page)).toBeFocused();
    await expect(pencil(page)).toHaveCSS('outline-style', 'solid');
    const durations = await pencil(page).evaluate((element) =>
      [element, element.querySelector('[data-icon-name]')!].map(
        (node) => getComputedStyle(node).animationDuration,
      ),
    );
    expect(durations.every((value) => value === '0s' || value === '1e-05s')).toBe(true);
    await assertPencil(page);
  });
