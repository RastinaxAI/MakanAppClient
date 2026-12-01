import { reviewPath } from './review-output';
import { test, expect, login, fixture, ids, settleLayout } from './test';
import { mkdir } from 'node:fs/promises';

for (const theme of ['light', 'dark'])
  test(`INV-CARDS: native18px boundary, physical-left action order and consent survive resizing (${theme})`, async ({
    page,
    context,
    request,
  }, info) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context);
    await request.post(fixture + '/__test__/education-case', {
      data: {
        invitations: [
          {
            id: ids.class,
            organizationName: 'آموزشگاه آفتاب',
            role: 'Student',
            status: 'Pending',
            requiresPersonLinkConsent: true,
            expiresAtUtc: new Date(Date.now() + 86400000).toISOString(),
          },
        ],
      },
    });
    await page.goto('/personal/education/invitations');
    const card = page.getByRole('article');
    const consent = card.getByRole('checkbox');
    const buttons = card.locator('button');
    await expect(card).toHaveCount(1);
    await expect(buttons.first()).toBeDisabled();
    await consent.check();
    const measurements: unknown[] = [];
    for (const [width, height] of [
      [390, 844],
      [834, 1112],
      [1440, 900],
      [320, 640],
    ]) {
      await page.setViewportSize({ width, height });
      await settleLayout(card);
      await expect(consent).toBeChecked();
      await expect(buttons.first()).toBeEnabled();
      const style = await card.evaluate((element) => {
        const css = getComputedStyle(element);
        return {
          radius: css.borderTopLeftRadius,
          width: css.borderTopWidth,
          color: css.borderTopColor,
        };
      });
      expect(style).toEqual({
        radius: '18px',
        width: '1px',
        color: theme === 'light' ? 'rgb(122, 136, 155)' : 'rgb(113, 134, 155)',
      });
      const row = buttons.first().locator('..');
      const bounds = (await row.boundingBox())!,
        first = (await buttons.first().boundingBox())!,
        second = (await buttons.last().boundingBox())!;
      expect(Math.abs(first.x - bounds.x)).toBeLessThan(1);
      if (Math.abs(first.y - second.y) < 1)
        expect(first.x + first.width).toBeLessThanOrEqual(second.x);
      else {
        // At320px the real nested page may wrap; both rows still start at the physical left.
        expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
        expect(Math.abs(second.x - bounds.x)).toBeLessThan(1);
      }
      await expect(buttons.first()).toHaveCSS('direction', 'rtl');
      expect(first.height).toBeGreaterThanOrEqual(50);
      measurements.push({
        width,
        height,
        theme,
        style,
        card: await card.boundingBox(),
        actions: bounds,
        primary: first,
        secondary: second,
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(
        false,
      );
      await page.screenshot({
        path: info.outputPath(`INV-CARDS-${width}-${theme}.png`),
        fullPage: true,
      });
    }
    await info.attach('native-invitation-boundaries', {
      body: JSON.stringify(measurements, null, 2),
      contentType: 'application/json',
    });
    const state = await (await request.get(fixture + '/__test__/state')).json();
    expect(
      state.requests.filter(
        (row: { method: string; path: string }) =>
          row.method === 'POST' && /\/invitations\/[^/]+\/(accept|decline)$/.test(row.path),
      ),
    ).toHaveLength(0);
  });

test('invitation filters, readable cards and recoverable empty states fit phone, tablet and desktop', async ({
  page,
  context,
  request,
}) => {
  await login(context);
  await request.post(fixture + '/__test__/education-case', {
    data: {
      invitations: [
        {
          id: ids.class,
          organizationName: 'آموزشگاه هنر و مهارت‌های کاربردی ماکان با نام بلند',
          role: 'Student',
          status: 'Pending',
          expiresAtUtc: new Date(Date.now() + 86400000).toISOString(),
        },
        {
          id: ids.exam,
          organizationName: 'آموزشگاه پذیرفته‌شده',
          role: 'Student',
          status: 'Accepted',
          expiresAtUtc: new Date(Date.now() + 86400000).toISOString(),
        },
        {
          id: ids.lesson,
          organizationName: 'دعوت منقضی‌شده',
          role: 'Student',
          status: 'Pending',
          expiresAtUtc: '2020-01-01T00:00:00Z',
        },
      ],
    },
  });
  await page.goto('/personal/education/invitations');
  const panel = page.getByRole('region', { name: 'دعوت‌های دریافتی', exact: true });
  const filters = panel.getByRole('navigation', { name: 'وضعیت دعوت', exact: true });
  await expect(panel.getByRole('article')).toHaveCount(3);
  await expect(panel.getByRole('status')).toHaveText('۳ دعوت');
  await filters.getByRole('button', { name: 'در انتظار', exact: true }).click();
  await expect(panel.getByRole('article')).toHaveCount(1);
  await expect(panel).not.toContainText('دعوت منقضی‌شده');
  await mkdir(reviewPath('output/review/invitations-redesign'), { recursive: true });
  for (const width of [320, 390, 834, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await filters.getByRole('button', { name: 'همه', exact: true }).click();
    const bounds = await filters.getByRole('button').evaluateAll((nodes) =>
      nodes.map((node) => {
        const r = node.getBoundingClientRect();
        return { y: r.y, height: r.height, width: r.width };
      }),
    );
    expect(new Set(bounds.map((b) => b.y)).size).toBe(1);
    expect(bounds.every((b) => b.height >= 44 && b.width >= 44)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: reviewPath(`output/review/invitations-redesign/cards-${width}.png`),
      fullPage: true,
    });
    await filters.getByRole('button', { name: 'ردشده', exact: true }).click();
    await expect(
      panel.getByRole('heading', { name: 'دعوت ردشده‌ای ندارید', exact: true }),
    ).toBeVisible();
    await expect(panel.getByRole('article')).toHaveCount(0);
    await expect(filters.getByRole('button', { name: 'ردشده', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.screenshot({
      path: reviewPath(`output/review/invitations-redesign/empty-${width}.png`),
      fullPage: true,
    });
    await panel.getByRole('button', { name: 'نمایش همهٔ دعوت‌ها', exact: true }).click();
    await expect(panel.getByRole('article')).toHaveCount(3);
  }
  await request.post(fixture + '/__test__/education-case', { data: { invitations: [] } });
  await page.getByRole('button', { name: 'دریافت دوبارهٔ دعوت‌ها', exact: true }).click();
  await expect(
    panel.getByRole('heading', { name: 'هنوز دعوتی دریافت نکرده‌اید', exact: true }),
  ).toBeVisible();
  await expect(panel.getByRole('button', { name: 'نمایش همهٔ دعوت‌ها', exact: true })).toHaveCount(
    0,
  );
  await page.goto('/personal/settings/appearance');
  await page.getByRole('radio', { name: 'تاریک', exact: true }).check();
  await page.getByRole('banner').getByRole('link', { name: 'بازگشت', exact: true }).click();
  await page.goto('/personal/education/invitations');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(
    panel.getByRole('heading', { name: 'هنوز دعوتی دریافت نکرده‌اید', exact: true }),
  ).toBeVisible();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: reviewPath(`output/review/invitations-redesign/empty-dark-${width}.png`),
      fullPage: true,
    });
  }
});
