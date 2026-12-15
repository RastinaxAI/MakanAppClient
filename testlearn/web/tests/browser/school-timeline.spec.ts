import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { test, expect, login, fixture, ids, origin } from './test';
import type { APIRequestContext, BrowserContext, Page } from '@playwright/test';
import { v6Ui } from '../../src/content/fa';

const day = '2026-11-17';
const emptyDay = '2026-11-18';
const thirdDay = '2026-11-19';
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(day + 'T08:30:00Z'));
});
const eventId = (n: number) => '00000000-0000-4000-8000-' + String(7100 + n).padStart(12, '0');
const events = [8, 10, 16].map((hour, index) => ({
  id: eventId(index),
  organizationId: ids.org,
  classId: ids.class,
  classTitle: ['ریاضی دهم', 'فیزیک دهم', 'رفع اشکال ریاضی'][index],
  title: ['جلسه دوم', 'مرور فصل', 'پیوند جلسه در جزئیات'][index],
  startUtc: new Date(`${day}T${String(hour).padStart(2, '0')}:00:00+03:30`).toISOString(),
  endUtc: new Date(`${day}T${String(hour + 1).padStart(2, '0')}:00:00+03:30`).toISOString(),
  timeZoneId: 'Asia/Tehran',
  meetingUrl: index === 2 ? 'https://example.test/meeting' : null,
  status: 'Scheduled',
  rowVersion: 'isolated-school-timeline',
}));

async function seed(request: APIRequestContext, context: BrowserContext, role = 'Student') {
  await request.post(fixture + '/__test__/design');
  await request.post(fixture + '/__test__/v6-contexts', { data: {} });
  let session = await login(context, role);
  if (role === 'Parent') {
    const children = await (
      await context.request.get(origin + '/api/client/backend/api/v1/guardian/children', {
        headers: { 'X-Makan-Context': session.revision },
      })
    ).json();
    const child = children.find(
      (item: { organizationId: string; relationStatus: string }) =>
        item.organizationId === ids.org && item.relationStatus === 'Active',
    );
    expect(child).toBeTruthy();
    expect(
      (
        await context.request.post(
          origin +
            '/api/client/backend/api/v1/guardian/children/' +
            child.learnerOrganizationPersonId +
            '/select',
          { headers: { Origin: origin, 'X-Makan-Context': session.revision } },
        )
      ).ok(),
    ).toBeTruthy();
    session = await (await context.request.get(origin + '/api/client/session')).json();
  }
  const common = { dataAsOfUtc: day + 'T08:30:00Z' };
  const next = {
    sessionId: eventId(2),
    classId: ids.class,
    classTitle: 'رفع اشکال ریاضی',
    title: 'جلسه بعدی',
    startUtc: new Date(Date.now() + 3600000).toISOString(),
    endUtc: new Date(Date.now() + 7200000).toISOString(),
    timeZoneId: 'Asia/Tehran',
    meetingUrl: null,
    status: 'Scheduled',
  };
  await request.post(fixture + '/__test__/education-case', {
    data: {
      sessions: events,
      dashboards: {
        Student: {
          ...common,
          pendingAssignmentCount: 2,
          nextSession: next,
          nearestAssignmentDeadline: {
            assignmentId: ids.assignment,
            classId: ids.class,
            classTitle: 'ریاضی دهم',
            title: 'یک تکلیف نزدیک مهلت',
            dueAtUtc: new Date(Date.now() + 86400000).toISOString(),
          },
        },
        Teacher: {
          ...common,
          upcomingSessions: [next],
          assignedClasses: [
            {
              classId: ids.class,
              classTitle: 'ریاضی دهم',
              courseTitle: 'ریاضی',
              academicPeriodTitle: 'ترم پاییز',
              activeLearnerCount: 12,
            },
          ],
        },
        Manager: {
          ...common,
          operationalCounts: { activeClassCount: 12, teacherCount: 4, enrolledLearnerCount: 84 },
          upcomingSessions: [next],
        },
        Parent: {
          ...common,
          selectedLearner: {
            learnerOrganizationPersonId: session.context.subjectOrganizationPersonId,
            displayName: 'سارا احمدی',
          },
          upcomingSessions: [next],
          attendanceSummary: {
            eligibleSessionCount: 9,
            recordedCount: 9,
            presentCount: 8,
            absentCount: 1,
            lateCount: 0,
            excusedCount: 0,
            notRecordedCount: 0,
          },
        },
      },
    },
  });
  return session;
}

