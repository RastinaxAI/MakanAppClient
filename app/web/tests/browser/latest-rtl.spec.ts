import { test, expect, login, fixture, settleLayout } from './test';
import type { Locator, Page } from '@playwright/test';
import { closeAssistantContext, openAssistantContext } from './assistant-controls';

async function assertRowCopy(row: Locator) {
  await settleLayout(row);
  const geometry = await row.evaluate((element) => {
    const copy = element.querySelector<HTMLElement>('.v5-row-copy')!;
    const box = copy.getBoundingClientRect();
    const gridCard = getComputedStyle(copy).display === 'contents';
    return [...copy.children].map((child) => {
      const rect = child.getBoundingClientRect();
      return {
        gridCard,
        rowDisplay: getComputedStyle(element).display,
        widthDifference: Math.abs(rect.width - box.width),
        rightDifference: Math.abs(rect.right - box.right),
        left: rect.left,
        right: rect.right,
        rowLeft: element.getBoundingClientRect().left,
        rowRight: element.getBoundingClientRect().right,
        bottom: rect.bottom,
        rowBottom: element.getBoundingClientRect().bottom,
        textAlign: getComputedStyle(child).textAlign,
        direction: getComputedStyle(child).direction,
      };
    });
  });
  expect(geometry.length).toBeGreaterThan(0);
  for (const text of geometry) {
    if (text.gridCard) {
      // The existing mobile class card places its title and full-width detail
      // in separate grid areas. A display:contents wrapper has no CSS box.
      expect(text.rowDisplay).toBe('grid');
      expect(text.left).toBeGreaterThanOrEqual(text.rowLeft);
      expect(text.right).toBeLessThanOrEqual(text.rowRight);
    } else {
      expect(text.widthDifference).toBeLessThan(1);
      expect(text.rightDifference).toBeLessThan(1);
    }
    expect(['start', 'right']).toContain(text.textAlign);
    expect(text.direction).toBe('rtl');
    expect(text.bottom).toBeLessThanOrEqual(text.rowBottom);
  }
}

async function noOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
}

for (const theme of ['light', 'dark'])
  for (const width of [390, 834, 1440])
    test(`RTL folders ${width} ${theme}: All starts at the right and filtering survives horizontal navigation`, async ({
      page,
      context,
    }) => {
      await login(context);
      await page.setViewportSize({ width, height: 1112 });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      await page.goto('/personal/messages?list=1');
      const rail = page.locator('[data-conversation-folders]');
      const all = rail.getByRole('button', { name: 'همه', exact: true });
      const unread = rail.getByRole('button', { name: 'نخوانده', exact: true });
      await expect(all).toBeVisible();
      await settleLayout(all);
      await expect(rail).toHaveCSS('direction', 'rtl');
      expect((await all.boundingBox())!.x).toBeGreaterThan((await unread.boundingBox())!.x);
      expect((await all.boundingBox())!.width).toBeLessThan(62);
      await unread.click();
      await expect(page).toHaveURL(/filter=Unread/);
      await expect(unread).toHaveAttribute('aria-pressed', 'true');
      const last = rail.locator(':scope > :is(button,a)').last();
      await last.focus();
      await expect(last).toBeInViewport();
      await all.focus();
      await expect(all).toBeInViewport();
      await all.press('Enter');
      await expect(all).toHaveAttribute('aria-pressed', 'true');
      await expect(page).toHaveURL(/filter=All/);
      await noOverflow(page);
    });

