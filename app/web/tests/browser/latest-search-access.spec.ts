import { test, expect, login, fixture, ids, origin, settleLayout } from './test';
import type { BrowserContext, Page, APIRequestContext } from '@playwright/test';
import fa from '../../src/content/locales/fa.json';
import { text_47eab78b8d28 } from '../../src/content/fa';

const extra = '/personal/extracurricular';
const school = '/personal/education';
const title = { school: fa.scopedSearch.schoolTitle, extra: fa.scopedSearch.extraTitle };
const trigger = (page: Page, scope: 'school' | 'extra') =>
  page.locator(`[data-scoped-search-trigger="${scope}"]:visible`);
const cards = (page: Page) => page.locator('main [class*="classGrid"] > div');

async function noOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
}

async function seedClasses(
  request: APIRequestContext,
  context: BrowserContext,
  page: Page,
  count: number,
) {
  await request.post(fixture + '/__test__/design');
  await request.post(fixture + '/__test__/personal-class');
  const session = await login(context);
  const result = await context.request.get(
    origin + '/api/client/backend/api/v1/personal-classes/page?page=1&pageSize=30',
    { headers: { 'X-Makan-Context': session.revision } },
  );
  expect(result.ok()).toBeTruthy();
  const model = await result.json();
  const sample = model.items[0];
  expect(sample).toBeTruthy();
  const rows = Array.from({ length: count }, (_, i) => ({
    ...sample,
    id: '00000000-0000-4000-8000-' + String(1800 + i).padStart(12, '0'),
    title:
      ['کارگاه داستان‌نویسی', 'باشگاه کتاب‌خوانی', 'تمرین گفت‌وگوی فارسی'][i % 3] +
      (i > 2 ? ' ' + i : ''),
    managerUserId: i === 0 ? session.user.id : sample.managerUserId,
  }));
  await page.route('**/api/client/backend/api/v1/personal-classes/page?*', (route) =>
    route.fulfill({ json: { ...model, items: rows, totalCount: rows.length } }),
  );
  return { session, rows };
}

for (const theme of ['light', 'dark'])
  for (const width of [320, 360, 390, 430, 768, 834, 1024, 1280, 1440, 1920])
    test(`SEARCH ${width} ${theme}: scoped home actions, single dialog and four compact RTL shortcuts`, async ({
      page,
      context,
      request,
    }, info) => {
      await seedClasses(request, context, page, 3);
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1112 });
      await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
      for (const scope of ['school', 'extra'] as const) {
        await page.goto(scope === 'school' ? school : extra);
        await expect(trigger(page, scope)).toHaveAccessibleName(title[scope]);
        await settleLayout(trigger(page, scope));
        const button = (await trigger(page, scope).boundingBox())!;
        expect(button.width).toBe(44);
        expect(button.height).toBe(44);
        const header = (await trigger(page, scope).locator('..').boundingBox())!;
        expect(Math.abs(button.x - header.x - (width < 768 ? 60 : 81))).toBeLessThan(1);
        const glyph = (await trigger(page, scope).locator('svg').boundingBox())!;
        expect(glyph.width).toBe(22);
        expect(glyph.height).toBe(22);
        if (scope === 'school') {
          const rail = page.getByRole('navigation', { name: 'دسترسی سریع', exact: true });
          await expect(rail.locator(':scope > a')).toHaveCount(4);
          await expect(rail).toHaveCSS('direction', 'rtl');
          const first = (await rail.locator(':scope > a').first().boundingBox())!;
          const second = (await rail.locator(':scope > a').nth(1).boundingBox())!;
          expect(first.height).toBe(64);
          if (width < 1200) expect(first.width).toBe(156);
          expect(first.x).toBeGreaterThan(second.x);
          await expect(rail.locator('a[href*="/search"]')).toHaveCount(0);
        } else {
          await expect(page.locator('main input')).toHaveCount(0);
          await expect(page.locator('[data-ui="filters"]')).toHaveCSS('direction', 'rtl');
          const requestButton = page.getByRole('link', { name: fa.extra.request, exact: true });
          await expect(requestButton).toBeVisible();
          expect((await requestButton.boundingBox())!.y).toBeLessThan(
            (await page.locator('[data-ui="filters"]').boundingBox())!.y,
          );
        }
        await trigger(page, scope).click();
        const panel = page.getByRole('dialog', { name: title[scope], exact: true });
        const input = panel.getByRole('textbox');
        await expect(input).toBeFocused();
        await expect(panel.getByRole('textbox')).toHaveCount(1);
        await settleLayout(panel);
        const box = (await panel.boundingBox())!;
        expect(box.width).toBe(Math.min(640, width - 24));
        expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1);
        expect(box.x).toBeGreaterThanOrEqual(12);
        expect(box.y).toBeGreaterThanOrEqual(12);
        await info.attach(`${scope}-${width}-${theme}`, {
          body: await page.screenshot(),
          contentType: 'image/png',
        });
        await page.keyboard.press('Escape');
        await expect(panel).toHaveCount(0);
        await expect(trigger(page, scope)).toBeFocused();
        await noOverflow(page);
      }
    });

