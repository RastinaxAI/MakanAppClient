import type { Page, TestInfo } from '@playwright/test';
import { parentChildButton } from './parent-controls';
import { expect, fixture, ids, login, settleLayout, test } from './test';

const school = '/personal/education';
const menuLabel = 'بخش‌های آموزشگاه';
const header = (page: Page) => page.locator('main header[data-web-page-header="page"]');
const menuButton = (page: Page) => header(page).getByRole('button', { name: menuLabel });
const rail = (page: Page) => page.getByRole('navigation', { name: 'دسترسی سریع', exact: true });

async function openMenu(page: Page) {
  await menuButton(page).click();
  const menu = page.getByRole('dialog').getByRole('navigation', { name: menuLabel });
  await expect(menu).toBeVisible();
  return menu;
}

async function capture(page: Page, info: TestInfo, name: string) {
  await settleLayout(page.locator('body'));
  await page.screenshot({ path: info.outputPath(name + '.png'), animations: 'disabled' });
}

for (const width of [320, 390]) {
  test(`school menu and RTL shortcuts at ${width}px keep focus, scroll and rank after successful visits`, async ({
    page,
    context,
    request,
  }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await request.post(fixture + '/__test__/design');
    await request.post(fixture + '/__test__/education-case', {
      data: {
        dashboards: {
          Student: {
            dataAsOfUtc: new Date().toISOString(),
            pendingAssignmentCount: 2,
            nextSession: {
              sessionId: ids.class,
              classId: ids.class,
              title: 'کارگاه منظومهٔ شمسی',
              classTitle: 'علوم تجربی',
              startUtc: new Date(Date.now() + 3600000).toISOString(),
              endUtc: new Date(Date.now() + 7200000).toISOString(),
              status: 'Scheduled',
            },
          },
        },
      },
    });
    await login(context, 'Student');
    await page.goto(school);
    const cards = rail(page).getByRole('link');
    const hrefs = () =>
      cards.evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    const initial = [
      '/classes',
      '/assignments',
      '/exams',
      '/schedule',
      '/resources',
      '/reports',
    ].map((suffix) => school + suffix);
    await expect.poll(hrefs).toEqual(initial);
    await expect(rail(page)).toHaveCSS('direction', 'rtl');
    await expect(page.locator('main [data-section-navigation="school"]')).toHaveCount(0);
    const firstGeometry = await rail(page).evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      const boxes = [...node.querySelectorAll('a')].map((link) => link.getBoundingClientRect());
      return {
        alignedRight: Math.abs(boxes[0].right - bounds.right) < 1,
        hasPeek: boxes.some((box) => box.left < bounds.left && box.right > bounds.left),
        width: boxes[0].width,
        height: boxes[0].height,
        viewportOverflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    expect(firstGeometry).toEqual({
      alignedRight: true,
      hasPeek: true,
      width: 102,
      height: 86,
      viewportOverflow: false,
    });
    await capture(page, info, 'student-home');
    await rail(page).hover();
    await page.mouse.wheel(-1800, 0);
    await expect.poll(() => rail(page).evaluate((node) => node.scrollLeft)).toBeLessThan(0);
    await expect(cards.last()).toBeInViewport({ ratio: 0.99 });

    const homeTrigger = await menuButton(page).boundingBox();
    let menu = await openMenu(page);
    await expect(menu.getByRole('link', { name: 'خانهٔ آموزشگاه', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(menu.locator(`a[href="${school}/settings"]`)).toHaveCount(0);
    await capture(page, info, 'student-menu');
    await page.keyboard.press('Escape');
    await expect(menuButton(page)).toBeFocused();
    menu = await openMenu(page);
    await menu.locator(`a[href="${school}/classes"]`).click();
    await expect(page).toHaveURL(school + '/classes');
    await expect(menuButton(page)).toBeVisible();
    expect(await menuButton(page).boundingBox()).toEqual(homeTrigger);
    await expect(
      page.locator('[data-navigation-presentation="dock"]').getByRole('link'),
    ).toHaveCount(5);
    await capture(page, info, 'student-classes');
    menu = await openMenu(page);
    await expect(menu.locator(`a[href="${school}/classes"]`)).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.getByRole('dialog').getByRole('button', { name: 'بستن', exact: true }).click();
    await expect(menuButton(page)).toBeFocused();

    const goBack = async () => {
      await header(page).getByRole('link', { name: 'بازگشت', exact: true }).click();
      await expect(page).toHaveURL(school);
      await expect(rail(page)).toBeVisible();
    };
    await goBack();
    for (const [source, suffix] of [
      ['menu', '/assignments'],
      ['rail', '/assignments'],
      ['rail', '/exams'],
    ] as const) {
      const nav = source === 'menu' ? await openMenu(page) : rail(page);
      await nav.locator(`a[href="${school}${suffix}"]`).click();
      await expect(page).toHaveURL(school + suffix);
      await goBack();
    }
    await expect(cards.first()).toHaveAttribute('href', school + '/assignments');
    await rail(page).locator(`a[href="${school}/exams"]`).click();
    await expect(page).toHaveURL(school + '/exams');
    await goBack();
    await expect(cards.first()).toHaveAttribute('href', school + '/exams');
    const uses = await page.evaluate((root) => {
      const key = Object.keys(localStorage).find((key) =>
        key.startsWith('makan:school-shortcuts:'),
      )!;
      const history = JSON.parse(localStorage.getItem(key)!);
      return ['/classes', '/assignments', '/exams', '/reports'].map(
        (suffix) => history[root + suffix]?.count ?? 0,
      );
    }, school);
    expect(uses).toEqual([1, 2, 2, 0]);
    await page.reload();
    await expect(cards.first()).toHaveAttribute('href', school + '/exams');
    await page.evaluate((root) => {
      const key = Object.keys(localStorage).find((key) =>
        key.startsWith('makan:school-shortcuts:'),
      )!;
      localStorage.setItem(
        key,
        JSON.stringify(
          Object.fromEntries(
            ['/exams', '/assignments', '/classes'].map((suffix) => [
              root + suffix,
              { count: 2, lastUsed: 1 },
            ]),
          ),
        ),
      );
    }, school);
    await page.reload();
    await expect.poll(hrefs).toEqual(initial);
  });

  test(`school usage is separate for two child profiles of the same parent at ${width}px`, async ({
    page,
    context,
    request,
  }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await request.post(fixture + '/__test__/parent-case', { data: {} });
    await login(context, 'Parent');
    async function selectChild(id: string) {
      await page.goto(school + '?view=children');
      await parentChildButton(page, id).click();
      await expect(page).not.toHaveURL(/view=children/);
      await page.goto(school);
      await expect(rail(page)).toBeVisible();
    }
    const first = '00000000-0000-4000-8000-000000000501';
    const second = '00000000-0000-4000-8000-000000000502';
    const firstHref = () => rail(page).getByRole('link').first();
    await selectChild(first);
    await expect(firstHref()).toHaveAttribute('href', school + '?view=children');
    await capture(page, info, 'parent-home');
    await rail(page).locator(`a[href="${school}/reports"]`).click();
    await expect(page).toHaveURL(school + '/reports');
    await header(page).getByRole('link', { name: 'بازگشت', exact: true }).click();
    await expect(firstHref()).toHaveAttribute('href', school + '/reports');
    await selectChild(second);
    await expect(firstHref()).toHaveAttribute('href', school + '?view=children');
    await page.reload();
    await expect(firstHref()).toHaveAttribute('href', school + '?view=children');
    await selectChild(first);
    await expect(firstHref()).toHaveAttribute('href', school + '/reports');
  });
}

for (const [role, suffixes] of [
  [
    'Teacher',
    [
      '/evaluations',
      '/classes',
      '/schedule?view=attendance',
      '/schedule',
      '/content?kind=Lesson',
      '/content?kind=Exam',
    ],
  ],
  ['Manager', ['/members', '/periods', '/reports', '/settings', '/official-spaces']],
] as const) {
  test(`mobile ${role} shortcuts follow the Figma role order`, async ({
    page,
    context,
    request,
  }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await request.post(fixture + '/__test__/design');
    await login(context, role);
    await page.goto(school);
    await expect
      .poll(() =>
        rail(page)
          .getByRole('link')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))),
      )
      .toEqual(suffixes.map((suffix) => school + suffix));
    await capture(page, info, role.toLowerCase() + '-home');
    if (role === 'Manager') {
      await page.setViewportSize({ width: 1440, height: 960 });
      await expect(page.locator('[data-section-navigation="school"]')).toBeVisible();
      await expect(menuButton(page)).toHaveCount(0);
    }
  });
}

for (const width of [320, 390]) {
  test(`the RTL sign-in UI sends a normalized left-aligned tel field at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/enter');
    const phone = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
    await expect(phone).toHaveAttribute('type', 'tel');
    await expect(phone).toHaveAttribute('dir', 'ltr');
    await expect(phone).toHaveCSS('text-align', 'left');
    await expect(page.locator('label[for="phone-number"]')).toHaveCSS('direction', 'rtl');
    await capture(page, info, 'sign-in');
    await phone.fill('۰۹۱۲');
    await expect(page.locator('#identifier-error')).toHaveCSS('direction', 'rtl');
    await phone.fill('۰۹۱۲۰۰۰۰۱۰۱');
    const challenge = page.waitForRequest(
      (entry) => new URL(entry.url()).pathname === '/api/client/auth/challenge',
    );
    await page.getByRole('button', { name: 'دریافت کد تأیید', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'کد شش‌رقمی', exact: true })).toBeVisible();
    expect((await challenge).postDataJSON().phoneNumber).toBe('09120000101');
  });
}