for (const theme of ['light', 'dark'])
  for (const width of [320, 360, 390, 430, 768, 834, 1024, 1280, 1440, 1920])
    test(`RTL shared rows ${width} ${theme}: fill the copy column and retain navigation`, async ({
      page,
      context,
      request,
    }) => {
      await request.post(fixture + '/__test__/design');
      await login(context, 'Student');
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1112 });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      for (const path of [
        '/personal/settings/messaging',
        '/personal/profile',
        '/personal/workspaces',
        '/personal/messages/new',
        '/personal/education/classes',
      ]) {
        await page.goto(path);
        await expect(page.locator('.v5-row').first()).toBeVisible();
        for (const row of await page.locator('.v5-row:visible').all()) await assertRowCopy(row);
        await noOverflow(page);
      }
      await page.goto('/personal/settings/messaging');
      expect(
        await page
          .locator('.v5-list')
          .evaluate(
            (element) =>
              element.getBoundingClientRect().top -
              document.querySelector('[data-page-lead]')!.getBoundingClientRect().bottom,
          ),
      ).toBe(16);
      const settingsRow = page.locator('.v5-list > .v5-row').first();
      expect(
        await settingsRow.evaluate((element) => {
          const row = element.getBoundingClientRect();
          const copy = element.querySelector('.v5-row-copy')!.getBoundingClientRect();
          // Figma 528:733: 20px inline padding, 24px icon, 18px chevron, two 12px gaps.
          return Math.abs(copy.width - (row.width - 40 - 24 - 18 - 24));
        }),
      ).toBeLessThan(1);
      const destination = page.locator('.v5-row[href]').first();
      const href = await destination.getAttribute('href');
      await destination.click();
      await expect(page).toHaveURL(new RegExp(href!.replaceAll('?', '\\?') + '$'));
      await page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true }).click();
      await expect(page).toHaveURL(/\/personal\/settings\/messaging$/);
    });

for (const width of [320, 390, 834])
  test(`RTL long contact ${width}: two-line title, technical ID and 200 percent reading remain complete`, async ({
    page,
    context,
    request,
  }) => {
    const title =
      'نام بسیار بلند برای مخاطب آزمایشی با عنوان فارسی و English teacher https://example.test/' +
      'longfilename'.repeat(4);
    const username = 'dev.Teacher';
    await request.post(fixture + '/__test__/design');
    await login(context);
    await page.setViewportSize({ width, height: 520 });
    await context.addInitScript(() => localStorage.setItem('makan-reading', 'large'));
    await page.route('**/api/client/backend/api/v1/contacts?*', async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      body.items[0].savedName = title;
      body.items[0].profile.username = username;
      await route.fulfill({ response, json: body });
    });
    await page.goto('/personal/messages/new');
    const row = page.locator('.v5-row').filter({ has: page.getByText(title, { exact: true }) });
    await expect(row).toBeVisible();
    await assertRowCopy(row);
    const heading = row.locator('.v5-row-copy > strong');
    expect((await heading.boundingBox())!.height).toBeGreaterThan(60);
    await expect(row.locator('bdi[dir="ltr"]')).toHaveText('@' + username);
    await expect(row.locator('bdi[dir="ltr"]')).toHaveCSS('direction', 'ltr');
    await row.scrollIntoViewIfNeeded();
    await row.focus();
    await expect(row).toBeFocused();
    await noOverflow(page);
  });

for (const width of [390, 834, 1440])
  test(`RTL history ${width}: acknowledged conversation stays right aligned and opens without another AI request`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await login(context, 'Student', false);
    await page.setViewportSize({ width, height: 1112 });
    await page.goto('/personal/assistant');
    const question = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
    await question.fill('پرسش کوتاه در محیط آزمون محلی');
    await page.getByRole('button', { name: 'ارسال سؤال', exact: true }).click();
    await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
    const id = new URL(page.url()).searchParams.get('conversationId');
    expect(id).toMatch(/^[\da-f-]{36}$/);
    await openAssistantContext(page);
    const row = page.locator('[data-assistant-history-list] button').first();
    await expect(row).toBeVisible();
    const copy = row.locator('span:not([aria-hidden])');
    await settleLayout(copy);
    const geometry = await copy.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return {
        align: getComputedStyle(element).textAlign,
        rightDifference: Math.abs(
          element.getBoundingClientRect().right - range.getBoundingClientRect().right,
        ),
      };
    });
    expect(geometry.align).toBe('start');
    expect(geometry.rightDifference).toBeLessThan(1);
    await test.info().attach(`rtl-history-${width}.png`, {
      body: await page.screenshot({ animations: 'disabled' }),
      contentType: 'image/png',
    });
    const before = (await (await request.get(fixture + '/__test__/state')).json()).requests;
    await row.click();
    await expect(page).toHaveURL(new RegExp('conversationId=' + id));
    await expect(page.locator('[data-assistant-result]')).toHaveCount(1);
    const after = (await (await request.get(fixture + '/__test__/state')).json()).requests;
    expect(
      after
        .slice(before.length)
        .filter(
          (entry: { method: string; path: string }) =>
            entry.method === 'POST' && /^\/api\/v1\/ai\//.test(entry.path),
        ),
    ).toHaveLength(0);
  });

