import { defineConfig } from '@playwright/test';
const browserOrigin =
  process.env.MAKAN_BROWSER_ORIGIN ?? `http://127.0.0.1:${process.env.MAKAN_TEST_PORT ?? '3132'}`;
const testUrl = new URL(browserOrigin);
const browserName = process.env.PLAYWRIGHT_BROWSER ?? 'chromium';
if (browserName !== 'chromium' && browserName !== 'firefox' && browserName !== 'webkit')
  throw Error('PLAYWRIGHT_BROWSER must be chromium, firefox, or webkit');
if (
  !['http:', 'https:'].includes(testUrl.protocol) ||
  !['127.0.0.1', 'localhost', '[::1]'].includes(testUrl.hostname) ||
  testUrl.origin !== browserOrigin
)
  throw Error('Browser tests require an HTTP(S) loopback origin');
export default defineConfig({
  testDir: 'tests/browser',
  workers: 1,
  fullyParallel: false,
  timeout: process.env.MAKAN_EXACT_UI_EVIDENCE === 'true' ? 120000 : 60000,
  expect: { timeout: 15000 },
  forbidOnly: !!process.env.CI,
  retries: 0,
  use: {
    baseURL: browserOrigin,
    headless: true,
    browserName,
    channel: browserName === 'chromium' ? process.env.PLAYWRIGHT_CHANNEL || 'chromium' : undefined,
    timezoneId: 'Asia/Tehran',
    trace: process.env.MAKAN_EXACT_UI_EVIDENCE === 'true' ? 'on' : 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node scripts/test-server.mjs',
    url: browserOrigin + '/enter',
    reuseExistingServer: false,
    timeout: process.env.MAKAN_EXACT_UI_EVIDENCE === 'true' ? 120000 : 60000,
  },
  reporter: [['list'], ['json', { outputFile: 'test-results/browser-results.json' }]],
  outputDir: 'test-results/browser',
});
