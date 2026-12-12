import { test, expect, login, settleLayout } from './test';
import { text_69c1e5b1fe20, text_a2af9c4ab7db } from '../../src/content/fa';
import fa from '../../src/content/locales/fa.json';

for (const theme of ['light', 'dark']) {
  test(`approved school filters ${theme}: reference alignment and spacing survive resize and large reading`, async ({
    page,
    context,
  }, info) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context, 'Student');
    for (const kind of ['assignments', 'exams']) {
      await page.goto(`/personal/education/${kind}`);
      const list = page.locator(`[data-student-activities="${kind}"]`);
      const rail = list.getByRole('group', { name: fa.school.activityFilter, exact: true });
      await expect(rail).toBeVisible();
      // ORG-09 and ORG-13 rows use the activity initial from each real record.
      const avatar = list.locator('article [aria-hidden=true]').first();
      await expect(avatar).toBeVisible();
      await expect(avatar).toHaveCSS(
        'color',
        theme === 'light' ? 'rgb(24, 92, 177)' : 'rgb(154, 200, 255)',
      );
      expect((await avatar.boundingBox())!.width).toBe(40);
      expect((await avatar.boundingBox())!.height).toBe(40);
      const selected = rail.getByRole('button', { name: fa.school.activityCompleted, exact: true });
      await selected.click();
      for (const [width, height] of [
        [1440, 1000],
        [834, 1112],
        [390, 844],
        [320, 844],
      ]) {
        await page.setViewportSize({ width, height });
        await settleLayout(list);
        const heading = (await list.locator('[data-page-lead]').boundingBox())!;
        const bounds = (await rail.boundingBox())!;
        const buttons = await rail.getByRole('button').evaluateAll((nodes) =>
          nodes.map((node) => {
            const r = node.getBoundingClientRect();
            return { x: r.x, y: r.y, height: r.height };
          }),
        );
        // Native SCH03/04: the chip paint starts16px below the heading and at its left edge.
        // Each40px painted chip retains its separate44px interaction target.
        expect(Math.abs(Math.min(...buttons.map((b) => b.x)) - heading.x)).toBeLessThan(1);
        expect(Math.abs(bounds.y + 2 - (heading.y + heading.height) - 16)).toBeLessThan(1);
        expect(buttons.every((b) => b.height >= 44)).toBe(true);
        await expect(selected).toHaveAttribute('aria-pressed', 'true');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        await page.screenshot({ path: info.outputPath(`${kind}-${width}.png`) });
      }
      await page.evaluate(() => {
        document.documentElement.dataset.reading = 'large';
      });
      await page.setViewportSize({ width: 320, height: 420 });
      await settleLayout(list);
      for (const button of await rail.getByRole('button').all()) {
        await button.focus();
        await expect
          .poll(async () => {
            const b = (await button.boundingBox())!,
              r = (await rail.boundingBox())!;
            return b.x >= r.x - 1 && b.x + b.width <= r.x + r.width + 1;
          })
          .toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.evaluate(() => {
        delete document.documentElement.dataset.reading;
      });
    }
  });
}

for (const theme of ['light', 'dark']) {
  test(`Phase01 ${theme}: shared field boundary, hover and keyboard focus keep real form semantics`, async ({
    page,
    context,
  }) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.goto('/enter');
    const field = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
    await expect(field).toBeVisible();
    await field.fill('09120000101');
    await expect(field).toHaveValue('9120000101');
    const phone = page.locator('[data-ui="phone-field"]');
    await expect(phone).toHaveCSS(
      'border-top-color',
      theme === 'light' ? 'rgb(122, 136, 155)' : 'rgb(113, 134, 155)',
    );
    const action = page.getByRole('button', { name: 'دریافت کد تأیید', exact: true });
    await action.hover();
    await expect(action).toHaveCSS(
      'background-color',
      theme === 'light' ? 'rgb(0, 89, 187)' : 'rgb(168, 207, 255)',
    );
    await page.mouse.move(1, 1);
    await field.press('Tab');
    await expect(
      page
        .getByRole('button', { name: /شرایط استفاده و حریم خصوصی/ })
        .and(page.locator('[data-auth-policy]')),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(action).toBeFocused();
    expect(
      await action.evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth)),
    ).toBeGreaterThanOrEqual(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(
      false,
    );
    // Draft entry and inspecting the control must not submit the phone number.
    await expect(page).toHaveURL(/\/enter$/);
  });
}

