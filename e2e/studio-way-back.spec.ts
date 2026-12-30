import { expect, test, type Page } from '@playwright/test';
import { DOORS, explain, exploreDoor, visit } from './helpers/studioLessons';

/**
 * The owner, 29 December 2026: "there is no easy way to go back if we choose
 * whatever it is, and if we click to explain this, there is no way to go back
 * to where it was". Every screen but home has a way back in sight, and a
 * phone's own Back goes to the same place.
 */
const back = (page: Page) => page.locator('.ft-back');
const foot = (page: Page) => page.locator('.ft-foot button').first();
const step = (page: Page, name: string) => expect(page.locator('.ft-front')).toHaveAttribute('data-step', name);
const why = (page: Page) => page.getByTestId('studio-explain');
/** By the button on screen, and by the phone's own. */
const WAYS = { button: (page: Page) => back(page).click(), phone: (page: Page) => page.goBack() } as const;

for (const [way, goBack] of Object.entries(WAYS) as [keyof typeof WAYS, (page: Page) => Promise<unknown>][])
  test(`all that Explore opens comes back to its first page, and that to home: ${way}`, async ({ browser }) => {
    const { context, page, errors } = await visit(browser, '/', { how: 'piano' });
    await page.locator('.ft-more button').last().click();
    await step(page, 'explore');
    await expect(page.locator('.ft-doors button')).toHaveCount(DOORS.length);
    for (const name of DOORS.slice(0, 10)) {
      await exploreDoor(page, name).click();
      await expect(page.locator('.ft-doors')).toHaveCount(0);
      await expect(back(page), name).toBeInViewport({ ratio: 1 });
      await goBack(page);
      await step(page, 'explore');
    }
    for (const name of ['tuner', 'metronome'] as const) {
      await exploreDoor(page, name).click();
      const opened = name === 'tuner' ? page.getByRole('dialog') : page.getByTestId('metronome');
      await expect(opened).toBeVisible();
      await (name === 'tuner' ? page.keyboard.press('Escape') : page.getByTestId('metronome-close').click());
      await expect(opened).toHaveCount(0);
      await step(page, 'explore');
    }
    await (way === 'phone' ? page.goBack() : foot(page).click());
    await step(page, 'home');
    expect(errors).toEqual([]);
    await context.close();
  });

test('"Explain this" is on every page of Explore, says something of its own, and goes back to it as it was', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.locator('#tab-explore').click();
  const said = new Set<string>();
  for (const name of DOORS.slice(0, 8)) {
    await exploreDoor(page, name).click();
    await expect(page.locator('.ft-board')).toBeVisible();
    // The words, without the staff's own signs, which are drawn a moment later, and with no finger on the circle of keys.
    const shows = async () => {
      await page.mouse.move(1, 1);
      return (await page.locator('.ft-page').innerText()).replace(/[\s\uE000-\uF8FF]+/g, ' ');
    };
    const before = await shows();
    for (const close of [() => why(page).getByRole('button', { name: 'Back' }).click(), () => page.goBack()]) {
      await explain(page).click();
      const words = await why(page).locator('p').allInnerTexts();
      expect(words.length, name).toBeGreaterThanOrEqual(2);
      said.add(words.join(' '));
      await close();
      await expect(why(page)).toHaveCount(0);
      await expect.poll(shows, name).toBe(before);
    }
    await back(page).click();
    await step(page, 'explore');
  }
  expect(said.size).toBe(8);
  await context.close();
});

test('from the explanation to a question about it and back; the question is not answered by its own explanation', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.locator('#tab-explore').click();
  await exploreDoor(page, 'progressions').click();
  await explain(page).click();
  await expect(why(page)).toContainText('I · V · vi · IV');
  await why(page).getByRole('button', { name: /question/ }).click();
  const asks = page.locator('.ft-question');
  await expect(asks).toHaveText('Which note feels like home?');
  await explain(page).click();
  await expect(why(page)).not.toContainText('C major');
  await why(page).getByRole('button', { name: 'Back' }).click();
  await expect(asks).toBeVisible();
  // Another subject from inside the question keeps asking, and Back is to what is on the instrument.
  await page.locator('.ft-topics button', { hasText: 'Scales' }).click();
  await expect(asks).toHaveText('Find the smallest step');
  await back(page).click();
  await expect(page.getByTestId('studio-title')).toContainText('C major');
  await expect(page.locator('.ft-frame')).toHaveAttribute('data-topic', 'scales');
  await page.goBack();
  await step(page, 'explore');
  await context.close();
});

