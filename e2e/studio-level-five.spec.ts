import { test, expect } from '@playwright/test';
import { main, next, on, press, visit, walk, type Opts, type Step, type Visit } from './helpers/studioLessons';

/**
 * Level 5, "Intervals", while it is being tried (23 December 2026): "How far
 * apart", "Two kinds of third", "Fourths and fifths", "Wide jumps", "By ear
 * alone" and "Work out a tune" (`/?try=count`, `third`, `fifth`, `wide`,
 * `guess`, `work`). What they say about music is checked in
 * src/studio/__tests__/.
 */
const TUNE = [[0, 0, 2, 0, 5, 4], [0, 0, 2, 0, 7, 5], [0, 0, 12, 9, 5, 4, 2], [10, 10, 9, 5, 7, 5]];
const count = async (v: Visit) => {
  for (const [i, line] of [[0, 2, 4], [0, 2, 4, 5, 7], [2, 4, 5, 7]].entries()) {
    if (i) await main(v.page).click();
    await press(v, ...line);
    await expect(v.page.locator('h1[data-verdict="right"]')).toBeVisible();
    if (!i) await v.look('count, one done');
  }
};
const EAR: Step = ['quiz', { ear: true }];
const LESSONS: Record<string, readonly Step[]> = {
  count: [['do', count], ['quiz'], ['read', [4, 7, 5, 7, 4]], EAR],
  third: [['read', [4, 9, 11]], ['read', [3, 7, 12]], EAR, ['read', [4, 0, 4, 0, 7, 4, 7, 4]], ['quiz']],
  fifth: [['both'], ['read', [5, 7, 12, 9, 12]], EAR, ['quiz']],
  wide: [['watch'], ['read', [9, 11, 12, 4, 0]], EAR, ['quiz']],
  guess: [EAR, EAR, EAR, ['hunt', [0, 4], [0, 7], [0, 5], [0, 12]]],
  work: [...TUNE.map((line): Step => ['hunt', line]), ['read', TUNE.flat()]],
};
/** Everything is played to its end on the first; the others are for how it looks. */
const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt', how: 'guitar' }, { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 }, { lang: 'en', w: 1440, h: 900, how: 'night' },
];
for (const [lesson, steps] of Object.entries(LESSONS))
  for (const [i, size] of SIZES.entries()) {
    const { lang, w = 390, h = 664, how } = size;
    test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(180_000);
      const v = await visit(browser, '/?try=' + lesson, size);
      await walk(v, steps, i > 0);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
  }

test('the whole tune is longer than the screen: the note to find stays in sight', async ({ browser }) => {
  const v = await visit(browser, '/?try=work', { w: 320, h: 568 });
  for (let i = 0; i < 4; i++) await next(v.page).click();
  await on(v.page, 'whole');
  for (const n of TUNE.flat().slice(0, 24)) {
    await press(v, n);
    // By where it stands: Safari's engine never calls a part of a drawing "in the viewport".
    await expect.poll(() => v.page.locator('.ft-here[data-look="next"]').evaluate((el) => {
      const [note, paper] = [el, el.closest('.ft-score')!].map((e) => e.getBoundingClientRect());
      return note.left >= paper.left - 2 && note.right <= paper.right + 2;
    })).toBe(true);
  }
  await v.context.close();
});
