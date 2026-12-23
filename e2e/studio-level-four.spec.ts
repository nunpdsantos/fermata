import { test, expect } from '@playwright/test';
import { next, on, press, visit, walk, type Opts, type Step } from './helpers/studioLessons';

/**
 * Level 4, "Scales and keys", while it is being tried (23 December 2026):
 * "Three more notes", "Half and whole steps", "Sharps and flats", "The major
 * scale", "Major and minor" and "Two keys" (`/?try=more`, `half`, `black`,
 * `scale`, `minor`, `sign`). What they say about music is checked in
 * src/studio/__tests__/.
 */
const STAR = [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0];
const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12];
const DARK_JACQUES = [0, 2, 3, 0, 0, 2, 3, 0, 3, 5, 7, 3, 5, 7];
const ODE = [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2];
const LESSONS: Record<string, readonly Step[]> = {
  more: [['read', [9, 11, 12]], ['quiz'], ['quiz', { columns: true }], ['read', [7, 9, 11, 12, 11, 9, 7, 9, 7, 12]], ['time', STAR]],
  half: [['read', [1, 5, 8, 12]], ['read', [2, 9, 6, 11]], ['quiz', { ear: true }], ['quiz']],
  black: [['read', [6, 10, 1, 3]], ['quiz'], ['read', [5, 6, 5, 7, 9, 10, 9, 4, 3, 2, 1, 2]], ['read', [2, 3, 4, 12, 4, 12, 4, 12]]],
  scale: [['read', MAJOR.slice(1)], ['time', MAJOR], ['quiz', { ear: true }], ['read', MAJOR.slice(1).map((n) => n + 5)]],
  minor: [['both'], ['quiz', { ear: true }], ['read', [0, 2, 3, 5, 7, 5, 3, 2, 3, 0]], ['time', DARK_JACQUES]],
  sign: [['both'], ['quiz', { columns: true }], ['read', [9, 9, 9, 9, 4, 4, 9, 7, 6, 4, 2]], ['quiz'], ['time', ODE, ODE.map((n) => n + 5)]],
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

test('the scale of F is all on screen, on the keys and on the frets', async ({ browser }) => {
  for (const how of [undefined, 'guitar']) {
    const v = await visit(browser, '/?try=scale', { how });
    for (let i = 0; i < 3; i++) await next(v.page).click();
    await on(v.page, 'other');
    for (let n = 5; n <= 17; n++) await expect(v.page.locator(`.ft-board [data-midi="${v.low + n}"]`).first()).toBeInViewport({ ratio: 0.5 });
    await v.context.close();
  }
});
test('a key signature is written before the notes, and the note it changes has no sign of its own', async ({ browser }) => {
  const v = await visit(browser, '/?try=sign');
  for (let i = 0; i < 2; i++) await next(v.page).click();
  await on(v.page, 'moon');
  await expect(v.page.getByRole('img', { name: /key signature: 1 sharp/ })).toBeVisible();
  await expect(v.page.locator('.ft-clef path[d^="M"]').last()).toBeVisible();
  await expect(v.page.locator('.ft-score > div > svg').first().locator('.ft-head path.ft-solid')).toHaveCount(0);
  await press(v, 9, 9, 9, 9, 4, 4, 9, 7, 5);
  await expect(v.page.locator('h1[data-verdict="wrong"]')).toBeVisible();
  await v.context.close();
});
