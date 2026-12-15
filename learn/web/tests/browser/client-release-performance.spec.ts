import { expect, login, settleLayout, test } from './test';

type LabVitals = {
  lcpMs: number | null;
  layoutShift: number | null;
  slowestObservedInteractionMs: number | null;
};
type InstrumentedWindow = Window & { clientLabVitals?: LabVitals };

test(
  'records lab paint, shifts, interactions, and request budgets without a synthetic SLA',
  { tag: '@client-release' },
  async ({ context, page, browserName }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      const state: LabVitals = {
        lcpMs: null,
        layoutShift: null,
        slowestObservedInteractionMs: null,
      };
      (window as InstrumentedWindow).clientLabVitals = state;
      const supported = PerformanceObserver.supportedEntryTypes;
      if (supported.includes('largest-contentful-paint')) {
        new PerformanceObserver((entries) => {
          state.lcpMs = entries.getEntries().at(-1)?.startTime ?? state.lcpMs;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      }
      if (supported.includes('layout-shift')) {
        state.layoutShift = 0;
        let windowStart = -Infinity;
        let last = -Infinity;
        let windowScore = 0;
        new PerformanceObserver((entries) => {
          for (const raw of entries.getEntries()) {
            const shift = raw as PerformanceEntry & { value: number; hadRecentInput: boolean };
            if (shift.hadRecentInput) continue;
            if (shift.startTime - last > 1000 || shift.startTime - windowStart > 5000) {
              windowStart = shift.startTime;
              windowScore = 0;
            }
            last = shift.startTime;
            windowScore += shift.value;
            state.layoutShift = Math.max(state.layoutShift ?? 0, windowScore);
          }
        }).observe({ type: 'layout-shift', buffered: true });
      }
      if (supported.includes('event')) {
        const eventOptions: PerformanceObserverInit & { durationThreshold: number } = {
          type: 'event',
          buffered: true,
          durationThreshold: 16,
        };
        new PerformanceObserver((entries) => {
          for (const raw of entries.getEntries()) {
            if (!(raw as PerformanceEntry & { interactionId?: number }).interactionId) continue;
            state.slowestObservedInteractionMs = Math.max(
              state.slowestObservedInteractionMs ?? 0,
              raw.duration,
            );
          }
        }).observe(eventOptions);
      }
    });

    async function measure() {
      return page.evaluate(() => {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const urlPath = (resource: PerformanceResourceTiming) => new URL(resource.name).pathname;
        const scripts = resources.filter((resource) => urlPath(resource).endsWith('.js'));
        const api = resources.filter((resource) => urlPath(resource).startsWith('/api/client/'));
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        return {
          ...(window as InstrumentedWindow).clientLabVitals,
          ttfbMs: Math.round(nav.responseStart - nav.requestStart),
          javascriptRequests: scripts.length,
          javascriptDecodedBytes: scripts.reduce(
            (total, resource) => total + resource.decodedBodySize,
            0,
          ),
          apiRequests: api.length,
          apiDurationsMs: api.map(({ duration }) => Math.round(duration)),
        };
      });
    }

    await page.goto('/enter');
    await settleLayout(page.getByRole('heading', { level: 1 }));
    const entry = await measure();
    await login(context, 'Student', false);
    await page.goto('/personal/messages?list=1');
    const row = page.locator('[data-inbox-row]').first();
    await expect(row).toBeVisible();
    await settleLayout(row);
    const initialInbox = await measure();
    let filterRouteRequests = 0;
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (
        url.pathname === '/personal/messages' &&
        url.searchParams.has('filter') &&
        (request.isNavigationRequest() ||
          request.headers().rsc === '1' ||
          url.searchParams.has('_rsc'))
      )
        filterRouteRequests++;
    });
    const filters = page.locator('[data-conversation-folders]');
    const unread = filters.getByRole('button', { name: 'نخوانده', exact: true });
    const all = filters.getByRole('button', { name: 'همه', exact: true });
    await unread.click();
    await expect(unread).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/[?&]filter=Unread(?:&|$)/);
    await all.click();
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(row).toBeVisible();
    await settleLayout(row);
    const afterFilterChange = await measure();
    await page.goBack();
    await expect(unread).toHaveAttribute('aria-pressed', 'true');
    await page.goForward();
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    expect(initialInbox.javascriptRequests).toBeGreaterThan(0);
    expect(initialInbox.apiRequests).toBeGreaterThan(0);
    await info.attach('lab-vitals', {
      body: JSON.stringify(
        { browserName, entry, initialInbox, afterFilterChange, filterRouteRequests },
        null,
        2,
      ),
      contentType: 'application/json',
    });
    expect(filterRouteRequests).toBe(0);

    const rowOptions = row.getByRole('button');
    await rowOptions.click();
    const clearHistory = 'پاک کردن پیام‌ها';
    await page.getByRole('menuitem', { name: clearHistory, exact: true }).click();
    const confirmation = page.getByRole('dialog', { name: clearHistory, exact: true });
    await expect(confirmation).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(confirmation).toHaveCount(0);
    await expect(rowOptions).toBeFocused();
  },
);
