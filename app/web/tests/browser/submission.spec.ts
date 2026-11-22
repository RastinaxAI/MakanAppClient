import { captureExactState } from './exact-state-capture';
import { test, expect, login, ids, fixture } from './test';
test('S09 → S17 → S10 persists drafts, retains text on save failure and submits once', async ({
  page,
  context,
  request,
}) => {
  await login(context);
  await page.goto(`/personal/education/assignments/${ids.assignment}/answer`);
  await page.getByRole('button', { name: 'شروع پاسخ جدید', exact: true }).click();
  const answer = page.getByLabel('پاسخ تکلیف', { exact: true });
  await answer.fill('پاسخ ذخیره‌نشدهٔ آزمایشی');
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/draft', method: 'PATCH', status: 503 },
  });
  await page.getByRole('button', { name: 'ذخیرهٔ پاسخ', exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(answer).toHaveValue('پاسخ ذخیره‌نشدهٔ آزمایشی');
  await expect(page.getByRole('button', { name: 'بازبینی پاسخ', exact: true })).toBeDisabled();
  await page.setViewportSize({ width: 834, height: 1194 });
  await expect(answer).toHaveValue('پاسخ ذخیره‌نشدهٔ آزمایشی');
  await page.getByRole('button', { name: 'ذخیرهٔ پاسخ', exact: true }).click();
  await expect(page.getByRole('button', { name: 'بازبینی پاسخ', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'بازبینی پاسخ', exact: true }).click();
  await expect(page).toHaveURL(/\/review\?attempt=/);
  await expect(
    page.getByRole('banner').getByRole('heading', { name: 'بازبینی پاسخ تکلیف', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'بازگشت و ویرایش پاسخ', exact: true }).click();
  await expect(answer).toHaveValue('پاسخ ذخیره‌نشدهٔ آزمایشی');
  await page.getByRole('button', { name: 'بازبینی پاسخ', exact: true }).click();
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/submit', method: 'POST', status: 503 },
  });
  await page.getByRole('button', { name: 'تحویل نهایی تکلیف', exact: true }).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/\/review\?attempt=/);
  await expect(page.getByRole('heading', { name: 'تکلیف تحویل داده شد' })).toHaveCount(0);
  await request.post(fixture + '/__test__/fault', {
    data: { path: '/submit', method: 'POST', delay: 400 },
  });
  const post = page.waitForRequest((r) => r.url().endsWith('/submit') && r.method() === 'POST');
  await page.getByRole('button', { name: 'تحویل نهایی تکلیف', exact: true }).click();
  await post;
  await expect(page.getByRole('button', { name: /در حال بررسی و تحویل/ })).toBeDisabled();
  await expect(
    page.getByRole('heading', { name: 'تکلیف تحویل داده شد', exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/receipt\?attempt=/);
  await captureExactState(page, ['MK-145']);

  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'تکلیف تحویل داده شد', exact: true }),
  ).toBeVisible();
  await expect(page.locator('body')).not.toContainText('PRIVATE EVALUATOR NOTE');
  const state = await (await request.get(fixture + '/__test__/state')).json();
  expect(
    state.requests.filter(
      (r: { path: string; method: string }) => r.path.endsWith('/submit') && r.method === 'POST',
    ),
  ).toHaveLength(2);
});
test('a receipt deep link cannot announce success before actual submission', async ({
  page,
  context,
}) => {
  await login(context);
  await page.goto(`/personal/education/assignments/${ids.assignment}/answer`);
  await page.getByRole('button', { name: 'شروع پاسخ جدید', exact: true }).click();
  await expect(page).toHaveURL(/\/answer\?attempt=/);
  await page.goto(
    `/personal/education/assignments/${ids.assignment}/receipt?attempt=${ids.attempt}`,
  );
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'هنوز توسط سرویس تأیید نشده',
  );
  await expect(page.getByRole('heading', { name: 'تکلیف تحویل داده شد' })).toHaveCount(0);
});
test('unsaved draft survives reload and cancelled link navigation', async ({ page, context }) => {
  await login(context);
  await page.goto(`/personal/education/assignments/${ids.assignment}/answer`);
  await page.getByRole('button', { name: 'شروع پاسخ جدید', exact: true }).click();
  const answer = page.getByLabel('پاسخ تکلیف', { exact: true });
  await answer.fill('پیش‌نویس خصوصی من');
  await page.getByRole('banner').locator(':is(a,button)[aria-label="بازگشت"]:visible').click();
  await page.getByRole('dialog').getByRole('button', { name: 'ادامه ویرایش', exact: true }).click();
  await expect(answer).toHaveValue('پیش‌نویس خصوصی من');
  page.once('dialog', (d) => d.accept());
  await page.reload();
  await expect(answer).toHaveValue('پیش‌نویس خصوصی من');
});