for (const theme of ['light', 'dark'])
  for (const width of [320, 390, 834, 1440, 1920])
    for (const count of [1, 3])
      test(`RTL GRID ${count} cards ${width} ${theme}: first and incomplete rows start at the right without changing data order`, async ({
        page,
        context,
        request,
      }) => {
        const { rows } = await seedClasses(request, context, page, count);
        await page.setViewportSize({ width, height: 1112 });
        await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
        await page.goto(extra);
        await expect(cards(page)).toHaveCount(count);
        await settleLayout(cards(page).first());
        await expect(cards(page).locator('h3')).toHaveText(rows.map((row) => row.title));
        const geometry = await cards(page)
          .first()
          .evaluate((element) => {
            const grid = element.parentElement!;
            const rect = grid.getBoundingClientRect();
            return {
              right: rect.right,
              width: rect.width,
              direction: getComputedStyle(grid).direction,
              gap: getComputedStyle(grid).columnGap,
            };
          });
        expect(geometry.direction).toBe('rtl');
        expect(geometry.gap).toBe('20px');
        const first = (await cards(page).first().boundingBox())!;
        expect(Math.abs(first.x + first.width - geometry.right)).toBeLessThan(1);
        if (width >= 1100) {
          expect(Math.abs(first.width - (geometry.width - 20) / 2)).toBeLessThan(1);
          if (count === 3) {
            const third = (await cards(page).nth(2).boundingBox())!;
            expect(Math.abs(third.x - first.x)).toBeLessThan(1);
            expect(third.y).toBeGreaterThan(first.y);
          }
        } else expect(Math.abs(first.width - geometry.width)).toBeLessThan(1);
        await cards(page).locator('h3').first().locator('..').focus();
        expect(await page.evaluate(() => document.activeElement?.textContent)).toBe(rows[0].title);
        await noOverflow(page);
      });

for (const count of [0, 7])
  for (const width of [390, 834, 1440])
    test(`EXTRA ${count} classes ${width}: request remains above the list and empty/search state is recoverable`, async ({
      page,
      context,
      request,
    }) => {
      await seedClasses(request, context, page, count);
      await page.setViewportSize({ width, height: 844 });
      await page.goto(extra);
      await expect(page.getByRole('link', { name: fa.extra.request, exact: true })).toBeVisible();
      await expect(cards(page)).toHaveCount(count);
      await trigger(page, 'extra').click();
      const panel = page.getByRole('dialog', { name: title.extra });
      await panel.getByRole('textbox').fill('پیدانشدنی');
      await expect(panel.getByRole('status')).toContainText('۰');
      await expect(panel).toContainText(fa.scopedSearch.noResults);
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-scoped-search-query="extra"]')).toContainText('پیدانشدنی');
      await page.getByRole('button', { name: fa.scopedSearch.clear, exact: true }).click();
      await expect(cards(page)).toHaveCount(count);
      await noOverflow(page);
    });

for (const role of ['Student', 'Teacher', 'Parent', 'Manager'])
  test(`SCHOOL ${role}: four role-specific actions and unique remaining destinations, including meaningful report queries`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await request.post(fixture + '/__test__/v6-contexts', { data: {} });
    await login(context, role);
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.goto(school);
    const rail = page.getByRole('navigation', { name: 'دسترسی سریع', exact: true });
    await expect(rail.locator('a')).toHaveCount(4);
    const primary = await rail
      .locator('a')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
    await page.getByRole('button', { name: fa.scopedSearch.more, exact: true }).click();
    const panel = page.getByRole('dialog');
    await expect(panel.locator('a[href*="/search"]')).toHaveCount(0);
    const remaining = await panel
      .locator('a')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
    const all = [...primary, ...remaining];
    expect(new Set(all).size).toBe(all.length);
    expect(all).toContain(school + '/classes');
    expect(all).toContain(school + '/invitations');
    if (role !== 'Manager') expect(all).toContain(school + '/exams');
    else {
      expect(all).toContain(school + '/members');
      expect(all).toContain(school + '/guardians');
      expect(all).toContain(school + '/reports?kind=assessments');
    }
    if (role !== 'Parent') {
      expect(all).toContain(school + '/reports?kind=attendance');
      if (role === 'Student') expect(all).toContain(school + '/reports?kind=grades');
    }
    await page.keyboard.press('Escape');
    await expect(
      page.getByRole('button', { name: fa.scopedSearch.more, exact: true }),
    ).toBeFocused();
    await trigger(page, 'school').click();
    await expect(
      page.getByRole('dialog', { name: title.school }).getByRole('textbox'),
    ).toBeFocused();
    await page.keyboard.press('Escape');
  });

