import { test, expect, type Browser } from '@playwright/test';
import { main, next, on, perform, press, visit, type Opts } from './helpers/studioLessons';

/**
 * "Songs you can play", on the path while it is being tried (`/?try=start`,
 * 23 December 2026): the songs of the course, whole, each from the lesson that
 * teaches the last of what it needs. Their notes are checked in
 * src/studio/__tests__/tunes.test.ts.
 */
const BUNS = [4, 2, 0, 4, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 2, 0];
const LESSONS = {
  some: ['page', 'eighth', 'dot'],
  all: ['page', 'eighth', 'dot', 'dance', 'more', 'sign', 'work', 'song'],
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
  await on(v.page, 'path');
  return v;
}
const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt', how: 'guitar' }, { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 }, { lang: 'en', w: 1440, h: 900, how: 'night' },
];
const NAMES = ['hans', 'buns', 'joy', 'cuckoo', 'star', 'moon', 'jacques', 'birthday', 'saints'];
for (const size of SIZES) {
  const { lang, w = 390, h = 664, how } = size;
  test(`the list and each song fit and read well: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const v = await open(browser, LESSONS.all, size);
    const { page, look } = v;
    await page.locator('.ft-levels button').first().click();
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

test('a song is earned by its lesson, played, played in time, and wears its mark', async ({ browser }) => {
  test.setTimeout(90_000);
  const v = await open(browser, LESSONS.some);
  const { page, look, low } = v;
  await expect(page.locator('.ft-levels button').first()).toContainText('Songs you can play · 3');
  await page.locator('.ft-levels button').first().click();
  await expect(page.locator('.ft-tally')).toHaveText('3 / 9');
  await expect(page.locator('.ft-levels p')).toHaveCount(6);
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
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { name: /Hot Cross Buns/ }).getByLabel(/played whole/)).toBeVisible();
  // Back, twice, as a phone does it: from the list to the path, and it is all still there after a reload.
  await page.goBack();
  await on(page, 'path');
  await page.reload();
  await page.locator('.ft-levels button').first().click();
  await expect(page.getByLabel(/played whole/)).toHaveCount(1);
  await page.getByRole('button', { name: /Ode to Joy/ }).click();
  await page.goBack();
  await on(page, 'songs');
  // The Learn tab goes back to the path.
  await page.getByRole('tab', { name: 'Learn' }).or(page.getByRole('button', { name: 'Learn', exact: true })).first().click();
  await on(page, 'path');
  await v.context.close();
});

test('nobody is shown an empty list', async ({ browser }) => {
  const v = await open(browser, ['staff', 'guide']);
  await expect(v.page.locator('.ft-levels')).not.toContainText('Songs you can play');
  await v.context.close();
});
