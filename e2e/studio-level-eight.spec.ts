import { test, expect } from '@playwright/test';
import { next, on, press, visit, walk, type Opts, type Step } from './helpers/studioLessons';

/**
 * Level 8, "New sounds", the lessons of grade 4 (25 December 2026): "Melodic
 * minor", "Two strange scales", "Four kinds of chord", "Sevenths and the
 * tritone", "Which note is the beat" and "The bass line" (`/?try=melodic`,
 * `tones`, `aug`, `seventh`, `pulse`, `ground`). What they say about music is
 * checked in src/studio/__tests__/levelEightFacts.test.ts.
 */
const EAR: Step = ['quiz', { ear: true }];
const THERE_AND_BACK = [-3, -1, 0, 2, 4, 6, 8, 9, 7, 5, 4, 2, 0, -1, -3];
const BOURREE = [9, 11, 12, 11, 9, 8, 9, 11, 4, 6, 8, 9, 7, 5, 4, 2, 0, -1, 0, 2, 4, 2, 0, -1, -3];
const STEP = [1, 0.5, 0.5];
const BOURREE_BEATS = [0.5, 0.5, ...STEP, ...STEP, ...STEP, ...STEP, ...STEP, ...STEP, 0.5, 0.5, 0.5, 0.5, 1];
const HABANERA = [14, 13, 12, 12, 12, 11, 10, 9, 9, 9, 8, 7, 5];
const ELISE = [16, 15, 16, 15, 16, 11, 14, 12, 9];
const ELISE_BEATS = [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 1];
const LINE = [0, -1, 0, 4, 5, 7, -5, 0];
const ROUND = [12, 7, 9, 4, 5, 0, 5, 7];
/** A quarter note at the pace a line begins with: 72 beats a minute, a beat of a half note faster, of an eighth note slower. */
const QUARTER = 60_000 / 72;
/** A drum is struck once for each note, whichever it is. */
const taps = (...counts: readonly number[]) => counts.map((n) => Array.from({ length: n }, () => 4));
const LESSONS: Record<string, readonly Step[]> = {
  melodic: [['read', [6, 8, 9]], ['read', [7, 5, 4]], ['both'], EAR, ['read', THERE_AND_BACK], ['read', BOURREE]],
  tones: [['read', [1, 2, 3, 4, 5]], ['read', [2, 4, 6, 8, 10, 12]], EAR, ['read', HABANERA]],
  aug: [['stack', [8], [13], [15]], ['quiz'], EAR, ['stack', [5, 9], [12, 16]]],
  seventh: [['both'], ['read', [11, 6, 8]], EAR, ['quiz'], ['stack', [4, 12], [7, 11]]],
  pulse: [
    ['both'], ['quiz'], ['quiz'], ['time', ...taps(7, 8, 8)],
    ['clock', BOURREE, BOURREE_BEATS, QUARTER * 0.62], ['clock', ELISE, ELISE_BEATS, QUARTER * 1.5],
  ],
  ground: [['both'], EAR, ['quiz'], ['read', LINE], ['time', LINE], ['time', [...ROUND, ...ROUND, 12]]],
};
/** Everything is played to its end on the first; the others are for how it looks. */
const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt', how: 'guitar' }, { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 }, { lang: 'en', w: 1440, h: 900, how: 'night' },
];
for (const lesson of Object.keys(LESSONS))
  for (const [i, size] of SIZES.entries()) {
    const { lang, w = 390, h = 664, how } = size;
    test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const v = await visit(browser, '/?try=' + lesson, size);
      // The bass is an octave lower on the keyboard; on the guitar it is where it always was.
      await walk(lesson === 'ground' ? { ...v, low: 48 } : v, LESSONS[lesson], i > 0);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
  }

test('the keys and frets of the Bourrée are all in reach on the smallest phone', async ({ browser }) => {
  for (const how of [undefined, 'guitar']) {
    const v = await visit(browser, '/?try=melodic', { w: 320, h: 568, how });
    for (let i = 0; i < 5; i++) await next(v.page).click();
    await on(v.page, 'bach');
    for (const n of new Set(BOURREE))
      await expect(v.page.locator(`.ft-board [data-midi="${v.low + n}"]`).first()).toBeInViewport({ ratio: 0.9 });
    await press(v, BOURREE[0]);
    await v.context.close();
  }
});
