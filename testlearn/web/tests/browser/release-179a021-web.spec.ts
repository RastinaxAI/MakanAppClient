import { expect, fixture, ids, login, test } from './test';
import fa from '../../src/content/locales/fa.json';

const api = '/api/client/backend/api/v1';

test('inbox search survives reload and returns to the selected inbox filter', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/design');
  await login(context, 'Student', false);
  await page.setViewportSize({ width: 390, height: 844 });
  const inbox = '/personal/messages?filter=Direct&list=1';
  await page.goto(inbox);
  await expect(
    page.locator('[data-chat-list]').getByText('مریم رضایی', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'گزینه‌های پیام‌رسان', exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('link', { name: 'در گفتگوها بگرد', exact: true })
    .click();
  const search = page.getByRole('searchbox', { name: 'در گفتگوها بگرد', exact: true });
  await search.fill('مریم');
  await search.press('Enter');
  await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'مریم');
  await page.reload();
  await expect(search).toHaveValue('مریم');
  await page.getByRole('link', { name: 'بازگشت', exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname + url.search === inbox);
  await expect(page.locator('[data-filter-key=Direct]')).toHaveAttribute('aria-pressed', 'true');
});

test('manager previews CSV through the app proxy and only imports after confirmation', async ({
  context,
  page,
  request,
}) => {
  await login(context, 'Manager');
  await page.goto('/personal/education/people');
  await page.getByRole('button', { name: 'ورود گروهی CSV' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('فایل CSV').setInputFiles({
    name: 'people.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'clientRowId,firstName,lastName,phone,role\n00000000-0000-4000-8000-000000000075,کاربر,آزمایشی,,Student\n',
    ),
  });
  const executeRequests = async () => {
    const state = await (await request.get(fixture + '/__test__/state')).json();
    return state.requests.filter(
      (row: { path: string }) => row.path === '/api/v1/organization/people/import/execute',
    );
  };
  await dialog.getByRole('button', { name: 'پیش‌نمایش ورود گروهی' }).click();
  await expect(dialog.getByText('آمادهٔ ایجاد پرونده', { exact: false })).toBeVisible();
  expect(await executeRequests()).toHaveLength(0);
  await dialog.getByRole('button', { name: 'ثبت ردیف‌های معتبر' }).click();
  await expect(dialog.getByText('پرونده ساخته شد', { exact: false })).toBeVisible();
  expect(await executeRequests()).toHaveLength(1);
});

test('terms show both published documents and accept only the version explicitly chosen', async ({
  context,
  page,
}) => {
  await login(context, 'Teacher', false);
  const date = '2026-12-01T10:00:00Z';
  const current = {
    id: '00000000-0000-4000-8000-000000000075',
    termsVersion: 'qa-terms-2',
    privacyVersion: 'qa-privacy-3',
    termsText: 'متن آزمایشی شرایط استفاده',
    privacyText: 'متن آزمایشی حریم خصوصی',
    effectiveAtUtc: date,
    publishedAtUtc: date,
  };
  const writes: unknown[] = [];
  const receipt = () => ({
    current,
    accepted: !!writes.length,
    acceptedAtUtc: writes.length ? date : null,
  });
  await page.route('**' + api + '/terms/current', (route) => route.fulfill({ json: receipt() }));
  await page.route('**' + api + '/terms/acceptances', async (route) => {
    writes.push(route.request().postDataJSON());
    await route.fulfill({ json: receipt() });
  });
  await page.goto('/personal/settings/terms');
  await expect(page.getByText(current.termsText, { exact: true })).toBeVisible();
  await expect(page.getByText(current.privacyText, { exact: true })).toBeVisible();
  expect(writes).toEqual([]);
  await page.getByRole('button', { name: 'پذیرش این نسخه', exact: true }).click();
  await expect(page.getByText('این نسخه پذیرفته شده است.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('این نسخه پذیرفته شده است.', { exact: true })).toBeVisible();
  expect(writes).toEqual([{ releaseId: current.id }]);
});

test('search finds a server conversation absent on this device and feedback uses its response ID', async ({
  context,
  page,
  request,
}) => {
  await request.post(fixture + '/__test__/ai-integration', { data: { usageMode: 'Unmetered' } });
  await login(context, 'Teacher', false);
  const id = '00000000-0000-4000-8000-000000000076';
  const responseId = '00000000-0000-4000-8000-000000000077';
  const title = 'آزمایش تاریخچهٔ ذخیره‌شده در سرور';
  const updatedAtUtc = '2026-12-01T10:00:00Z';
  const listing = {
    workspace: 'Personal',
    organizationId: null,
    role: null,
    classId: null,
    next: null,
  };
  const searches: unknown[] = [];
  const feedback: string[] = [];
  let rating: string | null = null;
  await page.route(new RegExp(api + '/ai/conversations\\?'), (route) =>
    route.fulfill({ json: { ...listing, items: [] } }),
  );
  await page.route('**' + api + '/ai/conversations/search', async (route) => {
    searches.push(route.request().postDataJSON());
    await route.fulfill({
      json: { ...listing, items: [{ conversationId: id, title, updatedAtUtc }] },
    });
  });
  await page.route('**' + api + '/ai/conversations/' + id + '/history', (route) =>
    route.fulfill({
      json: {
        conversationId: id,
        turns: [
          { role: 'user', text: 'پرسش آزمایشی' },
          { role: 'assistant', text: 'پاسخ آزمایشی' },
        ],
      },
    }),
  );
  await page.route(new RegExp(api + '/ai/conversations/' + id + '/transcript\\?'), (route) =>
    route.fulfill({
      json: {
        conversationId: id,
        items: [
          {
            sequence: 1,
            userText: 'پرسش آزمایشی',
            assistantText: 'پاسخ آزمایشی',
            responseId,
            feedback: rating ? { rating, comment: null, updatedAtUtc } : null,
          },
        ],
        nextBeforeSequence: null,
      },
    }),
  );
  await page.route(
    '**' + api + '/ai/conversations/' + id + '/responses/' + responseId + '/feedback',
    async (route) => {
      const request = route.request();
      feedback.push(request.method());
      rating = request.method() === 'PUT' ? request.postDataJSON().rating : null;
      await route.fulfill({ status: 204 });
    },
  );
  await page.goto('/personal/assistant?view=history');
  const search = page.locator('[data-assistant-control="history-search"]');
  await search.fill('ذخیره‌شده');
  await page.getByRole('button', { name: new RegExp(title) }).click();
  await expect(page.getByText('پاسخ آزمایشی', { exact: true })).toBeVisible();
  expect(searches).toEqual([{ query: 'ذخیره‌شده', limit: 12 }]);
  const helpful = page.getByRole('button', { name: 'پاسخ مفید بود', exact: true });
  await helpful.click();
  await expect(helpful).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'برداشتن بازخورد' }).click();
  await expect(helpful).toHaveAttribute('aria-pressed', 'false');
  expect(feedback).toEqual(['PUT', 'DELETE']);
});

test('independent class details preserve the version used by the save', async ({
  context,
  page,
  request,
}) => {
  const { classId } = await (await request.post(fixture + '/__test__/personal-class')).json();
  await login(context, 'Personal', false);
  const oldVersion = 'MDAwMDAwMDE=';
  let details = {
    classId,
    title: 'کلاس نمونه',
    purpose: 'مرور هفتگی',
    description: null,
    rules: null,
    state: 'Active',
    canEdit: true,
    updatedAtUtc: null,
    version: oldVersion,
  };
  let saved: unknown;
  await page.route('**' + api + '/personal-classes/' + classId + '/settings/details', (route) => {
    if (route.request().method() === 'PUT') {
      saved = route.request().postDataJSON();
      const { title, purpose, description, rules } = route.request().postDataJSON();
      details = { ...details, title, purpose, description, rules, version: 'MDAwMDAwMDI=' };
    }
    return route.fulfill({ json: details });
  });
  await page.goto('/personal/extracurricular/classes/' + classId + '/edit');
  const field = page.getByLabel(fa.release.classTitle, { exact: true });
  await expect(field).toHaveValue(details.title);
  await field.fill('کلاس آزمایشی به‌روز');
  await page
    .locator('form')
    .filter({ has: field })
    .getByRole('button', { name: fa.common.save, exact: true })
    .click();
  await expect
    .poll(() => saved)
    .toMatchObject({
      expectedVersion: oldVersion,
      title: 'کلاس آزمایشی به‌روز',
      purpose: 'مرور هفتگی',
    });
  await page.reload();
  await expect(field).toHaveValue('کلاس آزمایشی به‌روز');
});

test('published source allocations use the selected workspace and version for assignment and revocation', async ({
  context,
  page,
}) => {
  await login(context, 'Manager');
  const sourceId = '00000000-0000-4000-8000-000000001502';
  const allocation = {
    id: '00000000-0000-4000-8000-000000000075',
    sourceId,
    organizationId: ids.org,
    target: 'Class',
    targetId: ids.class,
    sourceVersion: 1,
    status: 'Active',
    assignedByUserId: '00000000-0000-4000-8000-000000000104',
    assignedAtUtc: '2026-12-01T10:00:00Z',
    revokedByUserId: null,
    revokedAtUtc: null,
    version: 'MDAwMDAwMDE=',
    replayed: false,
  };
  let listed: typeof allocation | null = null;
  let assigned: unknown;
  let revoked: unknown;
  const path = api + '/sources/' + sourceId + '/allocations';
  await page.route(new RegExp(path + '\\?'), (route) =>
    route.fulfill({
      json: { page: 1, pageSize: 25, totalCount: listed ? 1 : 0, items: listed ? [listed] : [] },
    }),
  );
  await page.route('**' + path + '/Class/' + ids.class, (route) => {
    assigned = route.request().postDataJSON();
    listed = allocation;
    return route.fulfill({ json: allocation });
  });
  await page.route('**' + path + '/' + allocation.id + '/revoke', (route) => {
    revoked = route.request().postDataJSON();
    listed = { ...allocation, status: 'Revoked' };
    return route.fulfill({ json: listed });
  });
  await page.goto('/personal/resources/' + sourceId + '?view=allocations');
  await page.getByLabel(fa.release.allocationClass, { exact: true }).selectOption(ids.class);
  await page.getByLabel(fa.release.allocationReason, { exact: true }).fill('دلیل آزمایشی تخصیص');
  await page.getByRole('button', { name: fa.release.allocationSave, exact: true }).click();
  await expect(
    page.getByRole('button', { name: fa.release.allocationRevoke, exact: true }),
  ).toBeVisible();
  expect(assigned).toEqual({
    publishedVersion: 1,
    expectedVersion: null,
    reason: 'دلیل آزمایشی تخصیص',
  });
  await page.getByLabel(fa.release.allocationReason, { exact: true }).fill('دلیل آزمایشی لغو');
  await page.getByRole('button', { name: fa.release.allocationRevoke, exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: fa.common.confirm, exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: fa.release.allocationRevoke, exact: true }),
  ).toHaveCount(0);
  expect(revoked).toEqual({ expectedVersion: allocation.version, reason: 'دلیل آزمایشی لغو' });
});
