import { test, expect, type Page } from '@playwright/test';
async function login(page: Page) {
  await page.goto('/login');
  await page.getByLabel('شماره همراه', { exact: true }).fill('09120000000');
  await page.getByRole('button', { name: 'دریافت کد ورود', exact: true }).click();
  await page.getByLabel('کد ورود', { exact: true }).fill('123456');
  await page.getByRole('button', { name: 'تأیید و ورود', exact: true }).click();
  await expect(page.locator('main h1')).toHaveText('مدیریت پلتفرم ماکان');
}
test.beforeEach(async ({ request }) => {
  await request.post('http://127.0.0.1:4100/__control', { data: { reset: true } });
});
async function browserPushStub(page: Page) {
  await page.addInitScript(() => {
    let permission: NotificationPermission = 'default';
    let subscription: any = null;
    const calls = { permission: 0, subscribe: 0, unsubscribe: 0, localTest: 0 };
    (window as any).__pushCalls = calls;
    Object.defineProperty(Notification, 'permission', {
      configurable: true,
      get: () => permission,
    });
    Notification.requestPermission = async () => {
      calls.permission++;
      permission = 'granted';
      return permission;
    };
    PushManager.prototype.getSubscription = async () => subscription;
    PushManager.prototype.subscribe = async () => {
      calls.subscribe++;
      subscription = {
        endpoint: 'https://push.example.invalid/authorized-test-subscription',
        toJSON: () => ({
          endpoint: 'https://push.example.invalid/authorized-test-subscription',
          keys: { p256dh: 'fixture-public-encryption-key', auth: 'fixture-encryption-auth' },
        }),
        unsubscribe: async () => {
          calls.unsubscribe++;
          subscription = null;
          return true;
        },
      };
      return subscription;
    };
    ServiceWorkerRegistration.prototype.showNotification = async () => {
      calls.localTest++;
    };
  });
}
async function settings(page: Page) {
  await login(page);
  await page.goto('/admin/account?tab=notifications');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(
    page.getByRole('heading', { name: 'اعلان‌های این مرورگر', exact: true }),
  ).toBeVisible();
}

test('manifest, icons, worker headers and static-only cache are installable', async ({
  page,
  request,
}) => {
  const response = await request.get('/manifest.webmanifest');
  expect(response.status()).toBe(200);
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    lang: 'fa',
    dir: 'rtl',
    display: 'standalone',
    start_url: '/admin',
    scope: '/',
  });
  for (const icon of manifest.icons) {
    const image = await request.get(icon.src);
    expect(image.status()).toBe(200);
    const bytes = await image.body();
    expect(bytes.subarray(1, 4).toString()).toBe('PNG');
  }
  const worker = await request.get('/sw.js');
  expect(worker.headers()['service-worker-allowed']).toBe('/');
  expect(worker.headers()['cache-control']).toContain('no-store');
  await page.goto('/login');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    'href',
    '/manifest.webmanifest',
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const urls = await page.evaluate(async () => {
    const result: string[] = [];
    for (const key of await caches.keys())
      for (const r of await (await caches.open(key)).keys()) result.push(new URL(r.url).pathname);
    return result;
  });
  expect(urls).toContain('/offline.html');
  expect(
    urls.every(
      (path) =>
        path === '/offline.html' ||
        path === '/fonts/vazirmatn/Vazirmatn.woff2' ||
        path.startsWith('/icons/'),
    ),
  ).toBe(true);
});

test('installation help is available under account notifications', async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener(
      'beforeinstallprompt',
      (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      true,
    );
  });
  await settings(page);
  const install = page.getByRole('button', { name: 'نصب پنل روی دستگاه', exact: true });
  await install.click();
  await expect(page.getByRole('dialog', { name: 'نصب پنل ماکان' })).toBeVisible();
});

test('offline navigation never restores cached account or API data', async ({ page, context }) => {
  await login(page);
  await page.goto('/admin/users');
  await expect(page.getByRole('link', { name: /کاربر آزمایشی/ })).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.goto('/admin/users');
  await expect(page.getByRole('heading', { name: 'ارتباط اینترنت برقرار نیست' })).toBeVisible();
  await expect(page.getByText('کاربر آزمایشی', { exact: true })).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      fetch('/api/session').then(
        () => false,
        () => true,
      ),
    ),
  ).toBe(true);
  await context.setOffline(false);
});

test('deferred Push never requests browser permission or device configuration even when server is configured', async ({
  page,
  request,
}) => {
  await browserPushStub(page);
  await settings(page);
  await expect(page.getByText(/ارسال Push در این انتشار غیرفعال است/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'فعال‌سازی اعلان مرورگر', exact: true }),
  ).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).__pushCalls.permission)).toBe(0);
  const state = await (await request.get('http://127.0.0.1:4100/__inspect')).json();
  expect(state.reads.some((path: string) => path.includes('/notifications/devices'))).toBe(false);
  expect(state.events.some((event: any) => event.path.includes('/notifications/devices'))).toBe(
    false,
  );
});

test('unavailable Push does not prevent in-app notifications and marking them read', async ({
  page,
  request,
}) => {
  await request.post('http://127.0.0.1:4100/__control', {
    data: { pushConfigured: false, failPath: '/devices', status: 503 },
  });
  await browserPushStub(page);
  await settings(page);
  await expect(
    page.getByRole('heading', { name: 'اعلان حساب آزمایشی', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'خواندم', exact: true }).click();
  await expect(page.getByRole('button', { name: 'خواندم', exact: true })).toHaveCount(0);
  await expect(page.locator('main [role="alert"]')).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).__pushCalls.permission)).toBe(0);
});

test('logout ends the owner session while deferred Push requires no device registration or revocation', async ({
  page,
  request,
}) => {
  await browserPushStub(page);
  await settings(page);
  await page
    .getByRole('button', { name: 'مدیریت مستقل پلتفرم، حساب کارکنان و تنظیمات', exact: true })
    .click();
  await page.getByText('خروج از حساب', { exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  const state = await (await request.get('http://127.0.0.1:4100/__inspect')).json();
  expect(state.events.some((event: any) => event.path.includes('/notifications/devices'))).toBe(
    false,
  );
});

test('personal notifications can be marked read and remain usable on narrow phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await settings(page);
  await expect(
    page.getByRole('heading', { name: 'اعلان حساب آزمایشی', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'خواندم', exact: true }).click();
  await expect(page.getByRole('button', { name: 'خواندم', exact: true })).toHaveCount(0);
  await page.getByLabel('فقط خوانده‌نشده‌ها').check();
  await expect(page.getByText('اعلانی برای نمایش وجود ندارد.', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.screenshot({
    path: 'maintenance/generated/screenshots/pwa-notifications-mobile.png',
    fullPage: true,
  });
});