test('EXTRA scoped query, manager filter, draft and real Back destination survive close/reopen, resize and school context changes', async ({
  page,
  context,
  request,
}) => {
  await seedClasses(request, context, page, 3);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(extra);
  await page
    .locator('[data-ui="filters"]')
    .getByRole('button', { name: 'مدیریت من', exact: true })
    .click();
  await expect(cards(page)).toHaveCount(1);
  await trigger(page, 'extra').click();
  let panel = page.getByRole('dialog');
  await panel.getByRole('textbox').fill('داستان');
  await expect(panel.getByRole('status')).toContainText('۱');
  await page.keyboard.press('Escape');
  await trigger(page, 'extra').click();
  panel = page.getByRole('dialog');
  await expect(panel.getByRole('textbox')).toHaveValue('داستان');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(panel.getByRole('textbox')).toHaveValue('داستان');
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(cards(page)).toHaveCount(1);
  await expect(page.locator('[data-scoped-search-query="extra"]')).toContainText('داستان');
  await cards(page).first().getByRole('link', { name: fa.extra.enter, exact: true }).click();
  await expect(page).toHaveURL(/\/classes\/00000000-0000-4000-8000-000000001800/);
  await page.locator('a[aria-label="بازگشت"]:visible').first().click();
  await expect(cards(page)).toHaveCount(1);
  await expect(page.locator('[data-scoped-search-query="extra"]')).toContainText('داستان');
  // A valid role switch within this fixture account must not re-key independent-class state.
  await request.post(fixture + '/__test__/v6-contexts', { data: {} });
  const current = await (await context.request.get(origin + '/api/client/session')).json();
  const spaces = await (
    await context.request.get(origin + '/api/client/backend/api/v1/workspaces/me', {
      headers: { 'X-Makan-Context': current.revision },
    })
  ).json();
  const student = spaces.find((item: { role: string }) => item.role === 'Student');
  expect(student).toBeTruthy();
  const changed = await context.request.post(
    origin + '/api/client/backend/api/v1/workspaces/select',
    {
      headers: { Origin: origin, 'X-Makan-Context': current.revision },
      data: { workspaceType: 'Personal', membershipId: null, role: null },
    },
  );
  expect(changed.ok()).toBeTruthy();
  await page.reload();
  await expect(cards(page)).toHaveCount(1);
  await expect(page.locator('[data-scoped-search-query="extra"]')).toContainText('داستان');
  await page.getByRole('button', { name: fa.scopedSearch.clear }).click();
  await expect(cards(page)).toHaveCount(1);
  await expect(
    page.locator('[data-ui="filters"]').getByRole('button', { name: 'مدیریت من', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('SCHOOL scoped query keeps its route parameters and context, while clear and back restore the authorized results', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context);
  await page.goto(school + '?view=program');
  await trigger(page, 'school').click();
  const panel = page.getByRole('dialog');
  await panel.getByRole('textbox').fill('ریاضی');
  await expect(panel.getByRole('status')).toBeVisible();
  await expect(page).toHaveURL(/view=program/);
  expect(new URL(page.url()).pathname).toBe(school);
  await page.keyboard.press('Escape');
  await expect(trigger(page, 'school')).toBeFocused();
  await trigger(page, 'school').click();
  await expect(panel.getByRole('textbox')).toHaveValue('ریاضی');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: fa.scopedSearch.clear }).click();
  expect(new URL(page.url()).searchParams.has('q')).toBe(false);
  expect(new URL(page.url()).searchParams.get('view')).toBe('program');
});

for (const width of [320, 390, 834])
  test(`SEARCH large reading and keyboard-height viewport ${width}: controls and focus remain reachable`, async ({
    page,
    context,
    request,
  }) => {
    await seedClasses(request, context, page, 3);
    await context.addInitScript(() => localStorage.setItem('makan-reading', 'large'));
    await page.setViewportSize({ width, height: 460 });
    await page.goto(extra);
    await trigger(page, 'extra').click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('textbox')).toBeFocused();
    await panel
      .getByRole('textbox')
      .fill('عنوان فارسی بسیار بلند همراه English_Long_Unbroken_Text_123456789');
    await page.keyboard.press('Shift+Tab');
    await expect(panel.getByRole('button', { name: 'بستن', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger(page, 'extra')).toBeFocused();
    await noOverflow(page);
  });

test('Search ownership: messenger has its single local input; contact/message search remain independent; assistant and profile receive no generic action', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context);
  await page.setViewportSize({ width: 834, height: 1112 });
  for (const path of [
    '/personal/messages?list=1',
    '/personal/assistant?view=chat',
    '/personal/profile',
    '/personal/education/classes',
  ]) {
    await page.goto(path);
    await expect(page.locator('[data-scoped-search-trigger]:visible')).toHaveCount(0);
    if (path.includes('/messages')) {
      await expect(page.locator('[data-inbox-header]:visible')).toBeVisible();
      await expect(page.locator('[data-ui="search"] input:visible')).toHaveCount(1);
      await expect(page.locator('[data-messaging-invitations-entry]:visible')).toHaveCount(1);
    }
  }
  await page.goto('/personal/messages/new');
  await expect(
    page.getByRole('textbox', { name: /جستجوی مخاطبین|جست‌وجوی مخاطبین/ }),
  ).toBeVisible();
});

