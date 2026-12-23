import { test, expect } from '@playwright/test';
import { main, next, on, perform, visit, walk, type Beats, type Opts, type Step } from './helpers/studioLessons';

/**
 * Level 3, "Keeping time", while it is being tried (23 December 2026): "Two to
 * a beat", "Silences", "Counting in three", "The dot", "Copy the rhythm" and
 * "A little dance" (`/?try=eighth`, `rest`, `three`, `dot`, `copy`, `dance`).
 * What they say about music, and how a rhythm is judged, is checked in
 * src/studio/__tests__/.
 */
const BUNS = [4, 2, 0, 4, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 2, 0];
const HOLES = [4, 4, 7, null, 5, 5, 2, null, 4, null, 2, null, 0, null];
const WALTZ = [4, 7, 7, 2, 5, 5, 4, 5, 2, 0];
const ODE = [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2];
const CUCKOO = [[4, 0, null, 4, 0, null, 2, 0, 2, 0], [2, 2, 4, 5, 2, 4, 4, 5, 7, 4], [7, 4, 7, 4, 5, 4, 2, 0]];
const EASY: Beats[] = [[1, 1, 2], [0.5, 0.5, 1, 2], [1, 0.5, 0.5, 2], [0.5, 0.5, 0.5, 0.5, 1, 1]];
const HARD: Beats[] = [[1, 1, -1, 1], [1.5, 0.5, 2], [0.5, 0.5, -1, 1, 1], [1.5, 0.5, 0.5, 0.5, 1]];
const LESSONS: Record<string, readonly Step[]> = {
  eighth: [['watch'], ['quiz', { ear: true }], ['time', BUNS], ['read', BUNS], ['time', BUNS]],
  rest: [['watch'], ['quiz'], ['time', HOLES], ['time', HOLES]],
  three: [['watch'], ['quiz', { ear: true }], ['quiz'], ['time', WALTZ], ['time', WALTZ]],
  dot: [['watch'], ['quiz'], ['quiz', { ear: true }], ['time', ODE], ['time', ODE]],
  copy: [['echo', EASY], ['quiz', { ear: true }], ['echo', HARD], ['quiz', { ear: true }]],
  dance: [['read', CUCKOO[0]], ['read', CUCKOO[1]], ['read', CUCKOO[2]], ['time', CUCKOO.flat()]],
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

test('three or four: nothing on the page says which before it is answered', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=three');
  await next(page).click();
  await on(page, 'ear');
  await expect(page.locator('.ft-figure')).toHaveCount(0);
  await expect(page.getByRole('img', { name: /Staff/ })).not.toHaveAccessibleName(/\/4/);
  await main(page).click();
  await page.locator('.ft-choices button[data-call]').first().click({ timeout: 15_000 });
  await expect(page.locator('.ft-figure')).toHaveCount(2);
  await context.close();
});

test('something played in a silence shows there, and the next go is slower', async ({ browser }) => {
  test.setTimeout(60_000);
  const { context, page } = await visit(browser, '/?try=rest');
  for (let i = 0; i < 2; i++) await next(page).click();
  await on(page, 'tap');
  await main(page).click();
  await perform(page, HOLES.map((n) => n ?? 4));
  await expect(page.locator('h1[data-verdict="wrong"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.ft-rest[data-look="wrong"]')).toHaveCount(HOLES.filter((n) => n === null).length);
  await expect(main(page)).toHaveText(/slower/);
  await context.close();
});
test('a half rest stands on its line and a whole one hangs from it, and the line is there to see', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=rest');
  await next(page).click();
  await on(page, 'sign');
  const signs = await page.locator('.ft-choices button').evaluateAll((all) =>
    all.map((b) => {
      const line = b.querySelector('.ft-ledger');
      if (!line) return null;
      const [l, r] = [line, b.querySelector('rect')!].map((x) => x.getBoundingClientRect());
      return { seen: getComputedStyle(line).stroke !== 'none', wider: l.width > r.width, over: r.top + r.height / 2 < l.top + l.height / 2 };
    }),
  );
  expect(signs).toEqual([null, { seen: true, wider: true, over: true }, { seen: true, wider: true, over: false }]);
  await context.close();
});
