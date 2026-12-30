import { test, expect } from '@playwright/test';

/** The offline-ready notice: announced to a screen reader, no card over the page. */

test.describe('the offline-ready notice', () => {
  for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1440, height: 900 }]) {
    test(`${vp.width}×${vp.height}: announced, no card over the page`, async ({ browser }) => {
      const touch = vp.width < 1000;
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: touch, isMobile: touch && vp.width < 640, reducedMotion: 'reduce', serviceWorkers: 'block' });
      const page = await context.newPage();
      await page.goto('/?view=learn');
      await expect(page.locator('#learn-panel')).toBeVisible({ timeout: 15_000 });
      const raised = await page.evaluate(async () => {
        try { (await import(/* @vite-ignore */ '/src/hooks/usePWA.ts' as string)).showOfflineReady(); return true; } catch { return false; }
      });
      test.skip(!raised, 'needs the dev server\'s /src modules');
      await expect(page.getByTestId('offline-ready-status')).toHaveText('App ready for offline use');
      await page.waitForTimeout(300);
      await expect(page.locator('.toast-card')).toHaveCount(0);
      await context.close();
    });
  }
});
