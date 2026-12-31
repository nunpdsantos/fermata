import { expect, test, type Page } from '@playwright/test';
import { exploreDoor, visit } from './helpers/studioLessons';
import { goTo } from './helpers/places';

/** What was begun is still there after a look somewhere else, and Back is where one came from. */
const back = (page: Page) => page.locator('.ft-back').first();
const tap = (page: Page, ...notes: number[]) =>
  notes.reduce((before, n) => before.then(() => page.locator(`.ft-board [data-midi="${n}"]`).first().click()), Promise.resolve());
const far = (page: Page) => page.locator('.ft-overline').first();

test('a song half played waits while the theory lessons are looked at', async ({ browser }) => {
  const { context, page, errors } = await visit(browser, '/?song=joy', { how: 'piano' });
  await tap(page, 64, 64, 65);
  await expect(far(page)).toContainText('3 / 30');
  await goTo(page, 'learn');
  await expect(page.locator('#learn-panel')).toBeVisible();
  await page.goBack();
  await expect(far(page)).toContainText('3 / 30');
  await tap(page, 67);
  await expect(far(page)).toContainText('4 / 30');
  expect(errors).toEqual([]);
  await context.close();
});

test('one line of a song, chosen at the start, goes back to the start', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?song=joy', { how: 'piano' });
  await page.locator('.ft-pick').selectOption('1');
  await expect(far(page)).toContainText('0 / 15');
  await page.locator('.ft-foot button').first().click();
  await expect(far(page)).toContainText('0 / 30');
  await expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', 'pace');
  await context.close();
});

test('an example opened from a lesson goes back to the paragraph it is in', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.goto('/?lesson=l1u34m1');
  const open = page.getByRole('button', { name: 'Open in Explore' }).nth(1);
  // Read down to it first, as a finger would: the page says where it stands at its next frame.
  await open.scrollIntoViewIfNeeded();
  await page.evaluate(() => new Promise((then) => requestAnimationFrame(() => requestAnimationFrame(then))));
  await open.click();
  await expect(page.locator('.ft-board')).toBeVisible();
  await back(page).click();
  await expect(open).toBeInViewport();
  await context.close();
});

test('a scale changed while it is played stops: nothing of the old one sounds over the new', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?key=C&scale=major', { how: 'piano' });
  const up = page.getByRole('button', { name: /Ascend/ });
  const stop = page.getByRole('button', { name: /Stop/ });
  await up.click();
  await expect(stop).toBeVisible();
  await page.getByTestId('studio-title').click();
  await page.getByTestId('studio-sheet').getByRole('button', { name: /^Natural minor/i }).first().click();
  await expect(stop).toHaveCount(0, { timeout: 500 });
  await expect(up).toBeVisible();
  await context.close();
});

test('an emptied progression says so, and gives another in the key that is on', async ({ browser }) => {
  const { context, page, errors } = await visit(browser, '/', { how: 'piano' });
  await page.locator('#tab-explore').click();
  await exploreDoor(page, 'progressions').click();
  await page.getByRole('button', { name: 'Edit progression' }).click();
  await page.getByTestId('progression-clear').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.ft-page')).toContainText('No chords yet');
  await page.reload();
  await expect(page.locator('.ft-song').first()).toContainText('C');
  expect(errors).toEqual([]);
  await context.close();
});

test('the chords in a link bring their tuning; whoever keeps their own has everything as it was', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'guitar' });
  await page.locator('#tab-explore').click();
  await exploreDoor(page, 'progressions').click();
  await page.locator('.ft-context button[aria-label="Transpose up"], button[aria-label="Transpose up"]').first().click();
  const mine = (await page.locator('.ft-song').first().innerText()).trim();
  await page.goto('/?key=D&scale=major&inst=guitar&prog=D/F%23,G,A&capo=3&tuning=drop-d');
  await page.getByRole('button', { name: 'Keep mine' }).click();
  await expect(page.locator('.ft-song').first()).toHaveText(mine.replace(/\s+/g, ''), { useInnerText: false });
  await context.close();
});
