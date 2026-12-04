import { test, expect } from '@playwright/test';
const id = '00000000-0000-4000-8000-000000000001';
test('f7d0466 keeps legacy score scales readable and grading authority outside the staff panel', async ({
  page,
  request,
}) => {
  await request.post('http://127.0.0.1:4100/__control', {
    data: {
      reset: true,
      platformPermissions: ['platform.access', 'platform.education.read'],
      educationExamItems: [
        { examId: id, currentTitle: 'آزمون تاریخی با مقیاس قبلی', currentMaxScore: 250.75 },
        {
          examId: '00000000-0000-4000-8000-000000000099',
          currentTitle: 'آزمون جدید با نمره اعشاری',
          currentMaxScore: 1.25,
        },
      ],
    },
  });
  await page.goto('/login');
  await page.getByLabel('شماره همراه', { exact: true }).fill('09120000000');
  await page.getByRole('button', { name: 'دریافت کد ورود', exact: true }).click();
  await page.getByLabel('کد ورود', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'تأیید و ورود', exact: true }).click();
  await expect(page.locator('main h1')).toBeVisible();
  await page.goto('/admin/education?tab=exams');
  const legacy = page.locator('.staff-record').filter({ hasText: 'آزمون تاریخی با مقیاس قبلی' }),
    current = page.locator('.staff-record').filter({ hasText: 'آزمون جدید با نمره اعشاری' });
  await legacy.locator('summary').click();
  await expect(legacy).toContainText('۲۵۰٫۷۵');
  await current.locator('summary').click();
  await expect(current).toContainText('۱٫۲۵');
  await expect(
    page.getByRole('button', { name: /تصحیح نمره|انتشار نمره|ویرایش آزمون/ }),
  ).toHaveCount(0);
  const session = await (await page.request.get('/api/session')).json();
  const blocked = await page.request.post(
    '/api/backend/api/v1/academic/exam-attempts/' + id + '/grade/corrections',
    {
      headers: { Origin: new URL(page.url()).origin, 'X-Makan-Context': session.revision },
      data: { reason: 'آزمون مرز اختیار پنل', expectedVersionRowVersion: 'AAAAAAAAAAE=', score: 0 },
    },
  );
  expect(blocked.status()).toBe(404);
  const state = await (await request.get('http://127.0.0.1:4100/__inspect')).json();
  expect(
    state.events.filter((event: { path: string }) => event.path.startsWith('/api/v1/academic/')),
  ).toHaveLength(0);
});