test('the first screen of a lesson and of an exercise goes back to where it was opened from', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'guitar' });
  await page.locator('.ft-go').click();
  // Whoever has used the app before begins with the first tune, which has its own ways out.
  await page.locator('#tab-home').click();
  await page.locator('.ft-tonames').click();
  await page.locator('.ft-names button').nth(1).click();
  await expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', 'hear');
  await foot(page).click();
  await step(page, 'names');
  await foot(page).click();
  await step(page, 'home');
  await page.locator('.ft-more button').nth(1).click();
  await page.locator('.ft-line').first().click();
  await step(page, 'skill');
  await page.locator('.ft-go').click();
  await expect(page.locator('.ft-lesson:not(.ft-front)')).toBeVisible();
  await foot(page).click();
  await step(page, 'skill');
  await context.close();
});

test('Explore opened from a lesson goes back to the lesson, and the lesson to home, by either Back', async ({ browser }) => {
  for (const phone of [true, false]) {
    const { context, page } = await visit(browser, '/', { how: 'piano' });
    await page.locator('.ft-tonames').click();
    await page.locator('.ft-names button').nth(1).click();
    await page.locator('.ft-foot button').last().click();
    const lesson = page.locator('.ft-lesson[data-lesson]');
    const at = await lesson.getAttribute('data-step');
    await page.locator('#tab-explore').click();
    await exploreDoor(page, 'chords').click();
    await (phone ? page.goBack() : back(page).click());
    await step(page, 'explore');
    await (phone ? page.goBack() : foot(page).click());
    await expect(lesson).toHaveAttribute('data-step', at!);
    // The lesson is still a step above the list, and the list above home.
    await page.goBack();
    await step(page, 'names');
    await page.goBack();
    await step(page, 'home');
    await context.close();
  }
});

test('the theory lessons opened by their own address lead to Explore, and Explore home: no going round', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.goto('/?view=learn');
  await expect(page.locator('#learn-panel h1').first()).toBeVisible();
  await back(page).click();
  await step(page, 'explore');
  await foot(page).click();
  await step(page, 'home');
  // From the menu, over home: back to home.
  await page.getByTestId('app-menu').locator('button').first().click();
  await page.getByRole('menuitem', { name: 'Quiz' }).click();
  await expect(page.locator('#drill-panel')).toBeVisible();
  await back(page).click();
  await step(page, 'home');
  await context.close();
});

test('a save from before, left on the old "Explain this", opens what it was about', async ({ browser }) => {
  const { context, page } = await visit(browser, '/', { how: 'piano' });
  await page.evaluate(() => {
    const key = 'fermatina.studio.navigation.v1';
    localStorage.setItem(key, JSON.stringify({ topic: 'scales', path: 'explain' }));
  });
  // The page writes its place as it goes: the old save is put there before the next one starts.
  await context.addInitScript(() => localStorage.setItem('fermatina.studio.navigation.v1', JSON.stringify({ topic: 'scales', path: 'explain' })));
  await page.reload();
  await expect(page.getByTestId('studio-title')).toContainText('C major');
  await back(page).click();
  await step(page, 'explore');
  await context.close();
});

for (const [lang, w, h, how] of [['en', 390, 780, 'piano'], ['pt', 320, 568, 'guitar'], ['es', 360, 640, 'night'], ['pt', 844, 390, 'piano'], ['es', 1280, 800, 'guitar'], ['en', 820, 1180, 'piano']] as const)
  test(`Explore's first page and its explanations read well: ${lang} ${w}×${h}`, async ({ browser }) => {
    const { context, page, look, errors } = await visit(browser, '/', { lang, w, h, how });
    await look('home');
    expect(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), 'home fits').toBeLessThanOrEqual(1);
    await page.locator('#tab-explore').click();
    await step(page, 'explore');
    await look('explore', true);
    for (const name of ['band', 'keys', 'progressions'] as const) {
      await exploreDoor(page, name).click();
      // The tools' own staff has the small places it always had: the look is at what is new.
      if (name === 'band') await look(name);
      await explain(page).click();
      await expect(why(page)).toBeVisible();
      if (name === 'band') await look(`${name}, explained`);
      await expect(why(page).locator('.ft-understood')).toBeInViewport({ ratio: 1 });
      expect(await why(page).evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
      await why(page).locator('.ft-understood').click();
      await back(page).click();
      await step(page, 'explore');
    }
    expect(errors).toEqual([]);
    await context.close();
  });
