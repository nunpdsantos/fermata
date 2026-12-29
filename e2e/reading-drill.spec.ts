import { test, expect } from '@playwright/test';
import { fret, readingFits, readingReady, readingSave, readingTargets } from './helpers/readingDrill';

for (const size of [
  { name: 'phone', viewport: { width: 390, height: 844 }, touch: true },
  { name: 'laptop', viewport: { width: 1440, height: 900 }, touch: false },
]) {
  test(`reading on ${size.name}: wrong, reload verdict, Continue, right, high note and horizontal neck`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: size.viewport, isMobile: size.touch, hasTouch: size.touch, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await context.addInitScript((save) => {
      if (sessionStorage.getItem('reading-seeded')) return;
      localStorage.clear();
      localStorage.setItem('fermatina.edition', 'classic-kept');
      localStorage.setItem('music-theory-app', JSON.stringify({ version: 6, state: { lastView: 'drill', instrument: 'piano', guitarTuningId: 'drop-d', guitarScalePosition: 9, language: 'en' } }));
      localStorage.setItem('fermata-drill-v1', JSON.stringify(save));
      sessionStorage.setItem('reading-seeded', '1');
    }, readingSave());
    const page = await context.newPage();
    await page.goto('/');
    await readingReady(page);
    await expect(page.getByText('Where is this note in position V?')).toBeVisible();
    await expect(page.locator('[data-answer]')).toHaveCount(0);
    await expect(fret(page, 3, 5)).toHaveAttribute('aria-label', 'String 3, fret 5');
    await readingTargets(page);
    await readingFits(page);
    // Low E stays at the TOP; higher frets to the LEFT of the nut.
    const high = (await fret(page, 0, 9).boundingBox())!;
    const low = (await fret(page, 0, 5).boundingBox())!;
    const bottom = (await fret(page, 5, 5).boundingBox())!;
    expect(high.x).toBeLessThan(low.x);
    expect(low.y).toBeLessThan(bottom.y);
    await fret(page, 0, 5).click();
    await expect(page.getByText(/Not quite/)).toBeVisible();
    await expect(fret(page, 3, 5)).toHaveAttribute('data-answer', 'correct');
    await readingFits(page);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fermata-drill-v1')!));
    expect(saved.state.activeSession.log.byFamily.read).toEqual({ asked: 1, correct: 0 });
    await page.reload();
    await readingReady(page);
    await expect(page.getByText(/Not quite/)).toBeVisible();
    await expect(fret(page, 3, 5)).toHaveAttribute('data-answer', 'correct');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.getByText(/Where is this note in the open position/)).toBeVisible();
    await expect(page.locator('[data-answer]')).toHaveCount(0);
    await fret(page, 4, 1).click();
    // Correct auto-advances after 600 ms; don't race the flash with screenshots.
    await expect(page.getByText('Where is this note on the guitar? Any string.')).toBeVisible();
    await readingReady(page);
    await fret(page, 0, 0).click();
    await expect(fret(page, 5, 15)).toHaveAttribute('data-answer', 'correct');
    // The reveal scrolls the neck itself to the high answer; the page stays put.
    await expect(fret(page, 5, 15)).toBeInViewport();
    await readingFits(page);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.locator('[data-answer]')).toHaveCount(0);
    const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('music-theory-app')!).state);
    expect(prefs).toMatchObject({ instrument: 'piano', guitarTuningId: 'drop-d', guitarScalePosition: 9 });
    await context.close();
  });
}

// Release 46: upright, the answer came in between the staff and the neck and pushed the neck away
// from the finger; on a low phone what was right, and Continue, were under the edge of the screen.
for (const [width, height] of [[360, 640], [375, 667], [390, 844]]) {
  test(`a reading answer moves nothing away from the finger at ${width}×${height}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.addInitScript((save) => {
      localStorage.clear();
      localStorage.setItem('fermatina.edition', 'classic-kept');
      localStorage.setItem('music-theory-app', JSON.stringify({ version: 6, state: { lastView: 'drill', language: 'en' } }));
      localStorage.setItem('fermata-drill-v1', JSON.stringify(save));
    }, readingSave());
    const page = await context.newPage();
    await page.goto('/');
    await readingReady(page);
    const top = async () => (await page.getByTestId('reading-board').boundingBox())!.y;
    const before = await top();
    await fret(page, 0, 5).click();
    await expect(page.getByText(/Not quite/)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.reading-staff')).toBeInViewport({ ratio: 1 });
    // The strings that say what was tapped and what was right are both in view.
    await expect(fret(page, 0, 5)).toBeInViewport({ ratio: 1 });
    await expect(fret(page, 3, 5)).toBeInViewport({ ratio: 1 });
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(height >= 740 ? 1 : 65);
    await context.close();
  });
}

// Main fails: Any-string feedback scrolls exclusively to fret 15 and hides
// the wrong open-string tap. The string gutter scrolls away with the board.
for (const [width, height] of [[320, 740], [360, 800], [390, 844], [844, 390], [768, 1024], [1280, 800], [1366, 768], [1440, 900], [1536, 864]]) {
  test(`reading feedback and legend stay legible at ${width}×${height}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.addInitScript((save) => {
      localStorage.clear();
      localStorage.setItem('fermatina.edition', 'classic-kept');
      localStorage.setItem('music-theory-app', JSON.stringify({ version: 6, state: { lastView: 'drill', language: 'en' } }));
      localStorage.setItem('fermata-drill-v1', JSON.stringify(save));
    }, readingSave());
    const page = await context.newPage();
    await page.goto('/');
    await readingReady(page);
    const legend = page.getByTestId('reading-corner');
    const inspectLegend = async () => {
      await expect(legend).toHaveAccessibleName('Strings 6 to 1');
      const result = await legend.evaluate((el) => {
        const range = document.createRange(); range.selectNodeContents(el);
        const ink = range.getBoundingClientRect(), box = el.getBoundingClientRect();
        const board = el.closest('.reading-board')!.getBoundingClientRect();
        return { lines: range.getClientRects().length, left: ink.left - Math.max(box.left, board.left), right: box.right - ink.right };
      });
      expect(result.lines).toBe(1);
      expect(result.left).toBeGreaterThanOrEqual(2);
      expect(result.right).toBeGreaterThanOrEqual(2);
      for (let s = 1; s <= 6; s++) await expect(page.locator(`[data-reading-string="${s}"]`)).toBeInViewport({ ratio: 1 });
    };
    await inspectLegend();
    await fret(page, 0, 5).click();
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await readingReady(page);
    await inspectLegend();
    await fret(page, 4, 1).click();
    await expect(page.getByText('Where is this note on the guitar? Any string.')).toBeVisible();
    await readingReady(page);
    await inspectLegend();
    await fret(page, 0, 0).click();
    await expect(fret(page, 0, 0)).toHaveAttribute('data-answer', 'wrong');
    await expect(fret(page, 0, 0)).toBeInViewport({ ratio: 1 });
    await expect(fret(page, 5, 15)).toHaveAttribute('data-answer', 'correct');
    await expect(fret(page, 5, 15)).toBeInViewport({ ratio: 1 });
    await inspectLegend();
    await context.close();
  });
}
