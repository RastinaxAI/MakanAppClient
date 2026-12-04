import { test, expect, login, fixture } from './test';
import fa from '../../src/content/locales/fa.json';

for (const width of [320, 390]) {
  test(`mobile at ${width}px has five labeled destinations and ordered inline profile links`, async ({
    page,
    context,
  }) => {
    await login(context, 'Student');
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/personal/education');
    const dock = page.locator('[data-navigation-presentation=dock]:visible');
    const labels = [fa.nav.school, fa.nav.extra, fa.nav.assistant, fa.nav.messages, fa.nav.profile];
    await expect(dock.locator('a')).toHaveText(labels);
    for (const [index, section] of [
      'education',
      'extracurricular',
      'assistant',
      'messages',
      'profile',
    ].entries()) {
      await dock.getByRole('link', { name: labels[index], exact: true }).click();
      await expect(page).toHaveURL(new RegExp('/personal/' + section + '(?:\\?|$)'));
      await expect(dock.getByRole('link', { name: labels[index], exact: true })).toHaveAttribute(
        'aria-current',
        'page',
      );
      const header = page.getByRole('banner').filter({ visible: true }).first();
      await expect(header.locator('[data-section-menu-trigger], svg.lucide-menu')).toHaveCount(0);
      await expect(page.locator('[data-navigation-presentation=dock]:visible a')).toHaveCount(5);
      if (section === 'education') {
        const shortcuts = page.locator('[data-section-navigation=school]:visible');
        await shortcuts.getByRole('link', { name: fa.sectionNav.classes, exact: true }).click();
        await expect(page).toHaveURL(/\/personal\/education\/classes$/);
        await dock.getByRole('link', { name: fa.nav.school, exact: true }).click();
        await expect(page).toHaveURL(/\/personal\/education$/);
      }
      if (section === 'extracurricular') {
        const shortcuts = page.locator('[data-section-navigation=extra]:visible');
        await shortcuts
          .getByRole('link', { name: fa.sectionNav.createRequest, exact: true })
          .click();
        await expect(page).toHaveURL(/\/personal\/extracurricular\/requests\/new\?step=details$/);
        await page.goBack();
        await expect(dock).toBeVisible();
      }
      if (section === 'assistant') {
        const composer = page.locator('form[data-ui=composer]');
        await expect(composer.locator('svg.lucide-paperclip')).toBeVisible();
        await expect(composer.locator('svg.lucide-book-open')).toBeVisible();
        await expect(header.locator('svg.lucide-history')).toBeVisible();
      }
    }
    const shortcuts = page.locator('[data-section-navigation=account]:visible');
    const order = await shortcuts
      .locator('[data-menu-item]')
      .evaluateAll((rows) => rows.map((row) => row.getAttribute('data-menu-item')));
    expect(order).toContain('editProfile');
    await shortcuts.locator('[data-menu-item=editProfile]').click();
    await expect(page).toHaveURL(/\/personal\/profile\/edit$/);
    await expect(dock.locator('a')).toHaveText(labels);
    expect(
      await shortcuts
        .locator('[data-menu-item]')
        .evaluateAll((rows) => rows.map((row) => row.getAttribute('data-menu-item'))),
    ).toEqual(order);
    await page.screenshot({ path: test.info().outputPath(`profile-edit-${width}.png`) });
    await dock.getByRole('link', { name: fa.nav.profile, exact: true }).click();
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
}

test('mobile school shortcuts open classes directly for the selected role', async ({
  page,
  context,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal/education');
  const school = page.locator('[data-section-navigation=school]:visible');
  await expect(school.getByRole('link', { name: fa.sectionNav.schoolHome })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(school.getByRole('link', { name: fa.sectionNav.createClass })).toHaveCount(0);
  await school.getByRole('link', { name: fa.sectionNav.classes }).click();
  await expect(page).toHaveURL(/\/education\/classes$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const classes = page.locator('[data-v5-scene]').filter({ has: page.locator('[data-page-lead]') });
  await expect(classes.locator('[data-page-lead]')).toBeVisible();
  await expect(classes.locator('header [data-section-menu-trigger]')).toHaveCount(0);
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
  test(`mobile school shortcuts expose ${role}'s authorized school destinations`, async ({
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
    const school = page.locator('[data-section-navigation=school]:visible');
    await expect(
      school.getByRole('link', { name: fa.sectionNav[destination], exact: true }),
    ).toBeVisible();
    if (role !== 'Manager')
      await expect(
        school.getByRole('link', { name: fa.sectionNav.schoolSettings, exact: true }),
      ).toHaveCount(0);
    await school.getByRole('link', { name: fa.sectionNav[destination], exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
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
  await page
    .locator('[data-navigation-presentation=dock]:visible')
    .getByRole('link', { name: fa.nav.profile, exact: true })
    .click();
  await page
    .locator('[data-section-navigation=account]:visible [data-menu-item=editProfile]')
    .click();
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