function dates(page: Page) {
  return page.getByRole('navigation', { name: 'انتخاب روز برنامه', exact: true });
}
function choose(page: Page, value: string) {
  return dates(page).locator(`button[data-date="${value}"]`);
}

for (const [scene, role] of [
  ['ORG-01', 'Student'],
  ['ORG-02', 'Teacher'],
  ['ORG-03', 'Parent'],
  ['ORG-04', 'Manager'],
] as const)
  for (const theme of ['light', 'dark'])
    for (const [device, width, height] of [
      ['mobile', 390, 844],
      ['tablet', 834, 1112],
      ['desktop', 1440, 1000],
    ] as const)
      test(`${scene} inline day, rail geometry and production screenshot ${device} ${theme}`, async ({
        page,
        context,
        request,
      }) => {
        await seed(request, context, role);
        await page.setViewportSize({ width, height });
        await page.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto('/personal/education');
        await expect(page.locator('[data-school-events] [data-session-id]')).toHaveCount(3);
        await expect(
          page.getByRole('banner').getByRole('link', { name: 'اعلان‌ها', exact: true }),
        ).toBeVisible();
        const quick = page.getByRole('navigation', { name: 'دسترسی سریع', exact: true });
        await expect(quick).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const card = (await quick.locator(':scope > a').first().boundingBox())!;
        // Live Figma2026-12-01 QuickAccessItem803:984: four64px role-aware items;
        // mobile/tablet instances156px, desktop four equal columns. Remaining routes live in More.
        expect(card.height).toBeCloseTo(64, 0);
        const shortcutCount = await quick.locator(':scope > a').count();
        expect(shortcutCount).toBe(4);
        if (width < 1200) {
          expect(card.width).toBeCloseTo(156, 0);
          // Four156px items with12px gaps fit an834px tablet. Overflow is
          // necessary only when the reference content exceeds the actual rail.
          const available = await quick.evaluate((node) => node.clientWidth);
          expect(await quick.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(
            shortcutCount * 156 + (shortcutCount - 1) * 12 > available,
          );
        } else {
          const total = (await quick.boundingBox())!.width;
          expect(card.width).toBeCloseTo((total - 36) / 4, 0);
          // Non-primary routes remain reachable through the existing More section dialog.
          expect(await quick.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(
            (await quick.locator(':scope > a').count()) > 4,
          );
        }
        const icon = quick.locator(':scope > a').first().locator('[data-icon-name]');
        expect(
          await icon.evaluate((node) => getComputedStyle(node).getPropertyValue('--icon-mask')),
        ).toContain('/icons/figma-live/');
        const iconBox = (await icon.boundingBox())!;
        expect(iconBox.width).toBeCloseTo(24, 0);
        expect(iconBox.height).toBeCloseTo(24, 0);
        const railBox = (await quick.boundingBox())!;
        expect(railBox.height).toBeCloseTo(64, 0);
        const timelineBox = (await page.locator('[data-school-timeline]').boundingBox())!;
        expect(timelineBox.y - railBox.y - railBox.height).toBeCloseTo(24, 0);
        if (role === 'Student') {
          // Current welcome nodes531:662/364 use24px; desktop531:18 uses32px.
          await expect(page.locator('[data-school-welcome] h2')).toHaveCSS(
            'font-size',
            width < 1100 ? '24px' : '32px',
          );
        }
        const geometry = await quick.evaluate((rail) => ({
          overflowX: getComputedStyle(rail).overflowX,
          scrollbar: getComputedStyle(rail).scrollbarWidth,
          columnGap: getComputedStyle(rail).columnGap,
          top: [...rail.children].map((child) => child.getBoundingClientRect().y),
        }));
        expect(geometry.overflowX).toBe('auto');
        expect(geometry.scrollbar).toBe('none');
        expect(geometry.columnGap).toBe('12px');
        expect(new Set(geometry.top).size).toBe(1);
        const date = (await choose(page, day).boundingBox())!;
        // CalendarDay729:935 and gridI732:5559;731:938 replace the old horizontal pills.
        // The runtime keeps all seven real dates; narrow grids have four columns.
        const grid = await dates(page).evaluate((node) => ({
          width: node.getBoundingClientRect().width,
          columns: getComputedStyle(node).gridTemplateColumns.split(' ').length,
        }));
        expect(date.width).toBeGreaterThanOrEqual(68);
        expect(date.width).toBeCloseTo((grid.width - (grid.columns - 1) * 8) / grid.columns, 0);
        if (width === 390) expect(grid.columns).toBe(4);
        expect(date.height).toBeCloseTo(68, 0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        await page.evaluate(() => document.fonts.ready);
        await page.mouse.move(1, 1);
        await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
        const out = 'test-results/school-assignment-refresh/after/roles';
        await mkdir(out, { recursive: true });
        const name = `${scene}-${device}-${theme}`;
        const boxes = await page.evaluate(() => {
          const result: Record<string, { x: number; y: number; width: number; height: number }> =
            {};
          for (const [name, selector] of Object.entries({
            header: '.rx-head',
            welcome: '[data-school-welcome]',
            context: '[data-school-context]',
            metrics: '[data-school-metrics]',
            quick: '[aria-label="دسترسی سریع"]',
            timeline: '[data-school-timeline]',
            dates: '[aria-label="انتخاب روز برنامه"]',
          })) {
            const item = document.querySelector(selector);
            if (item) {
              const b = item.getBoundingClientRect();
              result[name] = { x: b.x, y: b.y, width: b.width, height: b.height };
            }
          }
          return {
            boxes: result,
            fontLoaded: document.fonts.check('400 16px Estedad'),
            documentOverflow: document.documentElement.scrollWidth > innerWidth + 1,
            theme: document.documentElement.dataset.theme,
          };
        });
        await page.screenshot({
          path: `${out}/${name}.png`,
          animations: 'disabled',
          style: '.fixture-indicator{visibility:hidden!important}',
        });
        await writeFile(
          `${out}/${name}.json`,
          JSON.stringify(
            {
              scene,
              role,
              device,
              requestedTheme: theme,
              viewport: { width, height },
              build: (await readFile('.next/BUILD_ID', 'utf8')).trim(),
              synthetic: true,
              fixture:
                'school-timeline.spec.ts seed; fixed authorized day plus current future next session',
              ...boxes,
              errors,
            },
            null,
            2,
          ),
        );
        expect(errors).toEqual([]);
        await choose(page, emptyDay).click();
        await expect(page.locator('[data-school-events]')).toContainText(
          'برای این روز برنامه‌ای ثبت نشده است',
        );
        await expect(page.locator('[data-school-events]')).toContainText(
          'روز دیگری را انتخاب کنید.',
        );
        await expect(page).toHaveURL(/\/personal\/education$/);
        await expect(choose(page, emptyDay)).toHaveAttribute('aria-pressed', 'true');
        await choose(page, day).click();
        await expect(page.locator('[data-school-events] [data-session-id]')).toHaveCount(3);
        const state = await (await request.get(fixture + '/__test__/state')).json();
        const calls = state.requests.filter(
          (r: { path: string }) => r.path === '/api/v1/academic/schedule',
        );
        expect(calls.length).toBeGreaterThanOrEqual(2);
        expect(
          calls.some(
            (r: { query: { fromUtc: string; toUtc: string } }) =>
              r.query.fromUtc === '2026-11-16T20:30:00.000Z' &&
              r.query.toUtc === '2026-11-17T20:29:59.999Z',
          ),
        ).toBe(true);
      });

test('a late day response cannot replace the latest day and a failed day is not an empty success', async ({
  page,
  context,
  request,
}) => {
  await seed(request, context);
  await page.goto('/personal/education');
  await expect(page.locator('[data-school-events] [data-session-id]')).toHaveCount(3);
  await request.post(fixture + '/__test__/fault', {
    data: {
      path: '/api/v1/academic/schedule',
      delay: 1400,
      testResponseBody: [
        {
          ...events[0],
          startUtc: emptyDay + 'T08:00:00+03:30',
          title: 'پاسخ قدیمی نباید نمایش داده شود',
        },
      ],
    },
  });
  await choose(page, emptyDay).click();
  await expect(page.locator('[data-school-events]')).toHaveAttribute('aria-busy', 'true');
  await choose(page, thirdDay).click();
  await expect(page.locator('[data-school-events]')).toContainText(
    'برای این روز برنامه‌ای ثبت نشده است',
  );
  await page.waitForTimeout(1600);
  await expect(choose(page, thirdDay)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-school-events]')).not.toContainText('پاسخ قدیمی');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/api/v1/academic/schedule', status: 503 },
  });
  // Return to an uncached day so this error exercises a foreground request.
  await choose(page, '2026-11-20').click();
  await expect(page.locator('[data-school-events] [role="alert"]')).toBeVisible();
  await expect(page.locator('[data-school-events]')).not.toContainText(
    'برای این روز برنامه‌ای ثبت نشده است',
  );
  await page
    .locator('[data-school-events]')
    .getByRole('button', { name: 'دریافت دوباره', exact: true })
    .click();
  await expect(page.locator('[data-school-events]')).toContainText(
    'برای این روز برنامه‌ای ثبت نشده است',
  );
});

