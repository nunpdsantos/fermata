import { test, expect, type Browser, type Page } from '@playwright/test';
import { tryIt } from './helpers/studioLessons';

/**
 * The questions about the notes on screen, "Try it" (23 December 2026). Until then
 * each stood beside its answer: every key wore its name, and "Which note feels
 * like home?" stood above a circle with C lit and the letter C in the middle.
 */
async function open(browser: Browser, instrument: 'piano' | 'guitar') {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    locale: 'en-GB',
    viewport: { width: 390, height: 740 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block',
  });
  await context.addInitScript(
    (i) => localStorage.setItem('music-theory-app', JSON.stringify({ state: { instrument: i }, version: 6 })),
    instrument,
  );
  const page = await context.newPage();
  await page.goto('/');
  await tryIt(page);
  return { context, page };
}
const names = (page: Page) =>
  page
    .locator('button[data-midi] span, button[data-midi]:not([data-open]) small, button[data-score] span')
    .evaluateAll((all) => all.map((e) => e.textContent).filter(Boolean));

for (const instrument of ['piano', 'guitar'] as const) {
  test(`the lowest note of a chord is asked for by ear, and shown after one try: ${instrument}`, async ({ browser }) => {
    const { context, page } = await open(browser, instrument);
    await page.locator('.ft-topics button', { hasText: 'Chords' }).tap();
    await page.getByRole('button', { name: 'Another question' }).tap();
    const marked = page.locator('.ft-board [data-chosen]');
    const keys = () => page.locator('.ft-board [data-midi]').evaluateAll((all) => all.map((k) => (k as HTMLElement).dataset.midi));
    await expect(page.locator('.ft-copy')).toContainText('Tap the lowest note you hear.');
    await expect(marked).toHaveCount(0);
    await expect(page.locator('.ft-board [data-score]')).toHaveCount(0);
    // Nor does the chord light up as it sounds.
    await page.locator('.ft-actions button').first().tap();
    await page.waitForTimeout(300);
    await expect(page.locator('.ft-board [data-on]')).toHaveCount(0);
    const before = await keys();
    // A half step above the first note of the chord's name is in no major or minor chord on it.
    const name = (await page.locator('.ft-copy').textContent())!.trim();
    const wrong = ('C D EF G A B'.indexOf(name[0]) + 1) % 12;
    const at = before.map(Number).find((n) => n % 12 === wrong)!;
    await page.locator(`.ft-board [data-midi="${at}"]`).first().tap();
    await expect(page.locator('.ft-copy')).toContainText('Listen again');
    expect(await marked.count()).toBeGreaterThan(1);
    // It is shown where it was going to be.
    expect(await keys()).toEqual(before);
    await context.close();
  });
}

for (const instrument of ['piano', 'guitar'] as const) {
  test(`a question does not show its own answer: ${instrument}`, async ({ browser }) => {
    const { context, page } = await open(browser, instrument);
    const low = instrument === 'piano' ? 60 : 48;
    for (const [topic, title, right] of [
      ['Intervals', 'Which note is higher?', low + 7],
      ['Scales', 'Find the smallest step', low + 5],
      ['Keys', 'Which note feels like home?', low],
      ['Progressions', 'Which note feels like home?', low],
    ] as const) {
      await page.locator('.ft-topics button', { hasText: topic }).tap();
      await expect(page.locator('.ft-question')).toHaveText(title);
      await expect.poll(() => names(page)).toEqual([]);
      await expect(page.locator('.ft-circle')).toHaveCount(0);
      // What is asked about is still marked, without a name.
      expect(await page.locator('.ft-board [data-chosen]').count()).toBeGreaterThan(1);
      const key = page.locator(`.ft-board [data-midi="${right}"]`).first();
      // Where it stands on the page, however far the page is scrolled.
      const stands = async () => (await key.boundingBox())!.y + (await page.locator('.ft-scroll').evaluate((e) => e.scrollTop));
      const before = await stands();
      await key.tap();
      await expect(page.locator('.ft-copy')).toContainText('Yes.');
      await expect.poll(async () => (await names(page)).length).toBeGreaterThan(1);
      await expect(page.locator('.ft-circle')).toHaveCount(topic === 'Keys' ? 1 : 0);
      // Nothing moves under the finger: the circle once came in there, and the same touch changed the key.
      expect(await stands()).toBeCloseTo(before, 0);
    }
    // "Find another C": the one it starts from is named, the others are not.
    await page.locator('.ft-topics button', { hasText: 'Notes' }).tap();
    await expect(page.locator('.ft-question')).toHaveText('Find another C');
    await expect.poll(() => names(page)).toEqual(['C', 'C']);
    await context.close();
  });
}
