import { test, expect, type Page } from '@playwright/test';
import { small } from '../src/fermatinaMark';
import { allTools, compareIt } from './helpers/studioLessons';

test.use({
  storageState: { cookies: [], origins: [] },
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  contextOptions: { reducedMotion: 'reduce' },
});

async function enter(page: Page, value: string) {
  await page.getByTestId('studio-title').tap();
  await page.locator('.ft-sheet form input').fill(value);
  await page.locator('.ft-sheet form button').tap();
  await expect(page.locator('.ft-sheet')).toBeHidden();
}
async function checkNotes(page: Page, bass?: number) {
  await expect
    .poll(async () => {
      const notes = await page
        .locator('[data-score]')
        .evaluateAll((xs) => xs.map((x) => Number(x.getAttribute('data-score'))));
      const keys = await page
        .locator('[data-chosen]')
        .evaluateAll((xs) => xs.map((x) => Number(x.getAttribute('data-midi'))).sort((a, b) => a - b));
      return !!notes.length && (bass === undefined || notes[0] % 12 === bass) && notes.join() === keys.join();
    })
    .toBe(true);
}
test('the fermata stays clear of the name and the navigation across phone and tablet widths', async ({ page }) => {
  await page.goto('/?lang=en');
  for (const mark of await page.locator('.app-mark path').all()) await expect(mark).toHaveAttribute('d', small.arc);
  // On a phone the mark stands on "Home", and the name gives way to the three places.
  for (const [width, gap] of [[375, 0], [381, 0], [390, 0], [820, 7], [1024, 8]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const mark = (await page.locator('.app-mark:visible').boundingBox())!;
    const brand = await page.locator('.app-brand').boundingBox();
    const nav = (await page.locator('.ft-paths').boundingBox())!;
    if (!gap) {
      expect(brand).toBeNull();
      const word = await page.locator('#tab-home').evaluate((e) => {
        const range = document.createRange();
        range.selectNodeContents(e.lastChild!);
        return range.getBoundingClientRect().left;
      });
      expect(mark.x).toBeGreaterThanOrEqual(nav.x);
      // Six pixels, or what a wide letter leaves of them.
      expect(word - mark.x - mark.width).toBeGreaterThan(1.9);
      expect(word - mark.x - mark.width).toBeLessThan(6.1);
      continue;
    }
    expect(brand!.x - mark.x - mark.width).toBeCloseTo(gap);
    expect(brand!.x + brand!.width).toBeLessThan(nav.x);
  }
});

test('a chord and its minor side by side, Explore keeps the inversion on piano and guitar and opens the corresponding lesson', async ({
  page,
}) => {
  await page.goto('/');
  await compareIt(page);
  await expect(page.locator('.ft-question')).toHaveText('C major');
  await page.getByRole('button', { name: 'Play C major' }).tap();
  await page.getByRole('button', { name: 'Try minor' }).tap();
  await expect(page.locator('.ft-comparison')).toContainText('E → E♭');
  await expect(page.locator('[data-score][data-change]')).toHaveAttribute('data-score', '63');
  await expect(page.locator('[data-midi][data-change]')).toHaveAttribute('data-midi', '63');
  await page.getByRole('button', { name: 'Try major' }).tap();
  await expect(page.locator('[data-midi][data-change]')).toHaveAttribute('data-midi', '64');
  // Back from the question to what it is about.
  await page.locator('.ft-back').tap();
  await expect(page.locator('.ft-frame')).toHaveAttribute('data-path', 'explore');
  await enter(page, 'Cmaj7/E');
  await checkNotes(page, 4);
  await page.getByRole('button', { name: 'Next voicing' }).tap();
  await checkNotes(page, 4);
  await page.locator('.ft-voice').tap();
  await page.getByRole('button', { name: 'Guitar', exact: true }).tap();
  // The first time, how its neck is seen: as it is, the nut on the right.
  await page.getByRole('button', { name: 'Facing you' }).tap();
  await expect(page.locator('.ft-guitar')).toBeVisible();
  await checkNotes(page, 4);
  await page.locator('.ft-links button').last().tap();
  await page.locator('.ft-sheet .ft-list').first().tap();
  await expect(page.locator('#learn-panel h1').first()).toContainText('Seventh Chord Inversions');
  await page.goBack();
  await checkNotes(page, 4);
});
test('keys and transposing a song, which is there again after a reload', async ({
  page,
}) => {
  await page.goto('/');
  await allTools(page);
  await page.locator('.ft-topics button').filter({ hasText: 'Keys' }).tap();
  await page.locator('.cof-root svg [role=button]').first().tap();
  await page.locator('.ft-degrees button').nth(4).tap();
  await checkNotes(page);
  await page.locator('.ft-topics button').last().tap();
  await enter(page, 'C G Am F');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Transpose up' }).tap();
  await expect(page.locator('.ft-song')).toContainText('C♯m');
  await page.reload();
  await expect(page.locator('.ft-song')).toContainText('C♯m');
});

// The first edition, Classic, left the app in December 2026: its choice and its addresses mean nothing now.
test('whoever had chosen the old edition, or kept its address, opens the app with everything they had', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.clear();
    localStorage.setItem('fermatina.edition', 'classic');
    localStorage.setItem('fermata-welcome-v1', 'seen');
    localStorage.setItem('music-theory-app', JSON.stringify({ version: 6, state: { lastView: 'explore', language: 'en', instrument: 'guitar', themeMode: 'fermata-night' } }));
    localStorage.setItem('music-theory-progress', JSON.stringify({ version: 4, state: { progress: { completedModules: ['l1u1m1'], moduleProgress: {} } } }));
  });
  const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('music-theory-progress')!).state.progress.completedModules);
  for (const address of ['/', '/?classic=1&view=explore', '/?studio=0', '/?studio=0&view=learn']) {
    await page.goto(address);
    await expect(page.locator('html')).toHaveClass(/ft-studio/);
    await expect(page.locator('#tab-drill')).toHaveCount(0);
    await page.getByTestId('app-menu').tap();
    await expect(page.getByRole('menuitem', { name: 'Theory lessons' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: /Classic|new version/ })).toHaveCount(0);
    await page.keyboard.press('Escape');
    expect(await progress()).toContain('l1u1m1');
  }
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('music-theory-app')!).state)).toMatchObject({ instrument: 'guitar', themeMode: 'fermata-night' });
});

