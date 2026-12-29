import { test, expect } from '@playwright/test';
import { onWay, read, time, type Way } from './helpers/studioLevel';
import { next, on, press, visit, walk, type Opts, type Step } from './helpers/studioLessons';

/**
 * Level 9, "Real pieces", the lessons of grade 5 (26 December 2026): "The
 * dominant seventh", "Cadences in a real piece", "Modes", "Scales from
 * elsewhere" and "Ornaments" (`/?try=dominant`, `close`, `modes`, `travel`,
 * `ornament`); "A whole piece" is in studio-both-hands.spec.ts. Their tunes are
 * held to the printed scores in src/studio/__tests__/levelNineFacts.test.ts.
 */
const EAR: Step = ['quiz', { ear: true }];
const SWAY = [0.75, 0.25, 0.5, 1, 0.5];
const THEME = [
  4,
  5,
  4,
  7,
  7,
  2,
  4,
  2,
  5,
  5,
  0,
  0,
  2,
  2,
  4,
  7,
  5,
  4,
  2,
  4,
  5,
  4,
  7,
  7,
  2,
  4,
  2,
  5,
  5,
  0,
  2,
  4,
  5,
  4,
  2,
  0,
  null,
];
const THEME_BEATS = [
  ...SWAY,
  ...SWAY,
  1,
  0.5,
  1,
  0.5,
  1,
  0.25,
  0.25,
  1,
  0.5,
  ...SWAY,
  ...SWAY,
  1,
  0.5,
  1,
  0.5,
  1,
  0.5,
  1,
  0.5,
];
const HEAVE = [0.5, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.5, 0.5, 0.5];
const SAILOR = [
  9, 9, 9, 9, 9, 9, 9, 2, 5, 9, 7, 7, 7, 7, 7, 7, 7, 0, 4, 7, 9, 9, 9, 9, 9, 9, 9, 11, 12, 14, 12, 9, 7, 4, 2,
  2,
];
const SAILOR_BEATS = [
  ...HEAVE,
  ...HEAVE,
  0.5,
  0.25,
  0.25,
  0.5,
  0.25,
  0.25,
  0.5,
  0.5,
  0.5,
  0.5,
  0.5,
  0.5,
  0.5,
  0.5,
  1,
  1,
];
const HAVA = [4, 4, 8, 5, 4, 8, 8, 11, 9, 8, 9, 9, 12, 11, 9, 8, 5, 4, 5, 4];
const HORA = [1, 1.5, 0.5, 0.5, 0.5];
const HAVA_BEATS = [...HORA, ...HORA, ...HORA, 1, 0.25, 0.25, 0.5, 2];
const ANSWER = [8, 8, 5, 4, 4, 4, 5, 5, 4, 2, 2, 2, 2, 5, 4, 2, 2, 9, 8, 5, 4, 5, 4];
const TURNS = [11, 9, 8, 9, 12, null, 14, 12, 11, 12, 16];
const TURCA = [...TURNS, null, 17, 16, 15, 16, 23, 21, 20, 21, 23, 21, 20, 21, 24];
/** A quarter note at the pace a line begins with: 72 beats a minute, in 6/8 a little faster. */
const QUARTER = 60_000 / 72;
const dominant = (
  way: Way,
  sevenths: readonly number[],
  homes: readonly (readonly number[])[],
): readonly Step[] => [
  ['stack', ...sevenths.map((n) => [n])],
  ['quiz'],
  EAR,
  ['stack', ...homes],
  read(onWay(way, 'dominant.hand')),
  time(onWay(way, 'dominant.party')),
];
/** On the guitar the chords that one hand can hold near the nut. */
const ON_GUITAR: Record<string, readonly Step[]> = {
  dominant: dominant(
    'guitar',
    [12, 7, 17],
    [
      [7, 11],
      [12, 16],
    ],
  ),
};
const LESSONS: Record<string, readonly Step[]> = {
  dominant: dominant(
    'piano',
    [5, 10, 12],
    [
      [0, 4],
      [5, 9],
    ],
  ),
  close: [['both'], ['quiz'], EAR, ['read', THEME], ['clock', THEME, THEME_BEATS, QUARTER * 0.8]],
  modes: [['both'], ['both'], ['quiz'], EAR, ['read', SAILOR], ['clock', SAILOR, SAILOR_BEATS, QUARTER]],
  travel: [
    ['read', [5, 8, 9, 11, 12, 14, 16]],
    ['read', [-1, 0, 3, 4, 5, 8, 9]],
    ['quiz'],
    EAR,
    ['read', [...HAVA, ...ANSWER]],
    ['clock', HAVA, HAVA_BEATS, QUARTER],
  ],
  ornament: [['both'], ['both'], ['quiz'], EAR, ['read', TURNS], ['time', TURNS, TURCA]],
};
/** Everything is played to its end on the first; the others are for how it looks. */
const SIZES: readonly Opts[] = [
  { lang: 'en' },
  { lang: 'pt', how: 'guitar' },
  { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 },
  { lang: 'en', w: 1440, h: 900, how: 'night' },
];
for (const lesson of Object.keys(LESSONS))
  for (const [i, size] of SIZES.entries()) {
    const { lang, w = 390, h = 664, how } = size;
    test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(300_000);
      const v = await visit(browser, '/?try=' + lesson, size);
      await walk(v, (how === 'guitar' && ON_GUITAR[lesson]) || LESSONS[lesson], i > 0);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
  }

test('the keys and frets of the Turkish March are all in reach on the smallest phone', async ({
  browser,
}) => {
  for (const how of [undefined, 'guitar']) {
    const v = await visit(browser, '/?try=ornament', { w: 320, h: 568, how });
    for (let i = 0; i < 4; i++) await next(v.page).click();
    await on(v.page, 'play');
    for (const n of new Set(TURNS))
      if (n !== null)
        await expect(v.page.locator(`.ft-board [data-midi="${v.low + n}"]`).first()).toBeInViewport({
          ratio: 0.9,
        });
    await press(v, 11);
    await v.context.close();
  }
});
