import { test, expect } from '@playwright/test';
import { main, next, on, press, visit, walk, type Opts, type Step, type Visit } from './helpers/studioLessons';

/**
 * Level 7, "Minor keys", the lessons of grade 3 (25 December 2026): "The minor
 * scale", "Three kinds of chord", "Chords turned over", "Home in minor", "Beats
 * of three" and "The circle of fifths" (`/?try=lead`, `dim`, `turn`, `dusk`,
 * `swing`, `circle`). What they say about music is checked in
 * src/studio/__tests__/levelSevenFacts.test.ts.
 */
const EAR: Step = ['quiz', { ear: true }];
const LEADING = [-3, 0, 4, 5, 4, 9, 8, 9, 4, -3];
const MERRY = [-3, -3, 4, 4, 2, 0, -1, -3, -5, -3, -1, 0, 2, 4];
const BROKEN = [0, 7, 4, 7, 0, 9, 5, 9, -1, 7, 2, 7, 0];
const SLEEVES = [4, 7, 9, 11, 12, 11, 9, 6, 2, 4, 6, 7, 4, 4, 3, 4, 6, 3, -1];
const JIG = [1, 0.5, 0.75, 0.25, 0.5];
const SLEEVES_BEATS = [0.5, ...JIG, ...JIG, ...JIG, 1, 0.5, 1.5];
/** 50 beats a minute, a beat of three a little faster (`SLOW`, `PACE_OF_SIXES`). */
const SLOW = (60_000 / 50) * 0.8;
const ROW = [
  [0, 0, 0, 2, 4, 4, 2, 4, 5, 7],
  [12, 12, 12, 7, 7, 7, 4, 4, 4, 0, 0, 0, 7, 5, 4, 2, 0],
];
/** A drum is struck once for each note, whichever it is. */
const taps = (...counts: readonly number[]) => counts.map((n) => Array.from({ length: n }, () => 4));
const listen = async (v: Visit) => {
  await main(v.page).click();
  await expect(v.page.locator('.ft-chart [data-look="on"]')).toBeVisible({ timeout: 10_000 });
  await v.look('hear, listening');
  await expect(next(v.page)).toHaveAttribute('data-ready', 'true', { timeout: 25_000 });
};
/** The dotted beat of "Greensleeves", tapped back at its own pace. */
const JIGS = [0.75, 0.25, 0.5, 1, 0.5, 0.75, 0.25, 0.5, 1.5];
const JIG_PACES = [50, 42, 36].map((bpm) => bpm / 0.8);
/** The chords of A minor broken, where each instrument has them under the hand. */
const IN_HAND = {
  piano: [-3, 4, 0, 4, -3, 5, 2, 5, -4, 4, -1, 4, -3],
  guitar: [-3, 9, 12, 9, 2, 9, 14, 9, -8, 8, 11, 8, -3],
};
const lessons = (way: 'piano' | 'guitar'): Record<string, readonly Step[]> => ({
  lead: [['read', [-1, 0, 2, 4, 5, 7, 9]], ['both'], EAR, ['read', [5, 8, 9]], ['read', LEADING], ['time', MERRY]],
  // On the guitar the chords that one hand can hold near the nut.
  dim: way === 'piano'
    ? [['stack', [8], [10], [13]], ['quiz'], EAR, ['stack', [0, 4], [5, 9]]]
    : [['stack', [8], [13], [17]], ['quiz'], EAR, ['stack', [12, 16], [7, 11]]],
  turn: [['stack', [12], [0], [2]], ['quiz'], EAR, ['read', BROKEN], ['time', BROKEN]],
  dusk: [['do', listen], EAR, ['pads', [1, 4, 1, 5, 1, 4, 5, 1]], ['read', IN_HAND[way]], ['strum', [1, 1, 4, 4, 1, 4, 5, 1]], ['strum', [1, 1, 5, 1, 1, 1, 5, 1]]],
  swing: [['watch'], EAR, ['quiz'], ['time', ...taps(7, 8, 7)], ['time', ...ROW]],
  circle: [['read', [7, 14, 9]], ['read', [5, -2, 3]], ['quiz'], ['quiz'], ['read', SLEEVES], ['echo', [JIGS], JIG_PACES], ['clock', SLEEVES, SLEEVES_BEATS, SLOW]],
});
/** Everything is played to its end on the first; the others are for how it looks. */
const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt', how: 'guitar' }, { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 }, { lang: 'en', w: 1440, h: 900, how: 'night' },
];
for (const lesson of Object.keys(lessons('piano')))
  for (const [i, size] of SIZES.entries()) {
    const { lang, w = 390, h = 664, how } = size;
    test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const v = await visit(browser, '/?try=' + lesson, size);
      await walk(v, lessons(how === 'guitar' ? 'guitar' : 'piano')[lesson], i > 0);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
  }

test('the keys and frets of "Greensleeves" are all in reach on the smallest phone', async ({ browser }) => {
  for (const how of [undefined, 'guitar']) {
    const v = await visit(browser, '/?try=circle', { w: 320, h: 568, how });
    for (let i = 0; i < 4; i++) await next(v.page).click();
    await on(v.page, 'line');
    for (const n of new Set(SLEEVES))
      await expect(v.page.locator(`.ft-board [data-midi="${v.low + n}"]`).first()).toBeInViewport({ ratio: 0.9 });
    await press(v, SLEEVES[0]);
    await v.context.close();
  }
});
