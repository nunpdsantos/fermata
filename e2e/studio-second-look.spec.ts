import { test, expect, type Page } from '@playwright/test';
import { course, door, exploreDoor, next, on, skill, visit } from './helpers/studioLessons';

/**
 * What a second reviewer found on 26 December 2026 and was still true of
 * release 33: things left half-way began again, four chords were lost to a look
 * at another tool, and on a phone the name lay over "Learn".
 */
const been = (page: Page) =>
  page.evaluate(() => localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true, past: true })));
const box = async (page: Page, what: string) => (await page.locator(what).first().boundingBox())!;

for (const [w, lang] of [[320, 'en'], [375, 'pt'], [390, 'en'], [412, 'en'], [430, 'es'], [465, 'en'], [466, 'en'], [540, 'pt']] as const)
  test(`in the Quiz nothing in the bar lies over anything else: ${w} px, ${lang}`, async ({ browser }) => {
    const { context, page } = await visit(browser, '/', { w, h: 760, lang });
    await been(page);
    await page.goto('/');
    await door(page, 3).click();
    await exploreDoor(page, 'quiz').click();
    await expect(page.locator('#drill-panel')).toBeVisible();
    const over = await page.locator('.app-topbar').evaluate((bar) => {
      const parts = Array.from(bar.querySelectorAll(':scope > div > .app-mark, .app-brand, button'))
        .map((e) => ({ what: e.textContent || e.getAttribute('aria-label') || 'mark', box: e.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 1)
        .sort((a, b) => a.box.left - b.box.left);
      return parts.flatMap((p, i) => (i && p.box.left < parts[i - 1].box.right - 0.5 ? [`${parts[i - 1].what} / ${p.what}`] : []));
    });
    expect(over).toEqual([]);
    await context.close();
  });

test('the first tune and an exercise go on from where they were left, after a reload too', async ({ browser }) => {
  const { context, page, errors } = await visit(browser, '/');
  await on(page, 'first');
  for (let i = 0; i < 6; i++) await page.locator('.ft-board [data-target]').first().tap();
  await expect(page.locator('.ft-tally')).toHaveText('6 / 15');
  await page.reload();
  await expect(page.locator('.ft-tally')).toHaveText('6 / 15');

  await been(page);
  await page.goto('/');
  await skill(page, 0);
  await page.locator('.ft-go').tap();
  const lesson = page.locator('.ft-lesson');
  const first = await lesson.getAttribute('data-step');
  await next(page).tap();
  await expect(lesson).not.toHaveAttribute('data-step', first!);
  const second = (await lesson.getAttribute('data-step'))!;
  await page.reload();
  await on(page, second);
  await page.locator('#tab-home').tap();
  await on(page, 'home');
  await page.reload();
  await on(page, 'home');
  await skill(page, 0);
  await page.locator('.ft-steps button').first().tap();
  await on(page, second);
  expect(errors).toEqual([]);
  await context.close();
});

test('four chords of one\'s own are still there after a chord was looked up', async ({ browser }) => {
  const { context, page } = await visit(browser, '/');
  await been(page);
  await page.goto('/');
  await door(page, 3).tap();
  await exploreDoor(page, 'song').tap();
  for (const c of ['Am', 'C', 'Em', 'D']) await page.locator('.ft-song').getByRole('button', { name: c, exact: true }).tap();
  for (const back of [() => page.goBack(), () => page.locator('.ft-back').tap()]) {
    await page.keyboard.press('Control+k');
    await page.getByRole('dialog').locator('input').fill('Fmaj7');
    await page.getByRole('option').first().tap();
    await expect(page.getByTestId('studio-title')).toBeVisible();
    await back();
    await expect(page.locator('.ft-mine li')).toHaveText(['Am', 'C', 'Em', 'D']);
  }
  // And from the song to the first page of Explore, not to the chord again.
  await page.goBack();
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'explore');
  await context.close();
});

for (const [w, h] of [[320, 568], [375, 667], [667, 375], [1280, 720]] as const)
  test(`the ring on the lowest note of the map stays off the next line's name: ${w}×${h}`, async ({ browser }) => {
    const { context, page } = await visit(browser, '/', { w, h });
    await been(page);
    await page.goto('/');
    await course(page);
    await page.locator('.ft-climb button').first().click();
    const ring = await page.locator('.ft-climb [data-here]').evaluate((b) => {
      const s = getComputedStyle(b, '::after');
      return b.getBoundingClientRect().top + parseFloat(s.top) + parseFloat(s.height) / 2;
    });
    // The capitals begin about a quarter of a line below the top of it.
    const name = await box(page, '.ft-map section:nth-of-type(2) h2');
    expect(ring).toBeLessThanOrEqual(name.y + name.height * 0.3);
    await context.close();
  });

test('the ear of grade 5 leads to the theory lesson on every kind of 7th chord, and Back returns', async ({ browser }) => {
  const { context, page, errors } = await visit(browser, '/');
  await page.evaluate(() => localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true, past: true })));
  await page.goto('/');
  await skill(page, 2);
  await page.locator('.ft-grades button').nth(4).tap();
  await page.getByRole('button', { name: /^All the 7th chords/ }).tap();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seventh Chord Quality Recognition');
  await page.goBack();
  await expect(page.getByRole('button', { name: /^All the 7th chords/ })).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});
