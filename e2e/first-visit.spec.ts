import { test, expect, type Page, type Request } from '@playwright/test';
import { goTo } from './helpers/places';

/**
 * First-visit weight (audit W9-10 / W8-03 / D-22), in a real browser.
 * Works on the dev server (/src/... module URLs) and the preview build
 * (/assets/<name>-<hash>.js).
 */

function track(page: Page, pattern: RegExp): string[] {
  const urls: string[] = [];
  page.on('request', (r: Request) => {
    if (pattern.test(r.url())) urls.push(r.url());
  });
  return urls;
}

test('no piano samples download until the first key press', async ({ page }) => {
  const samples = track(page, /\/samples\//);
  await page.goto('/?chord=C');
  const key = page.locator('.ft-board [data-midi="60"]').first();
  await expect(key).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(4000); // the old code fetched all 30 on the first idle slot (≤ 3 s)
  expect(samples).toEqual([]);

  await key.click();
  await expect.poll(() => samples.length, { timeout: 10_000 }).toBeGreaterThan(0);
  expect(samples.every((u) => u.includes('/samples/piano2/'))).toBe(true); // only the selected instrument
});

test('opening the theory lessons downloads one curriculum level for the way on, not nine', async ({ page }) => {
  const levels = track(page, /curriculumL\d[^/]*\.(js|ts)(\?|$)/);
  await page.goto('/');
  await goTo(page, 'learn');
  await expect(page.getByRole('button', { name: /The Staff and Clefs/ })).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  const distinct = new Set(levels.map((u) => u.match(/curriculumL(\d)/)![1]));
  expect([...distinct]).toEqual(['1']);
});

test('notation uses only the Bravura music font (no Gonville / Petaluma)', async ({ page }) => {
  await page.goto('/?lesson=l1u1m1');
  // Wait for an actual staff, then load the exact face it registered. A
  // missing face makes fonts.load return [], which must not pass this test.
  await expect(page.locator('#learn-panel svg text').first()).toBeAttached({ timeout: 20_000 });
  const { families, loaded } = await page.evaluate(async () => {
    const faces = await document.fonts.load('20px "Bravura"');
    const out: string[] = [];
    document.fonts.forEach((f) => out.push(f.family.replace(/["']/g, '')));
    return { families: out, loaded: faces.length > 0 && faces.every((f) => f.status === 'loaded') };
  });
  expect(loaded).toBe(true);
  expect(families).toContain('Bravura');
  expect(families.filter((f) => /Gonville|Petaluma/.test(f))).toEqual([]);
});
