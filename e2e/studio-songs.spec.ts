import { test, expect, type Browser } from '@playwright/test';
import { main, next, on, perform, press, visit, type Opts } from './helpers/studioLessons';

/**
 * "Songs", at home (23 December 2026): the songs of the course, whole. Every one opens (since
 * 26 December 2026): the green key shows the way until the lesson that teaches it is done. Listed a grade at a time
 * (release 37). Their notes are checked in src/studio/__tests__/tunes.test.ts and songbook.test.ts.
 */
const BUNS = [4, 2, 0, 4, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 2, 0];
const LESSONS = {
  some: ['page', 'eighth', 'dot'],
  all: ['page', 'eighth', 'dot', 'dance', 'more', 'sign', 'third', 'work', 'song', 'lead', 'swing', 'circle', 'grand', 'melodic', 'tones', 'aug', 'seventh', 'pulse', 'ground', 'close', 'modes', 'travel', 'ornament', 'both', 'walk', 'piece', 'sixth', 'trio', 'off', 'touch', 'broken', 'round', 'dominant', 'whole', 'soft', 'turn', 'gallop'],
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
const WIDE = /^(Too wide|Muito aberto|¿Muy abierto)\?/;
const SONGS = { en: 'Songs', pt: 'Canções', es: 'Canciones' } as const;
/** How many each grade has: the songs, and before them the pieces for two hands, on each instrument. */
const SHELVES = [13, 14, 16, 9, 8];
const FOR_TWO = { piano: [0, 5, 7, 5, 4], guitar: [0, 5, 7, 3, 5] };
const ALL = SHELVES.reduce((a, b) => a + b) + FOR_TWO.piano.reduce((a, b) => a + b);
for (const size of SIZES) {
  const { lang = 'en', w = 390, h = 664, how } = size;
  for (const [i, count] of SHELVES.entries())
    test(`grade ${i + 1}: the list and each song fit and read well: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const v = await open(browser, LESSONS.all, size);
      const { page, look } = v;
      await page.locator('.ft-more').getByRole('button', { name: SONGS[lang] }).click();
      await on(page, 'songs');
      const grade = page.locator('.ft-grades button').nth(i);
      await grade.click();
      await expect(grade).toHaveAttribute('aria-pressed', 'true');
      const rows = page.locator('.ft-levels button');
      const forTwo = FOR_TWO[how === 'guitar' ? 'guitar' : 'piano'][i];
      await expect(rows).toHaveCount(forTwo + count);
      const names = await rows.locator('cite').allTextContents();
      for (const [k, name] of names.entries()) {
        await rows.nth(k).click();
        // "Happy Birthday" has shorter notes than the course writes: there is no beat to play it with.
        const steps = k < forTwo ? ['right', 'left', 'both', 'time'] : (await page.locator('.ft-dots').count()) ? ['pace', 'time'] : ['pace'];
        await on(page, steps[0]);
        // Where the right hand has to open wide, how to spare it is said first, in the place of the name.
        const wide = k < forTwo && (await page.locator('.ft-copy', { hasText: WIDE }).count());
        if (!wide) await expect(page.locator('cite')).toHaveText(name);
        for (const [s, step] of steps.entries()) {
          if (s) await next(page).click();
          await on(page, step);
          await look(`${name}, ${step}`);
          if (step !== 'both') continue;
          // "Help" writes names beside the clefs, however small the staves are.
          const help = page.locator('.ft-actions button[aria-pressed]').filter({ has: page.locator('b') });
          await help.click();
          await expect(help).toHaveAttribute('aria-pressed', 'true');
          await look(`${name}, ${step}, helped`);
        }
        // Back, a screen at a time, to the shelf it came from.
        for (const step of [...steps].reverse().slice(1)) {
          await page.locator('.ft-foot button').first().click();
          await on(page, step);
        }
        await page.locator('.ft-foot button').first().click();
        await on(page, 'songs');
        await expect(rows).toHaveCount(forTwo + count);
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
  await expect(page.locator('.ft-tally')).toHaveText(`0 of ${ALL} played`);
  await expect(page.locator('.ft-levels button')).toHaveCount(SHELVES[0]);
  // Those whose lesson is still to come say which it is.
  await expect(page.locator('.ft-levels button small').filter({ hasText: 'Lesson: ' })).toHaveCount(SHELVES[0] - 5);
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
  // One back to its first screen, and one more to the list.
  for (const step of ['pace', 'songs']) {
    await page.locator('.ft-foot button').first().click();
    await on(page, step);
  }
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
  // A song of another grade, and back: that grade is the one listed.
  await page.locator('.ft-grades button').nth(3).click();
  await page.getByRole('button', { name: /Danny Boy/ }).click();
  await on(page, 'pace');
  await page.goBack();
  await expect(page.locator('.ft-grades button').nth(3)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.ft-grades button').first().click();
  // "Home" goes there from a song at once, and from the list.
  await page.getByRole('button', { name: /Ode to Joy/ }).click();
  await page.locator('#tab-home').click();
  await on(page, 'home');
  await page.locator('.ft-more').getByRole('button', { name: SONGS.en }).click();
  await page.locator('#tab-home').click();
  await on(page, 'home');
  await v.context.close();
});

test('whoever knows nothing yet opens any song and is led by the green key', async ({ browser }) => {
  const v = await open(browser, []);
  await v.page.locator('.ft-more').getByRole('button', { name: SONGS.en }).click();
  await expect(v.page.locator('h1.ft-question')).toHaveText('Pick a song');
  await expect(v.page.locator('.ft-levels button').first()).toContainText('Lesson: A whole page');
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

// "London Bridge" has a dotted eighth, which is a lesson of grade 3: played at one's own pace, it says so.
for (const size of [{ lang: 'en', w: 320, h: 568 }, { lang: 'pt', w: 360, h: 640, how: 'guitar' }, { lang: 'es' }] as const)
  for (const song of ['london', 'birthday', 'two'] as const)
    test(`a song whose rhythm is still to be taught leads to the next one, and nobody is kept from it: ${song}, ${size.lang} ${size.w ?? 390}`, async ({ browser }) => {
      const way = 'how' in size ? 'thumb' : 'hands';
      const v = await open(browser, LESSONS.some, size);
      const { page, look } = v;
      await page.goto(`/?song=${song === 'two' ? `${way}-birthday` : song}`);
      if (song === 'two') {
        await on(page, 'right');
        for (const step of ['left', 'both']) {
          await next(page).click();
          await on(page, step);
        }
      } else await on(page, 'pace');
      // The green keys show the way, one after another or two at once.
      const won = page.locator('h1[data-verdict="right"]');
      await expect(async () => {
        for (let i = 0; i < 12 && !(await won.count()); i++)
          await page.locator('.ft-board [data-target="true"]').first().click({ timeout: 1000 });
        await expect(won).toBeVisible({ timeout: 50 });
      }).toPass({ timeout: 40_000 });
      const said = page.locator('.ft-copy');
      await expect(said).toContainText(/“.+”, (grade|grau|grado) 3\./);
      await look(`${song}, played`);
      await expect(next(page)).toHaveAttribute('data-ready', 'true');
      await expect(next(page)).toHaveText(/song|canç|canci/i);
      const now = said.getByRole('button');
      if (song === 'birthday') await expect(now).toHaveCount(0);
      else {
        await now.click();
        await on(page, 'time');
        await look(`${song}, with the beat all the same`);
      }
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