test('open strings are playable outside the nut on either side and follow the capo', async ({ page }) => {
  await page.goto('/');
  await compareIt(page);
  await page.locator('.ft-voice').tap();
  await page.getByRole('button', { name: 'Guitar', exact: true }).tap();
  // The first time, how its neck is seen: as it is, the nut on the right.
  await page.getByRole('button', { name: 'Facing you' }).tap();
  const open = page.locator('.ft-neck button[data-open]');
  const selected = page.locator('.ft-neck [data-open][data-chosen]');
  await expect(open).toHaveCount(6);
  // The open C, x32010: strings 3 and 1 ring open.
  await expect(selected).toHaveText(['G', 'E']);
  await expect(selected.first()).toHaveAccessibleName(/string 3 · Open/);
  await expect(selected.first().locator('span')).toHaveCSS('border-top-width', '2px');
  await expect(page.locator('.ft-space [data-chosen] span').first()).toHaveCSS('border-top-width', '0px');
  const positions = async () => {
    const string = page.locator('.ft-string').first();
    const openBox = (await string.locator('button[data-open]').boundingBox())!;
    const fretted = (await string.locator('.ft-space').first().boundingBox())!;
    expect(openBox.width).toBeGreaterThanOrEqual(44);
    expect(openBox.width).toBeLessThan(fretted.width);
    return openBox.x > fretted.x ? 'right' : 'left';
  };
  expect(await positions()).toBe('right');
  await page.getByRole('button', { name: 'Try minor' }).tap();
  await expect(page.locator('.ft-fret[data-change]')).toHaveText('E♭');
  await expect(selected).toHaveText('G');
  await page.locator('.ft-voice').tap();
  await page.getByRole('button', { name: 'Left', exact: true }).tap();
  await page.keyboard.press('Escape');
  await expect(page.locator('.ft-sheet')).toBeHidden();
  expect(await positions()).toBe('left');
  await open.first().tap();
  await expect(page.locator('[data-score]')).toHaveAttribute('data-score', '40');
  await page.locator('.ft-voice').tap();
  await page.locator('.ft-sheet select').last().selectOption('2');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Centre on notes' }).tap();
  const left = page.getByRole('button', { name: 'Move left' });
  for (let i = 0; i < 12 && (await left.isEnabled()); i++) await left.tap();
  await expect(open).toHaveCount(6);
  await expect(open.first()).toHaveAttribute('data-midi', '42');
  await expect(page.locator('.ft-numbers .ft-open')).toHaveText('Capo 2');
  await page.getByRole('button', { name: 'Move right' }).tap();
  await expect(open).toHaveCount(0);
});

// Classic had these beside the chord: brought over when it went (release 47).
test('a chord says which scales go with it, and one of them opens as a scale', async ({ page }) => {
  await page.goto('/');
  await allTools(page);
  await page.locator('.ft-topics button').filter({ hasText: 'Chords' }).tap();
  await page.getByRole('button', { name: /^Keys and scales/ }).tap();
  const scales = page.getByTestId('scales-over');
  await expect(scales.getByRole('button').first()).toHaveText('C major');
  expect(await scales.getByRole('button').count()).toBeGreaterThanOrEqual(3);
  await scales.getByRole('button', { name: 'C Lydian', exact: true }).tap();
  await expect(page.locator('.ft-frame')).toHaveAttribute('data-topic', 'scales');
  await expect(page.getByTestId('studio-title')).toContainText('C Lydian');
  await checkNotes(page);
});