for (const theme of ['light', 'dark'])
  test(`assignment and response layout ${theme}: readable metadata, one header and accessible draft actions at mobile/tablet/desktop widths`, async ({
    page,
    context,
    request,
  }) => {
    await request.post(fixture + '/__test__/design');
    await context.addInitScript((value) => localStorage.setItem('makan-theme', value), theme);
    await login(context);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/personal/education/assignments/' + ids.assignment);
    const detail = page.locator('[data-assignment-detail]');
    await expect(detail).toBeVisible();
    await expect(detail).toContainText('مهلت تحویل');
    await expect(detail).toContainText('حداکثر دفعات تحویل');
    for (const width of [320, 390, 834, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      const { statement, actions } = await detail.evaluate((root) => ({
        statement: root
          .querySelector('[data-assignment-statement]')!
          .getBoundingClientRect()
          .toJSON(),
        actions: root.querySelector('[data-assignment-actions]')!.getBoundingClientRect().toJSON(),
      }));
      if (width === 1440) {
        expect(Math.abs(statement.y - actions.y)).toBeLessThan(1);
        expect(actions.width).toBe(280);
        expect(statement.width).toBeGreaterThan(600);
      } else expect(actions.y).toBeGreaterThanOrEqual(statement.y + statement.height + 15);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(
      detail.getByRole('link', { name: 'مشاهده و پاسخ به تکلیف', exact: true }),
    ).toBeVisible();
    await detail.getByRole('link', { name: 'مشاهده و پاسخ به تکلیف', exact: true }).click();
    const start = page.locator('[data-submission-start]');
    await expect(start).toBeVisible();
    await start.getByRole('button', { name: 'شروع پاسخ جدید', exact: true }).click();
    const editor = page.locator('[data-submission-editor]');
    const answer = page.getByRole('textbox', { name: 'پاسخ تکلیف', exact: true });
    const draft =
      'پاسخ چندخطی من\nتوضیح گام اول و گام دوم\n' +
      'نام‌بلندبدونفاصله'.repeat(10) +
      '\nMakanApp-assignment-notes.pdf';
    await answer.fill(draft);
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [834, 1112],
      [1440, 1000],
      [390, 480],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(answer).toHaveValue(draft);
      const geometry = await answer.evaluate((el) => ({
        width: el.clientWidth,
        height: el.clientHeight,
        line: parseFloat(getComputedStyle(el).lineHeight),
        size: parseFloat(getComputedStyle(el).fontSize),
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      }));
      expect(geometry.width).toBeGreaterThan(160);
      expect(geometry.height).toBeGreaterThanOrEqual(220);
      expect(geometry.line / geometry.size).toBeGreaterThanOrEqual(1.8);
      expect(geometry.overflow).toBe(false);
      const visibleHeadings = await page
        .getByRole('heading', { level: 1 })
        .evaluateAll((nodes) =>
          nodes
            .filter(
              (node) =>
                node.getBoundingClientRect().height > 0 &&
                getComputedStyle(node).display !== 'none',
            )
            .map((node) => node.textContent),
        );
      expect(visibleHeadings).toEqual(['پاسخ تکلیف']);
      if (width === 1440) expect((await editor.boundingBox())!.width).toBeGreaterThan(600);
      const save = page.getByRole('button', { name: 'ذخیرهٔ پاسخ', exact: true });
      await save.scrollIntoViewIfNeeded();
      await expect(save).toBeInViewport();
      await expect(page.getByRole('button', { name: 'بازبینی پاسخ', exact: true })).toBeDisabled();
    }
    const summary = page.locator('[data-submission-workspace] summary');
    await summary.click();
    await expect(
      page.getByRole('complementary', { name: 'اطلاعات تکلیف', exact: true }),
    ).toContainText('کلاس ریاضی');
    await summary.click();
    await expect(answer).toHaveValue(draft);
    await page.getByRole('button', { name: 'ذخیرهٔ پاسخ', exact: true }).click();
    await expect(page.getByRole('button', { name: 'بازبینی پاسخ', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'بازبینی پاسخ', exact: true }).click();
    await expect(page.locator('[data-submission-workspace]')).toHaveAttribute(
      'data-stage',
      'review',
    );
    await expect(editor).toContainText('MakanApp-assignment-notes.pdf');
    const calls = (await (await request.get(fixture + '/__test__/state')).json()).requests;
    expect(
      calls.filter(
        (row: { method: string; path: string }) =>
          row.method === 'POST' && row.path.endsWith('/submit'),
      ),
    ).toHaveLength(0);
  });
