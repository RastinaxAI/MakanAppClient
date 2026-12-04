import { test, expect, login, fixture } from './test';
import fa from '../../src/content/locales/fa.json';

test('mobile section menus use the leading Figma slot and profile theme persists on reload', async ({
  page,
  context,
}) => {
  await login(context, 'Student');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const section of ['education', 'extracurricular', 'assistant', 'profile']) {
    await page.goto('/personal/' + section);
    const header = page.getByRole('banner').filter({ visible: true }).first();
    const menu =
      section === 'assistant'
        ? header.getByRole('button', { name: 'نمایش تاریخچه و منابع' })
        : header.locator('[data-section-menu-trigger]');
    await expect(menu).toBeVisible();
    await expect(async () => {
      const box = (await menu.boundingBox())!;
      expect(Math.abs(box.x - 338)).toBeLessThan(2);
      expect(Math.abs(box.y - 8)).toBeLessThan(2);
      expect(box.width).toBe(44);
    }).toPass();
  }
  const toggle = page.getByRole('button', { name: fa.client.darkMode, exact: true });
  const next = (await toggle.getAttribute('aria-pressed')) === 'true' ? 'light' : 'dark';
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', next);
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', String(next === 'dark'));
  await page.setViewportSize({ width: 820, height: 1024 });
  await expect(
    page.getByRole('banner').getByRole('link', { name: fa.sectionNav.editProfile }),
  ).toHaveAttribute('href', '/personal/profile/edit');
});

test('the mobile section sheet follows the selected school role and restores focus', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/education');
  const trigger = page.locator('header:visible [data-section-menu-trigger]');
  await trigger.click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('link', { name: fa.sectionNav.schoolHome })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(sheet.getByRole('link', { name: fa.sectionNav.createClass })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await sheet.getByRole('link', { name: fa.sectionNav.classes }).click();
  await expect(page).toHaveURL(/\/education\/classes$/);
  await expect(sheet).toHaveCount(0);
  const classes = page.locator('[data-v5-scene]').filter({ has: page.locator('[data-page-lead]') });
  await expect(classes.locator('[data-page-lead]')).toBeVisible();
  await classes.locator('header [data-section-menu-trigger]:visible').click();
  await expect(sheet.locator('[aria-current=page]')).toHaveText(fa.sectionNav.classes);
});
test('desktop and tablet context destinations remain independent when changing primary tabs', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Teacher');
  for (const width of [820, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto('/personal/education');
    const nav = page.locator('[data-navigation-presentation=sidebar]');
    const school = page.locator('[data-client-context-panel=school]');
    await expect(school.getByRole('link', { name: fa.sectionNav.evaluate })).toBeVisible();
    await expect(school.getByRole('link', { name: fa.sectionNav.createClass })).toHaveCount(0);
    await nav.getByRole('link', { name: fa.nav.extra, exact: true }).click();
    await expect(page).toHaveURL(/\/personal\/extracurricular$/);
    await nav.getByRole('link', { name: fa.nav.profile, exact: true }).click();
    await expect(page).toHaveURL(/\/personal\/profile$/);
    await page
      .locator('[data-client-context-panel=account]')
      .getByRole('link', { name: fa.sectionNav.settings, exact: true })
      .click();
    await expect(page).toHaveURL(/\/personal\/settings$/);
    await nav.getByRole('link', { name: fa.nav.school, exact: true }).click();
    await expect(page).toHaveURL(/\/personal\/education$/);
  }
});

for (const [role, destination] of [
  ['Teacher', 'evaluate'],
  ['Parent', 'child'],
  ['Manager', 'schoolSettings'],
] as const) {
  test(`mobile section menu exposes ${role}'s authorized school destinations`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await login(context, role);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/education');
    if (role === 'Parent')
      await expect(
        page.locator('[data-parent-children], [data-school-role-overview]').first(),
      ).toBeVisible();
    await page.locator('header:visible [data-section-menu-trigger]').click();
    const sheet = page.getByRole('dialog');
    await expect(
      sheet.getByRole('link', { name: fa.sectionNav[destination], exact: true }),
    ).toBeVisible();
    if (role !== 'Manager')
      await expect(
        sheet.getByRole('link', { name: fa.sectionNav.schoolSettings, exact: true }),
      ).toHaveCount(0);
    await sheet.getByRole('link', { name: fa.sectionNav[destination], exact: true }).click();
    await expect(sheet).toHaveCount(0);
    await expect(page).toHaveURL(
      role === 'Teacher'
        ? /education\/evaluations$/
        : role === 'Parent'
          ? /education\?view=children$/
          : /education\/settings$/,
    );
  });
}
test('a live exam has the full question column even when a previous attempt is on record', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/assessments');
  await login(context, 'Student');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/education/exams/00000000-0000-4000-8000-000000000006');
  await page.getByRole('button', { name: 'شروع آزمون', exact: true }).click();
  const room = page.locator('[data-exam-room]');
  await expect(room).toBeVisible();
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const main = page.locator('main');
    const [mainBox, examBox] = await Promise.all([main.boundingBox(), room.boundingBox()]);
    expect(Math.abs(mainBox!.width - examBox!.width)).toBeLessThan(2);
    await expect(room.getByRole('timer')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('read-only access opens directly and its profile menu is available on mobile', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/workspaces?view=access');
  await expect(page.locator('[data-school-context-picker]')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.locator('header:visible [data-section-menu-trigger]').click();
  const sheet = page.getByRole('dialog');
  await expect(
    sheet.getByRole('link', { name: fa.sectionNav.access, exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await sheet.getByRole('link', { name: fa.sectionNav.editProfile, exact: true }).click();
  await expect(page).toHaveURL(/\/personal\/profile\/edit$/);
});
test('class manager opens local role and selects a real membership for transfer through the section menu', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/personal-class', {
    data: { exactV5Members: true, v6Spaces: true },
  });
  await login(context, 'Personal', false);
  await page.setViewportSize({ width: 820, height: 1024 });
  const base = '/personal/extracurricular/classes/00000000-0000-4000-8000-000000001800';
  await page.goto(base);
  const panel = page.locator('[data-client-context-panel=extra]');
  await panel.getByRole('link', { name: fa.sectionNav.classRole, exact: true }).click();
  await expect(page).toHaveURL(/view=role$/);
  await expect(page.locator('[data-page-lead]')).toContainText(fa.sectionNav.classRole);
  await panel.getByRole('link', { name: fa.sectionNav.transfer, exact: true }).click();
  await expect(page).toHaveURL(/members\?view=transfer$/);
  const targets = page.locator('input[name="target"][type=radio]');
  await expect(targets.first()).toBeVisible();
  const send = page.locator('footer button[type=submit]');
  await expect(send).toBeDisabled();
  await targets.first().check();
  await expect(send).toBeEnabled();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