test('mouse drag, trackpad and keyboard move the RTL rail without accidental navigation', async ({
  page,
  context,
  request,
}) => {
  await seed(request, context);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/education');
  const rail = page.getByRole('navigation', { name: 'دسترسی سریع', exact: true });
  await rail.scrollIntoViewIfNeeded();
  const box = (await rail.boundingBox())!;
  const y = box.y + box.height / 2;
  const rtlTrack = await rail.evaluate((element) => getComputedStyle(element).direction === 'rtl');
  const signedScroll = () =>
    rail.evaluate((el) => el.scrollLeft * (getComputedStyle(el).direction === 'rtl' ? -1 : 1));
  await page.mouse.move(box.x + (rtlTrack ? 50 : 260), y);
  await page.mouse.down();
  await page.mouse.move(box.x + (rtlTrack ? 260 : 50), y, { steps: 12 });
  await page.mouse.up();
  expect(await signedScroll()).toBeGreaterThan(100);
  await expect(page).toHaveURL(/\/personal\/education$/);
  await rail.locator('a').last().focus();
  await expect(rail.locator('a').last()).toBeInViewport();
  await rail.locator('a').first().focus();
  await expect(rail.locator('a').first()).toBeInViewport();
  await page.mouse.move(box.x + 200, y);
  await page.mouse.wheel(rtlTrack ? -160 : 160, 0);
  await expect.poll(signedScroll).toBeGreaterThan(80);
  await expect(page).toHaveURL(/\/personal\/education$/);
  const schedule = rail.locator('a[href="/personal/education/schedule"]');
  await schedule.click();
  await expect(page).toHaveURL(/\/personal\/education\/schedule$/);
});

