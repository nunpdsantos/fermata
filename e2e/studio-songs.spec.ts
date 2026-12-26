import { test, expect, type Browser } from '@playwright/test';
import { main, next, on, perform, press, visit, type Opts } from './helpers/studioLessons';

/**
 * "Songs", at home (23 December 2026): the songs of the course, whole. Every one opens (since
 * 26 December 2026): the green key shows the way until the lesson that teaches it is done. Their notes are checked in
 * src/studio/__tests__/tunes.test.ts.
 */
const BUNS = [4, 2, 0, 4, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 2, 0];
const LESSONS = {
  some: ['page', 'eighth', 'dot'],
  all: ['page', 'eighth', 'dot', 'dance', 'more', 'sign', 'work', 'song', 'lead', 'swing', 'circle', 'pulse', 'ground', 'close', 'modes', 'travel', 'ornament', 'whole'],
};
async function open(browser: Browser, done: readonly string[], size: Opts = {}) {
  const v = await visit(browser, '/?try=start', size);
  await v.page.evaluate((done) => {
    localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true }));
    localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({
      open: null, at: Object.fromEntries(done.map((id) => [id, { step: 0, runs: 1, done: true }])),
    }));
  }, done);
  await v.page.reload();
  await on(v.page, 'home');
  return v;
}
const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt', how: 'guitar' }, { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 }, { lang: 'en', w: 1440, h: 900, how: 'night' },
];
const SONGS = { en: 'Songs', pt: 'Canções', es: 'Canciones' } as const;
const NAMES = ['hans', 'buns', 'joy', 'cuckoo', 'star', 'moon', 'jacques', 'birthday', 'saints', 'merry', 'row', 'green', 'bourree', 'elise', 'canon', 'mozart', 'sailor', 'hava', 'turca', 'minuet'];
for (const size of SIZES) {
  const { lang = 'en', w = 390, h = 664, how } = size;
  test(`the list and each song fit and read well: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const v = await open(browser, LESSONS.all, size);
    const { page, look } = v;
    await page.locator('.ft-more').getByRole('button', { name: SONGS[lang] }).click();
    await on(page, 'songs');
    await expect(page.locator('.ft-levels button')).toHaveCount(NAMES.length);
    for (const [i, name] of NAMES.entries()) {
      await page.locator('.ft-levels button').nth(i).click();
      await on(page, 'pace');
      await look(name);
      if (name !== 'birthday') {
        await next(page).click();
        await on(page, 'time');
        await look(name + ', with the beat');
      }
      await page.locator('.ft-foot button').first().click();
      await on(page, 'songs');
    }
    expect(v.errors).toEqual([]);
    await v.context.close();
  });
}

test('a song is read once its lesson is done, played, played in time, and wears its mark', async ({ browser }) => {
  test.setTimeout(90_000);
  const v = await open(browser, LESSONS.some);
  const { page, look, low } = v;
  await page.locator('.ft-more').getByRole('button', { name: SONGS.en }).click();
  await expect(page.locator('h1.ft-question')).toHaveText('Pick a song');
  await expect(page.locator('.ft-tally')).toHaveText('0 / 20');
  await expect(page.locator('.ft-levels button')).toHaveCount(20);
  // Those whose lesson is still to come say which grade it is in.
  await expect(page.locator('.ft-levels button small')).toHaveCount(17);
  await page.getByRole('button', { name: /Hot Cross Buns/ }).click();
  // It may be heard before it is played, and playing stops it.
  await main(page).click();
  await expect(page.locator('.ft-here[data-look="on"]')).toBeVisible();
  await press(v, ...BUNS);
  await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
  await look('played');
  await expect(next(page)).toHaveAttribute('data-ready', 'true');
  await next(page).click();
  await main(page).click();
  await perform(page, BUNS.map((n) => low + n));
  await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 40_000 });
  await look('played in time');
  await page.locator('.ft-foot button').first().click();
  await expect(page.getByRole('button', { name: /Hot Cross Buns/ }).getByLabel(/played whole/)).toBeVisible();
  // Back, as a phone does it: from the list home, and it is all still there after a reload.
  await page.goBack();
  await on(page, 'home');
  await page.reload();
  await page.locator('.ft-more').getByRole('button', { name: SONGS.en }).click();
  await expect(page.getByLabel(/played whole/)).toHaveCount(1);
  await page.getByRole('button', { name: /Ode to Joy/ }).click();
  await page.goBack();
  await on(page, 'songs');
  // "Home" goes there from a song at once, and so does the Learn tab.
  await page.getByRole('button', { name: /Ode to Joy/ }).click();
  await page.locator('.ft-tomap').click();
  await on(page, 'home');
  await page.locator('.ft-more').getByRole('button', { name: SONGS.en }).click();
  await page.getByRole('tab', { name: 'Learn' }).or(page.getByRole('button', { name: 'Learn', exact: true })).first().click();
  await on(page, 'home');
  await v.context.close();
});

test('whoever knows nothing yet opens any song and is led by the green key', async ({ browser }) => {
  const v = await open(browser, []);
  await v.page.locator('.ft-more').getByRole('button', { name: SONGS.en }).click();
  await expect(v.page.locator('h1.ft-question')).toHaveText('Pick a song');
  await expect(v.page.locator('.ft-levels button').first()).toContainText('Grade 1 · First notes');
  await v.page.getByRole('button', { name: /Hot Cross Buns/ }).click();
  await expect(v.page.locator('h1.ft-question')).toHaveText('Tap the green key');
  await v.look('guided');
  for (const n of BUNS) {
    await expect(v.page.locator('[data-target]')).toHaveAttribute('data-midi', String(v.low + n));
    await press(v, n);
  }
  await expect(v.page.locator('h1[data-verdict="right"]')).toBeVisible();
  await v.context.close();
});