for (const theme of ['light', 'dark']) {
  test(`approved controls ${theme}: large reading keeps multiline button rows separated`, async ({
    page,
    context,
  }, info) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/enter');
    const action = page.locator('button[type="submit"]');
    await settleLayout(action);
    await action.evaluate((node) => {
      document.documentElement.dataset.reading = 'large';
      node.style.width = '176px';
      node.textContent = 'درخواست بررسی و راه‌اندازی آموزشگاه';
    });
    await page.screenshot({ path: info.outputPath('large-reading-button.png'), fullPage: true });
    await expect(action).toHaveCSS('font-size', '30px');
    await expect(action).toHaveCSS('line-height', '56px');
    const lineRects = await action.evaluate((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return [...range.getClientRects()].map((r) => ({ top: r.top, bottom: r.bottom }));
    });
    for (let i = 1; i < lineRects.length; i++)
      expect(lineRects[i].top).toBeGreaterThanOrEqual(lineRects[i - 1].bottom);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });

  test(`approved controls ${theme}: a real long-label button wraps to 78px without changing the 50px minimum`, async ({
    page,
    context,
  }, info) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/enter');
    const action = page.locator('button[type="submit"]');
    await settleLayout(action);
    expect((await action.boundingBox())!.height).toBe(50);
    // Controlled content probe on the actual shared Button/CSS, not a copied test component.
    await action.evaluate((node) => {
      node.style.width = '176px';
      node.textContent = 'درخواست بررسی و راه‌اندازی آموزشگاه';
    });
    expect((await action.boundingBox())!.width).toBe(176);
    expect((await action.boundingBox())!.height).toBe(78);
    await page.keyboard.press('Tab');
    await action.focus();
    await expect(action).toHaveCSS('outline-width', '2px');
    await expect(action).toHaveCSS('outline-offset', '3px');
    await page.screenshot({ path: info.outputPath('long-label-focus.png') });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });

  test(`approved controls ${theme}: pending auth keeps its label, blocks duplicate submission and retains input after failure`, async ({
    page,
    context,
  }, info) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    let release = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let challenges = 0;
    await page.route('**/api/client/auth/challenge', async (route) => {
      challenges++;
      await gate;
      await route.fulfill({
        status: 503,
        contentType: 'application/problem+json',
        body: JSON.stringify({
          status: 503,
          code: 'SERVICE_UNAVAILABLE',
          traceId: 'isolated-control-feedback',
        }),
      });
    });
    try {
      await page.goto('/enter');
      const phone = page.getByRole('textbox', { name: 'شماره همراه', exact: true });
      await phone.fill('09120000101');
      const action = page.getByRole('button', { name: 'دریافت کد تأیید', exact: true });
      await action.click();
      await expect(action).toHaveAttribute('aria-busy', 'true');
      await expect(action).toBeDisabled();
      await expect(action).toHaveCSS('opacity', '1');
      await expect(action).toHaveCSS(
        'background-color',
        theme === 'light' ? 'rgb(0, 108, 224)' : 'rgb(135, 190, 255)',
      );
      await expect(action).toHaveAccessibleName('دریافت کد تأیید');
      await page.locator('form').evaluate((form: HTMLFormElement) => {
        form.requestSubmit();
        form.requestSubmit();
      });
      expect(challenges).toBe(1);
      const loader = action.locator('svg');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(loader).toHaveCSS('animation-name', 'none');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.evaluate(() => {
        document.documentElement.dataset.motion = 'reduce';
      });
      await expect(loader).toHaveCSS('animation-name', 'none');
      await page.screenshot({ path: info.outputPath('pending-auth.png') });
      release();
      await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
      await expect(phone).toHaveValue('9120000101');
      await expect(action).toBeEnabled();
      expect(challenges).toBe(1);
    } finally {
      release();
    }
  });

  test(`approved controls ${theme}: a filled profile field keeps value and helper associations through pending and error`, async ({
    page,
    context,
  }, info) => {
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/profile/edit');
    const field = page.getByRole('textbox', { name: text_69c1e5b1fe20, exact: true });
    await field.fill('نام فارسی / mixed 123');
    await settleLayout(field);
    expect((await field.boundingBox())!.height).toBe(56);
    await field.hover();
    await expect(field).toHaveCSS(
      'background-color',
      theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(24, 36, 49)',
    );
    await field.focus();
    await expect(field).toHaveCSS('outline-style', 'none');
    let release = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let writes = 0;
    await page.route('**/api/client/backend/api/v1/me/profile', async (route) => {
      if (route.request().method() !== 'PATCH') return route.continue();
      writes++;
      await gate;
      await route.fulfill({
        status: 503,
        contentType: 'application/problem+json',
        body: JSON.stringify({
          status: 503,
          code: 'SERVICE_UNAVAILABLE',
          traceId: 'isolated-profile-feedback',
        }),
      });
    });
    try {
      const save = page.getByRole('button', { name: text_a2af9c4ab7db, exact: true });
      await save.click();
      await expect(save).toHaveAttribute('aria-busy', 'true');
      await expect(field).toBeDisabled();
      await expect(field).toHaveValue('نام فارسی / mixed 123');
      await expect(field).toHaveCSS('opacity', '0.55');
      const label = page.locator(`label[for="${await field.getAttribute('id')}"]`);
      await expect(label).toHaveCSS('opacity', '0.55');
      await page.screenshot({ path: info.outputPath('pending-profile.png') });
      release();
      await expect(save).toBeEnabled();
      await expect(field).toBeEnabled();
      await expect(field).toHaveValue('نام فارسی / mixed 123');
      expect(writes).toBe(1);
      await expect(page).toHaveURL(/\/personal\/profile\/edit$/);
    } finally {
      release();
    }
  });
}

test('Phase01 saved reduced motion covers pseudo-elements and scrolling independently of OS preference', async ({
  page,
  context,
}) => {
  await context.addInitScript(() => localStorage.setItem('makan-motion', 'reduce'));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await login(context);
  await page.goto('/personal/profile');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
  await page.addStyleTag({
    content:
      '@keyframes audit-probe {from{opacity:.5}to{opacity:1}} .phase01-motion-probe::before{content:"";animation:audit-probe 10s infinite;transition:opacity 10s;scroll-behavior:smooth}',
  });
  await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.className = 'phase01-motion-probe';
    probe.setAttribute('aria-hidden', 'true');
    document.body.append(probe);
  });
  const style = await page.locator('.phase01-motion-probe').evaluate((el) => {
    const s = getComputedStyle(el, '::before');
    return { animation: s.animationName, duration: s.transitionDuration, scroll: s.scrollBehavior };
  });
  expect(style).toEqual({ animation: 'none', duration: '0s', scroll: 'auto' });
});