test('context changes cancel the old day and preserve private message drafts', async ({
  page,
  context,
  request,
}) => {
  await seed(request, context, 'Teacher');
  const chat = await context.newPage();
  await chat.goto('/personal/messages/' + ids.chat);
  await chat
    .getByRole('textbox', { name: 'متن پیام', exact: true })
    .fill('پیش‌نویس مستقل از آموزشگاه');
  await page.goto('/personal/education');
  await expect(page.locator('[data-school-events] [data-session-id]')).toHaveCount(3);
  await request.post(fixture + '/__test__/fault', {
    data: {
      path: '/api/v1/academic/schedule',
      delay: 1500,
      testResponseBody: [
        { ...events[0], startUtc: emptyDay + 'T08:00:00+03:30', title: 'روز زمینه قبلی' },
      ],
    },
  });
  const requestedDay = page.waitForRequest((r) => r.url().includes('/api/v1/academic/schedule?'));
  await choose(page, emptyDay).click();
  await expect(page.locator('[data-school-events]')).toHaveAttribute(
    'data-selected-date',
    emptyDay,
  );
  await requestedDay;
  await page.getByRole('button', { name: /ماکان؛ انتخاب نقش و فضای کار$/ }).click();
  const picker = page.getByRole('dialog', { name: v6Ui.schoolPicker, exact: true });
  await expect(picker).toBeVisible();
  await picker
    .getByRole('region', { name: 'آموزشگاه سپهر', exact: true })
    .getByRole('radio', { name: /والد/ })
    .check();
  await picker.getByRole('button', { name: v6Ui.enterRole, exact: true }).click();
  await expect(page.getByRole('banner')).toContainText('والد');
  const changed = await (await context.request.get(origin + '/api/client/session')).json();
  expect(changed.context.activeRole).toBe('Parent');
  expect(changed.context.organizationId).toBe('00000000-0000-4000-8000-000000000200');
  await page.waitForTimeout(1700);
  await expect(page.getByRole('main')).not.toContainText('روز زمینه قبلی');
  await expect(chat.getByRole('textbox', { name: 'متن پیام', exact: true })).toHaveValue(
    'پیش‌نویس مستقل از آموزشگاه',
  );
});

