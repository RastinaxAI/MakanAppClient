import { test, expect, login, fixture, ids, settleLayout } from './test';
import fa from '../../src/content/locales/fa.json';

test('school home keeps the day agenda usable when the official board denies access', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await request.post(fixture + '/__test__/fault', {
    data: { method: 'GET', path: '/organization/official-spaces', status: 403, repeat: true },
  });
  await login(context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/education');
  const agenda = page.locator('[data-school-agenda]');
  const board = agenda.locator('[data-school-board]');
  await expect(board.getByText(fa.client.boardNoAccess)).toBeVisible();
  await expect(board.getByRole('link')).toHaveCount(0);
  await expect(agenda.getByRole('heading', { name: fa.client.today, exact: true })).toBeVisible();
  await agenda.getByRole('link', { name: fa.client.weekSchedule }).click();
  await expect(page).toHaveURL(/\/personal\/education\/schedule/);
});

test('a missing official channel shows a school notice and retries its read in place', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await request.post(fixture + '/__test__/fault', {
    data: {
      method: 'GET',
      path: '/organization/official-spaces',
      status: 404,
      code: 'CONVERSATION_NOT_FOUND',
      repeat: true,
    },
  });
  await login(context);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/personal/education');
  const agenda = page.locator('[data-school-agenda]');
  const board = agenda.locator('[data-school-board]');
  await expect(board.getByText(fa.client.boardUnavailable)).toBeVisible();
  await expect(board.getByRole('link')).toHaveCount(0);
  const retry = page.waitForRequest(
    (r) =>
      r.method() === 'GET' && new URL(r.url()).pathname.endsWith('/organization/official-spaces'),
  );
  await board.getByRole('button', { name: fa.common.retry, exact: true }).click();
  await retry;
  await expect(
    agenda.getByRole('link', { name: fa.client.weekSchedule, exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/personal\/education$/);
});

test('the profile panel filters live settings links and the assistant exposes its source chooser without losing the draft', async ({
  page,
  context,
}) => {
  await login(context);
  await page.setViewportSize({ width: 820, height: 1024 });
  await page.goto('/personal/profile');
  const panel = page.locator('[data-client-context-panel="account"]');
  await panel.getByRole('button', { name: fa.client.searchSettings }).click();
  await panel.getByRole('searchbox').fill(fa.client.devicesSessions);
  const destination = panel.getByRole('navigation').getByRole('link');
  await expect(destination).toHaveCount(1);
  await destination.click();
  await expect(page).toHaveURL(/\/personal\/settings\/devices/);
  await page.goto('/personal/assistant');
  const draft = page.locator('form[data-ui="composer"] textarea');
  await draft.fill('پیش‌نویس من');
  const sources = page.getByRole('button', { name: fa.client.selectSources, exact: true });
  await expect(sources).toHaveAttribute('aria-expanded', 'false');
  await sources.click();
  await expect(page.locator('[data-assistant-source-list]:visible')).toHaveCount(1);
  await sources.click();
  await expect(sources).toHaveAttribute('aria-expanded', 'false');
  const status = page.getByRole('button', { name: fa.client.serviceStatus, exact: true });
  await status.click();
  await expect(page.getByRole('dialog', { name: fa.client.serviceStatus })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(draft).toHaveValue('پیش‌نویس من');
});

// QZj8BRcu2q5Z5RodsZPyXg, native roots on 2:14; 390/820/1440 CSS pixels.
// All writes and AI responses here belong to the isolated loopback fixture.
for (const theme of ['light', 'dark']) {
  test(`native independent-class request ${theme}: geometry, growing fields and draft survive all three steps`, async ({
    page,
    context,
    request,
  }) => {
    await context.addInitScript((value) => {
      localStorage.setItem('makan-theme', value);
      localStorage.setItem('makan-motion', 'reduce');
    }, theme);
    await request.post(fixture + '/__test__/personal-class', { data: {} });
    await login(context, 'Personal', false);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/extracurricular/requests/new?step=details');
    const name = page.locator('input[name="title"]');
    const subject = page.locator('textarea[name="subject"]');
    const description = page.locator('textarea[name="description"]');
    await name.fill('عکاسی با موبایل');
    await subject.fill('نور و ترکیب‌بندی');
    await description.fill('جلسهٔ هفتگی تمرین عکاسی');
    await description.blur();
    for (const [width, height] of [
      [390, 844],
      [820, 1024],
      [1440, 960],
    ]) {
      await page.setViewportSize({ width, height });
      await settleLayout(name);
      await page.locator('.rx-content').evaluate((el) => {
        el.scrollTop = 0;
      });
      const bounds = await name.boundingBox();
      expect(Math.abs(bounds!.width - (width === 390 ? 358 : 456))).toBeLessThan(2);
      expect(Math.abs(bounds!.height - 48)).toBeLessThan(2);
      expect(Math.abs(bounds!.y - 238)).toBeLessThan(4);
      const progress = await page.locator('ol').boundingBox();
      expect(Math.abs(progress!.height - 4)).toBeLessThan(1);
      const next = page.getByRole('button', { name: fa.client.classManagerNext, exact: true });
      const button = await next.boundingBox();
      const dock = page.locator('[data-navigation-presentation="dock"]');
      if (width === 390) {
        // EXC-05, node 6:12687: the 44px action ends 20px above the 70px dock.
        await expect(dock).toBeInViewport();
        const nav = (await dock.boundingBox())!;
        expect(Math.abs(nav.y - (height - 70))).toBeLessThan(2);
        expect(Math.abs(nav.y - (button!.y + button!.height) - 20)).toBeLessThan(4);
      } else {
        await expect(dock).toBeHidden();
        expect(Math.abs(button!.y + button!.height - (height - 22))).toBeLessThan(2);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(
        false,
      );
    }
    await page.setViewportSize({ width: 320, height: 500 });
    await subject.fill('متن فارسی و English\n'.repeat(18));
    await expect.poll(async () => (await subject.boundingBox())!.height).toBeGreaterThan(48);
    expect((await subject.boundingBox())!.height).toBeLessThanOrEqual(240);
    await subject.press('Enter');
    await expect(page).toHaveURL(/step=details$/);
    await expect(
      page.getByRole('button', { name: fa.client.classManagerNext, exact: true }),
    ).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(
      false,
    );
    await page.reload();
    await expect(name).toHaveValue('عکاسی با موبایل');
    await expect(subject).toHaveValue('متن فارسی و English\n'.repeat(18) + '\n');
    await page.getByRole('button', { name: fa.client.classManagerNext, exact: true }).click();
    await expect(page).toHaveURL(/step=management$/);
    await expect(page.getByRole('radio').first()).toBeChecked();
    await page.getByRole('button', { name: fa.client.classReviewNext, exact: true }).click();
    await expect(page).toHaveURL(/step=review$/);
    await expect(page.getByRole('checkbox')).not.toBeChecked();
    const calls = (await (await request.get(fixture + '/__test__/state')).json()).requests;
    expect(
      calls.filter(
        (r: { method: string; path: string }) =>
          r.method === 'POST' && r.path === '/api/v1/personal-class-requests',
      ),
    ).toHaveLength(0);
  });
  for (const [width, height] of [
    [320, 700],
    [390, 844],
    [820, 1024],
    [1440, 960],
  ]) {
    test(`client native shell ${theme} ${width}: one header, stable navigation and reachable content`, async ({
      page,
      context,
      request,
    }) => {
      await context.addInitScript((value) => {
        localStorage.setItem('makan-theme', value);
        localStorage.setItem('makan-motion', 'reduce');
      }, theme);
      await request.post(fixture + '/__test__/design');
      await request.post(fixture + '/__test__/personal-class', { data: {} });
      await request.post(fixture + '/__test__/ai-integration', { data: {} });
      await login(context);
      await page.setViewportSize({ width, height });
      const exceptions: string[] = [];
      page.on('pageerror', (error) => exceptions.push(error.message));
      for (const path of [
        'education',
        'extracurricular',
        'assistant',
        'messages?list=1',
        'profile',
      ]) {
        await page.goto('/personal/' + path);
        await page
          .locator('.bootstrap:visible,.skeleton-wrap:visible')
          .first()
          .waitFor({ state: 'hidden' });
        const header = path.startsWith('messages')
          ? page.getByLabel('فهرست گفتگوها', { exact: true }).getByRole('banner')
          : page.getByRole('banner').first();
        await expect(header).toBeVisible();
        await settleLayout(header);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
        ).toBe(false);
        const bounds = await header.boundingBox();
        expect(bounds!.height).toBeGreaterThanOrEqual(60);
        // Native title remains centered when opposing actions have different widths.
        const heading = header.locator('h1,h2');
        await expect(heading).toBeVisible();
        const title = await heading.boundingBox();
        expect(
          Math.abs(title!.x + title!.width / 2 - (bounds!.x + bounds!.width / 2)),
        ).toBeLessThan(4);
        const dock = page.locator('[data-navigation-presentation="dock"]');
        const rail = page.locator('#personal-main-navigation');
        if (width < 768) {
          await expect(dock).toBeVisible();
          const box = await dock.boundingBox();
          expect(Math.abs(box!.height - 70)).toBeLessThan(2);
          expect(Math.abs(box!.y + box!.height - height)).toBeLessThan(2);
          await expect(dock.getByRole('link')).toHaveCount(5);
          await expect(rail).toBeHidden();
        } else {
          await expect(dock).toBeHidden();
          await expect(rail).toBeVisible();
          expect(
            Math.abs((await rail.boundingBox())!.width - (width >= 1200 ? 88 : 72)),
          ).toBeLessThan(2);
        }
        await expect(header.getByRole('link', { name: 'بازگشت', exact: true })).toHaveCount(0);
        if (path === 'assistant') {
          const start = page.locator('[data-assistant-start-hint]');
          const prompt = await start.getByRole('button').first().boundingBox();
          expect(Math.abs(prompt!.height - 44)).toBeLessThan(1);
          const nativeY = new Map([
            [390, 388],
            [820, 488],
            [1440, 462],
          ]).get(width);
          if (nativeY !== undefined) expect(Math.abs(prompt!.y - nativeY)).toBeLessThan(2);
        }
        if (path.startsWith('messages')) {
          const row = await page.locator('[data-inbox-row]').first().boundingBox();
          expect(Math.abs(row!.height - 68)).toBeLessThan(1);
          if (width >= 390) expect(Math.abs(row!.y - 178)).toBeLessThan(2);
        }
        if (path === 'extracurricular' && width >= 390) {
          const card = page.locator('[class*="classCard"]').first();
          await expect(card).toBeVisible();
          const box = await card.boundingBox();
          expect(Math.abs(box!.y - 211)).toBeLessThan(2);
          expect(Math.abs(box!.height - 171)).toBeLessThan(2);
        }
        if (path === 'profile') {
          const identity = await page.locator('[data-profile-summary]').boundingBox();
          // PRO-01 places a 130px identity block inside the full-width mobile menu or the section panel.
          expect(Math.abs(identity!.height - 130)).toBeLessThan(2);
          const nativeWidth = new Map([
            [390, 388],
            [820, 258],
            [1440, 342],
          ]).get(width);
          if (nativeWidth !== undefined)
            expect(Math.abs(identity!.width - nativeWidth)).toBeLessThan(2);
        }
      }
      expect(exceptions).toEqual([]);
    });
  }

  test(`client native conversation ${theme}: multiline entry, drafts and focus survive navigation and width changes`, async ({
    page,
    context,
    request,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await request.post(fixture + '/__test__/design');
    await login(context, 'Student', false);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/messages/' + ids.chat);
    const input = page.getByRole('textbox', { name: 'متن پیام', exact: true });
    await expect(input).toBeVisible();
    const single = (await input.boundingBox())!.height;
    await input.fill('خط اول پیش‌نویس');
    await input.press('Enter');
    await input.pressSequentially('خط دوم پیش‌نویس');
    await expect(input).toHaveValue('خط اول پیش‌نویس\nخط دوم پیش‌نویس');
    expect((await input.boundingBox())!.height).toBeGreaterThan(single);
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (r: { path: string; method: string }) => /\/messages$/.test(r.path) && r.method === 'POST',
      ),
    ).toHaveLength(0);
    await expect(page.locator('[data-navigation-presentation="dock"]')).toBeHidden();
    for (const width of [320, 820, 1440, 390]) {
      await page.setViewportSize({ width, height: width >= 768 ? 1024 : 700 });
      await expect(input).toHaveValue('خط اول پیش‌نویس\nخط دوم پیش‌نویس');
      const send = page.getByRole('button', { name: 'ارسال پیام', exact: true });
      await expect(send).toBeVisible();
      await settleLayout(send);
      const box = await send.boundingBox();
      expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(
        false,
      );
    }
    await page.reload();
    await expect(input).toHaveValue('خط اول پیش‌نویس\nخط دوم پیش‌نویس');
  });
}