for (const status of [403, 409, 503])
  test(`SCHOOL search ${status}: explicit retry retains query and never manufactures a successful empty response`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await login(context);
    await page.goto(school);
    await expect(page.getByRole('navigation', { name: 'دسترسی سریع', exact: true })).toBeVisible();
    let fail = true;
    await page.route('**/api/client/backend/api/v1/academic/classes', (route) =>
      fail
        ? route.fulfill({
            status,
            json: {
              status,
              code:
                status === 403 ? 'FORBIDDEN' : status === 409 ? 'CONFLICT' : 'SERVICE_UNAVAILABLE',
              traceId: 'isolated-scoped-search',
            },
          })
        : route.continue(),
    );
    await trigger(page, 'school').click();
    const panel = page.getByRole('dialog');
    await panel.getByRole('textbox').fill('ریاضی');
    await expect(panel.locator('.error-state')).toBeVisible();
    await expect(panel.getByRole('status')).toHaveCount(0);
    await expect(panel.getByRole('textbox')).toHaveValue('ریاضی');
    fail = false;
    if (status === 403) {
      await expect(panel.getByRole('button', { name: text_47eab78b8d28 })).toHaveCount(0);
      await page.keyboard.press('Escape');
      await trigger(page, 'school').click();
    } else await panel.getByRole('button', { name: text_47eab78b8d28 }).click();
    await expect(panel.getByRole('status')).toBeVisible();
    await expect(panel.locator('.error-state')).toHaveCount(0);
  });

test('SCHOOL scoped search rejects other-organization classes and a cancelled older query cannot replace the latest result', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  const session = await login(context);
  await page.goto(school);
  await expect(page.getByRole('navigation', { name: 'دسترسی سریع', exact: true })).toBeVisible();
  const source = await (
    await context.request.get(origin + '/api/client/backend/api/v1/academic/classes', {
      headers: { 'X-Makan-Context': session.revision },
    })
  ).json();
  let calls = 0;
  const foreign = '00000000-0000-4000-8000-000000099999';
  const requested: string[] = [];
  page.on('request', (request) => requested.push(new URL(request.url()).pathname));
  await page.route('**/api/client/backend/api/v1/academic/classes', async (route) => {
    const call = ++calls;
    if (call === 1) await new Promise((resolve) => setTimeout(resolve, 1200));
    try {
      await route.fulfill({
        json: [
          {
            ...source[0],
            id: ids.class,
            organizationId: ids.org,
            title: call === 1 ? 'پاسخ قدیمی ریاضی' : 'پاسخ تازه فیزیک',
          },
          {
            ...source[0],
            id: foreign,
            organizationId: foreign,
            title: 'فیزیک خصوصی آموزشگاه دیگر',
          },
        ],
      });
    } catch {
      /* The cancelled first request has no consumer. */
    }
  });
  await trigger(page, 'school').click();
  const panel = page.getByRole('dialog');
  await panel.getByRole('textbox').fill('ریاضی');
  await expect.poll(() => calls).toBe(1);
  await panel.getByRole('textbox').fill('فیزیک');
  await expect(panel.getByRole('heading', { name: 'پاسخ تازه فیزیک', exact: true })).toBeVisible();
  await expect(panel).not.toContainText('پاسخ قدیمی ریاضی');
  await expect(panel).not.toContainText('فیزیک خصوصی آموزشگاه دیگر');
  expect(requested.some((path) => path.includes(foreign))).toBe(false);
});