test('long events, large text and narrow or short viewports retain every control', async ({
  page,
  context,
  request,
}) => {
  await seed(request, context);
  await request.post(fixture + '/__test__/education-case', {
    data: {
      sessions: events.map((item) => ({
        ...item,
        title:
          'شرح طولانی جلسه برای بررسی نمایش کامل متن فارسی و English file name 2026.pdf با دادهٔ معتبر آزمایشی',
        classTitle: 'عنوان بلند کلاس آموزشی برای سنجش شکست متن و ارتفاع انعطاف‌پذیر کارت',
      })),
    },
  });
  await page.addInitScript(() => localStorage.setItem('makan-reading', 'large'));
  await page.goto('/personal/education');
  for (const [width, height] of [
    [320, 420],
    [360, 640],
    [390, 844],
    [600, 700],
    [768, 900],
    [1024, 768],
    [1280, 720],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('[data-school-events] [data-session-id]')).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(
      await page
        .locator('[data-school-events] [data-session-id]')
        .first()
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    await choose(page, emptyDay).click();
    const dateGeometry = await dates(page).evaluate((rail) => ({
      rail: rail.getBoundingClientRect().height,
      rowCount: new Set(
        [...rail.querySelectorAll('button')].map((e) => e.getBoundingClientRect().top),
      ).size,
      buttons: Math.max(
        ...[...rail.querySelectorAll('button')].map((e) => e.getBoundingClientRect().height),
      ),
    }));
    // All seven dates remain visible: the approved narrow grid wraps to two rows.
    expect(dateGeometry.rail).toBeLessThanOrEqual(
      dateGeometry.buttons * dateGeometry.rowCount + 8 * (dateGeometry.rowCount - 1) + 1,
    );
    await expect(
      choose(page, emptyDay),
      `Selected date remains visible at ${width}x${height}`,
    ).toBeInViewport();
    await choose(page, day).click();
  }
});
