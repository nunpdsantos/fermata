import { test, expect, type Page } from '@playwright/test';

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
test('first visit teaches, Explore keeps the inversion on piano and guitar and opens the corresponding lesson', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.ft-question')).toHaveText('Which note changes?');
  await page.locator('#tab-explore').tap();
  await enter(page, 'Cmaj7/E');
  await checkNotes(page, 4);
  await page.getByRole('button', { name: 'Next voicing' }).tap();
  await checkNotes(page, 4);
  await page.locator('.ft-voice').tap();
  await page.getByRole('button', { name: 'Guitar', exact: true }).tap();
  await expect(page.locator('.ft-guitar')).toBeVisible();
  await checkNotes(page, 4);
  await page.locator('.ft-links button').last().tap();
  await page.locator('.ft-sheet .ft-list').first().tap();
  await expect(page.locator('#learn-panel h1').first()).toContainText('Seventh Chord Inversions');
  await page.locator('#tab-explore').tap();
  await checkNotes(page, 4);
});
test('keys and transposing a song, followed by a persistent and reversible edition choice', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#tab-explore').tap();
  await page.locator('.ft-topics button').filter({ hasText: 'Keys' }).tap();
  await page.locator('.cof-root svg [role=button]').first().tap();
  await page.locator('.ft-degrees button').nth(4).tap();
  await checkNotes(page);
  await page.locator('.ft-topics button').last().tap();
  await enter(page, 'C G Am F');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Transpose up' }).tap();
  await expect(page.locator('.ft-song')).toContainText('C♯m');
  await page.getByTestId('app-menu').tap();
  await page.getByText('Return to Classic', { exact: true }).tap();
  await expect(page.locator('#tab-drill')).toBeVisible();
  await page.goto('/');
  await expect(page.locator('#tab-drill')).toBeVisible();
  await page.getByTestId('app-menu').tap();
  await page.getByText('Try Studio', { exact: true }).tap();
  await expect(page.locator('.ft-song')).toContainText('C♯m');
});
test('the Classic link works on a clean visit without locking a visitor into Classic', async ({ page }) => {
  await page.goto('/?classic=1');
  await expect(page.locator('#tab-drill')).toBeVisible();
  await page.goto('/');
  await expect(page.locator('.ft-frame')).toBeVisible();
});