for (const theme of ['light', 'dark'])
  for (const width of [390, 834, 1440])
    test(`RTL plan ${width} ${theme}: Persian and Latin titles stay at the right and retain price and review`, async ({
      page,
      context,
    }) => {
      await login(context);
      await page.setViewportSize({ width, height: 1000 });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      for (const title of ['پلن آزمایشی فارسی با عنوان بلند', 'Pro Plus Teacher']) {
        await page.route('**/api/client/backend/api/v1/commerce/catalog?*', async (route) => {
          const response = await route.fetch();
          const body = await response.json();
          body[0].displayName = title;
          await route.fulfill({ response, json: body });
        });
        await page.goto('/personal/subscription?view=plans');
        const heading = page.getByRole('heading', { name: title, exact: true });
        await expect(heading).toBeVisible();
        await settleLayout(heading);
        expect(
          await heading.evaluate((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            return Math.abs(
              element.getBoundingClientRect().right - range.getBoundingClientRect().right,
            );
          }),
        ).toBeLessThan(1);
        await expect(heading.locator('..')).toContainText('۱۰۰');
        const action = heading.locator('..').getByRole('button');
        expect(
          Math.abs((await action.boundingBox())!.width - (await heading.boundingBox())!.width),
        ).toBeLessThan(1);
        await action.click();
        await expect(page.getByRole('combobox').first()).toBeVisible();
        await noOverflow(page);
        await page.unroute('**/api/client/backend/api/v1/commerce/catalog?*');
      }
    });

for (const width of [390, 834, 1440])
  test(`RTL assistant ${width}: complete mixed-direction source title, selection and draft survive resize`, async ({
    page,
    context,
    request,
  }) => {
    const title = 'Long_reference_document_2026.pdf — یادداشت آموزشی بلند برای انتخاب دقیق منبع';
    await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
    await login(context, 'Student', false);
    await page.setViewportSize({ width, height: 1112 });
    await page.route('**/api/client/backend/api/v1/sources?*', async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      body.items[0].title = title;
      await route.fulfill({ response, json: body });
    });
    await page.route(
      '**/api/client/backend/api/v1/sources/00000000-0000-4000-8000-000000001500',
      async (route) => {
        const response = await route.fetch();
        const body = await response.json();
        body.title = title;
        await route.fulfill({ response, json: body });
      },
    );
    await page.goto('/personal/assistant');
    await openAssistantContext(page);
    await expect(page.locator('[data-assistant-source-list]')).toBeAttached();
    await request.post(fixture + '/__test__/source-ai-ready', {
      data: { sourceId: '00000000-0000-4000-8000-000000001500' },
    });
    await page.reload();
    const question = page.getByRole('textbox', { name: 'سؤال از دستیار', exact: true });
    await question.fill('پیش‌نویس چندخطی فارسی\nEnglish draft remains unchanged');
    await openAssistantContext(page);
    const label = page.locator('[data-assistant-source-list] label').filter({ hasText: title });
    const heading = label.locator('strong');
    await expect(heading).toHaveText(title);
    await settleLayout(heading);
    const measure = await heading.evaluate((element) => ({
      clipped: element.scrollWidth > element.clientWidth + 1,
      lines:
        element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight),
      rightDifference: Math.abs(
        element.getBoundingClientRect().right -
          element.parentElement!.getBoundingClientRect().right,
      ),
      align: getComputedStyle(element).textAlign,
    }));
    expect(measure.clipped).toBe(false);
    expect(measure.lines).toBeGreaterThan(1);
    expect(measure.rightDifference).toBeLessThan(1);
    expect(measure.align).toBe('start');
    const checkbox = label.getByRole('checkbox');
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await closeAssistantContext(page);
    await page.setViewportSize({ width: width === 390 ? 834 : 390, height: 844 });
    await expect(question).toHaveValue('پیش‌نویس چندخطی فارسی\nEnglish draft remains unchanged');
    await openAssistantContext(page);
    await expect(checkbox).toBeChecked();
    await closeAssistantContext(page);
    await noOverflow(page);
  });
