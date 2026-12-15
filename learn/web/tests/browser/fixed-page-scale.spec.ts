import { expect, test } from './test';

test('mobile viewport stays at 100% after pinch in and out', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    await page.goto('/enter');
    await expect(page.locator('meta[name=viewport]')).toHaveAttribute(
      'content',
      /initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no/,
    );
    await expect(page.locator('html')).toHaveCSS('touch-action', 'pan-x pan-y');
    const cdp = await context.newCDPSession(page);
    for (const scaleFactor of [1.5, 0.75]) {
      await cdp.send('Input.synthesizePinchGesture', {
        x: 175,
        y: 380,
        scaleFactor,
        gestureSourceType: 'touch',
      });
      expect(await page.evaluate(() => visualViewport?.scale)).toBe(1);
    }
  } finally {
    await context.close();
  }
});

test('page zoom shortcuts and modified wheel are blocked while app reading size remains available', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('makan-reading', 'large'));
  await page.goto('/enter');
  await expect(page.locator('html')).toHaveAttribute('data-reading', 'large');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const options = { bubbles: true, cancelable: true };
        const target = document.querySelector('#phone-number')!;
        return [
          ...['=', '+', '-'].map((key) =>
            target.dispatchEvent(new KeyboardEvent('keydown', { ...options, key, ctrlKey: true })),
          ),
          target.dispatchEvent(
            new KeyboardEvent('keydown', { ...options, key: '=', metaKey: true }),
          ),
          target.dispatchEvent(new WheelEvent('wheel', { ...options, deltaY: 10, ctrlKey: true })),
          target.dispatchEvent(new WheelEvent('wheel', { ...options, deltaY: 10 })),
          document.body.dispatchEvent(
            new KeyboardEvent('keydown', { ...options, key: '=', ctrlKey: false }),
          ),
        ];
      }),
    )
    .toEqual([false, false, false, false, false, true, true]);
  const width = await page.evaluate(() => innerWidth);
  for (const shortcut of ['Control+=', 'Control+-']) {
    await page.keyboard.press(shortcut);
    expect(await page.evaluate(() => innerWidth)).toBe(width);
  }
  expect(await page.evaluate(() => visualViewport?.scale)).toBe(1);
});
