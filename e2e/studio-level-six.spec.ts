import { test, expect } from '@playwright/test';
import { main, next, on, press, strum, visit, walk, type Opts, type Step, type Visit } from './helpers/studioLessons';

/**
 * Level 6, "Chords", while it is being tried (23 December 2026): "Three at
 * once", "Bright or dark", "The way home", "Change in time", "Chords for a
 * tune" and "A whole song" (`/?try=triad`, `mood`, `home`, `change`, `under`,
 * `song`). What they say about music is checked in src/studio/__tests__/.
 */
const EAR: Step = ['quiz', { ear: true }];
const BACK = [1, 4, 1, 5, 1, 4, 5, 1];
const MARCH = [1, 1, 1, 1, 1, 1, 1, 5, 1, 1, 1, 4, 4, 1, 1, 5, 1];
const SAINTS = [
  0, 4, 5, 7, 0, 4, 5, 7, 0, 4, 5, 7, 4, 0, 4, 2, 4, 4, 2, 0, 4, 7, 7, 5, 4, 5, 7, 4, 0, 2, 0,
];
const RESTED = [
  null, 0, 4, 5, 7, null, 0, 4, 5, 7, null, 0, 4, 5, 7, 4, 0, 4, 2, null, 4, 4, 2, 0, 4, 7, 7, 5, null, 4, 5, 7, 4, 0, 2, 0,
];
const listen = async (v: Visit) => {
  await main(v.page).click();
  await expect(v.page.locator('.ft-chart [data-look="on"]')).toBeVisible({ timeout: 10_000 });
  await v.look('hear, listening');
  await expect(next(v.page)).toHaveAttribute('data-ready', 'true', { timeout: 25_000 });
};
/** The guitar plays in G: seven half steps up. */
const lessons = (guitar: boolean): Record<string, readonly Step[]> => {
  const from = <T extends number | null>(line: readonly T[]) => line.map((n) => (n === null ? null : n + (guitar ? 7 : 0)));
  return {
    triad: [['stack', [0, 4, 7], [5, 9, 12], [7, 11, 14]], ['quiz'], EAR, ['pads', [1, 4, 1, 4, 1]]],
    mood: [['stack', [3], [6], [10]], EAR, ['quiz'], ['pads', [1, 6, 4, 1]]],
    home: [['do', listen], EAR, EAR, ['pads', BACK]],
    change: [['strum', [1, 1, 1, 1]], ['strum', [1, 1, 4, 4, 1, 1, 4, 4]], ['strum', BACK], ['strum', BACK]],
    under: [['quiz'], EAR, ['strum', [1, 1, 4, 1, 4, 1, 5, 1]], ['strum', [1, 5, 5, 1, 1, 4, 1, 5, 1]]],
    song: [['pads', MARCH], ['strum', MARCH], ['read', from(SAINTS)], ['time', from(RESTED)]],
  };
};
/** Everything is played to its end on the first; the others are for how it looks. */
const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt', how: 'guitar' }, { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 }, { lang: 'en', w: 1440, h: 900, how: 'night' },
];
for (const lesson of Object.keys(lessons(false)))
  for (const [i, size] of SIZES.entries()) {
    const { lang, w = 390, h = 664, how } = size;
    test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const v = await visit(browser, '/?try=' + lesson, size);
      await walk(v, lessons(how === 'guitar')[lesson], i > 0);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
  }

test('a finger that misses chords is told which, and gets a slower beat', async ({ browser }) => {
  const v = await visit(browser, '/?try=change');
  await strum(v.page, [1]);
  await main(v.page).click();
  await expect(v.page.locator('h1[data-verdict="wrong"]')).toBeVisible({ timeout: 40_000 });
  await expect(v.page.locator('.ft-chart [data-look="wrong"]')).toHaveCount(3);
  await expect(main(v.page)).toHaveText(/Again, slower/);
  await v.look('one, missed');
  await v.context.close();
});
test('the keys and frets of the last tune are all in reach on the smallest phone', async ({ browser }) => {
  for (const how of [undefined, 'guitar']) {
    const v = await visit(browser, '/?try=song', { w: 320, h: 568, how });
    for (let i = 0; i < 2; i++) await next(v.page).click();
    await on(v.page, 'line');
    for (const n of new Set(SAINTS)) {
      const spot = v.page.locator(`.ft-board [data-midi="${v.low + n + (how ? 7 : 0)}"]`).first();
      await expect(spot).toBeInViewport({ ratio: 0.9 });
    }
    await press(v, SAINTS[0] + (how ? 7 : 0));
    await v.context.close();
  }
});
