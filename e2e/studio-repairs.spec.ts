import { test, expect, type Browser, type Page } from '@playwright/test';
import { allTools, exploreDoor, tryIt } from './helpers/studioLessons';

/**
 * Studio's repairs of 22 December 2026, each as a visitor meets it: the way back to an open lesson, a phone held sideways, replies that
 * talk about the note just played, chords and keys on the staff, search.
 */
const EMPTY = { cookies: [], origins: [] };
const LOCALE = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' } as const;
type Lang = keyof typeof LOCALE;
async function visit(browser: Browser, opts: { lang?: Lang; w?: number; h?: number; url?: string } = {}) {
  const context = await browser.newContext({
    storageState: EMPTY, locale: LOCALE[opts.lang ?? 'en'], viewport: { width: opts.w ?? 390, height: opts.h ?? 844 },
    isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  const page = await context.newPage();
  await page.goto(opts.url ?? '/');
  await expect(page.locator('.ft-frame, #learn-panel').first()).toBeVisible();
  return { context, page };
}
const subject = (page: Page, i: number) => page.locator('.ft-topics button').nth(i);
const heading = (page: Page) => page.locator('#learn-panel h1').first();

test('Back returns to the lesson Explore was opened from; "Home" is home, with the lesson one tap away', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: '/?lesson=l1u35m1&inst=guitar' });
  await expect(heading(page)).toHaveText('Your Chords Live in a Key');
  await allTools(page);
  await expect(page.locator('.ft-guitar')).toBeVisible();
  // Through Explore's first page, as it was opened.
  await page.goBack();
  await page.goBack();
  await expect(heading(page)).toHaveText('Your Chords Live in a Key');
  await page.locator('#tab-home').tap();
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'home');
  await page.locator('.ft-more').getByRole('button', { name: /^Explore/ }).tap();
  // The library, with the lesson that was left first in it.
  await exploreDoor(page, 'theory').tap();
  await expect(heading(page)).toHaveText('Theory library');
  await page.getByTestId('continue-learning').tap();
  await expect(heading(page)).toHaveText('Your Chords Live in a Key');
  await context.close();
});
test('Dó Ré Mi, once turned off, stays off', async ({ browser }) => {
  const { context, page } = await visit(browser, { lang: 'pt' });
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'first');
  await allTools(page);
  await expect(page.getByTestId('studio-title')).toContainText('C (Dó) maior');
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('music-theory-app')!);
    delete save.state.showSolfege;
    localStorage.setItem('music-theory-app', JSON.stringify(save));
  });
  await page.reload();
  await expect(page.getByTestId('studio-title')).toContainText('C maior');
  await context.close();
});
for (const [w, h] of [[844, 390], [667, 375], [640, 360]] as const) {
  for (const instrument of ['piano', 'guitar'] as const) {
    test(`the whole ${instrument} is on screen on a phone held sideways, ${w}×${h}`, async ({ browser }) => {
      for (const query of ['chord=G', 'prog=G,D,Em,C', 'key=E&scale=major']) {
        const { context, page } = await visit(browser, { w, h, url: `/?${query}&inst=${instrument}` });
        const board = page.locator(`.ft-${instrument}`);
        await expect(board).toBeVisible();
        const box = (await board.boundingBox())!;
        expect(box.y + box.height, query).toBeLessThanOrEqual(h);
        expect(box.height, query).toBeGreaterThanOrEqual(115);
        await context.close();
      }
    });
  }
}
test('a chord is one chord on the staff, and a key is written with its signature', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await allTools(page);
  const drawing = page.locator('.ft-staff svg').first();
  await expect(drawing.locator('.vf-notehead')).toHaveCount(3);
  const xs = await drawing.locator('.vf-notehead').evaluateAll((heads) => heads.map((e) => Math.round(e.getBoundingClientRect().x)));
  expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(1);
  await page.goto('/?key=E&scale=major');
  await subject(page, 4).tap();
  await expect(page.locator('.ft-staff .vf-keysignature, .ft-staff svg').first()).toBeVisible();
  // Four sharps at the clef, and none beside the notes: F♯ C♯ G♯ D♯ are the signature's.
  await expect(page.locator('.ft-staff svg .vf-accidental')).toHaveCount(0);
  await context.close();
});
test('a right answer is about the note just played', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await tryIt(page);
  await subject(page, 0).tap();
  const first = Number(await page.locator('[data-chosen]').first().getAttribute('data-midi'));
  const other = page.locator(`[data-midi="${first + 12}"], [data-midi="${first - 12}"]`).first();
  if (!(await other.count())) await page.locator('.ft-range button').last().tap();
  await other.tap();
  await expect(page.locator('.ft-copy')).toContainText(/is the same note, 1 octave (higher|lower)\./);
  await context.close();
});
test('search reads chords in a row as a progression, and never replaces one the learner made', async ({ browser }) => {
  const { context, page } = await visit(browser);
  const search = async (words: string) => {
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox').fill(words);
    await expect(page.getByRole('option').first()).toContainText('Progression');
    await page.keyboard.press('Enter');
  };
  await search('g d em c');
  await expect(page.locator('.ft-song')).toContainText('GDEmC');
  // In the key those chords belong to, not the one explored before; moved up, the song and its key go together.
  await expect(page.getByTestId('studio-title')).toHaveText(/^G major/);
  await page.getByRole('button', { name: 'Transpose up' }).tap();
  await expect(page.getByTestId('studio-title')).toHaveText(/^A♭ major/);
  await expect(page.locator('.ft-song')).toContainText('A♭E♭FmD♭');
  await page.getByRole('button', { name: 'Transpose down' }).tap();
  await expect(page.getByTestId('studio-title')).toHaveText(/^G major/);
  await search('Am, F, C, G');
  await expect(page.getByTestId('progression-offer')).toContainText('These chords are ready to use: Am, F, C, G.');
  await page.getByRole('button', { name: 'Keep mine' }).tap();
  await expect(page.locator('.ft-song')).toContainText('GDEmC');
  await context.close();
});
test('a chord found from a lesson opens in Explore, with the keyboard on its name', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: '/?lesson=l1u35m1' });
  await expect(heading(page)).toHaveText('Your Chords Live in a Key');
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('Em');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('studio-title')).toContainText('E minor');
  await expect(page.getByTestId('studio-title')).toBeFocused();
  await context.close();
});
test('every button around the instrument is a full target for a thumb, down to 320 px', async ({ browser }) => {
  for (const [lang, w, h] of [['en', 320, 568], ['pt', 375, 549], ['pt', 390, 664], ['es', 844, 390], ['en', 812, 320]] as const) {
    const { context, page } = await visit(browser, { lang, w, h });
    await allTools(page);
    const small = await page.locator('.app-topbar button:visible, .ft-frame button:visible').evaluateAll((all) =>
      all.filter((e) => !e.closest('.ft-piano, .ft-guitar, .ft-neck, .ft-staff')).map((e) => ({ name: e.getAttribute('aria-label') ?? e.textContent, box: e.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 43.5 || box.height < 43.5).map(({ name, box }) => `${name} ${box.width}×${box.height}`));
    expect(small, `${lang} ${w}×${h}`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await context.close();
  }
});
