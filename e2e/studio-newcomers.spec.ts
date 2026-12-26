import { test, expect } from '@playwright/test';
import { allTools, on, visit } from './helpers/studioLessons';

/**
 * What five simulated newcomers fell over on 26 December 2026: the search did
 * not know the course, a line of music was cut off beside a huge keyboard on
 * a wide screen, and "More frets" showed no more of a scale.
 */
for (const [lang, words, row, heading] of [
  ['pt', 'notas no piano', /^As notas têm nome/, null],
  ['en', 'hot cross buns', /Hot Cross Buns/, 'Tap the green key'],
  ['es', 'ritmo', /^Ritmo/, null],
] as const)
  test(`the search finds the course in the words people have for it, and opens it: ${words}`, async ({ browser }) => {
    const v = await visit(browser, '/?try=start', { lang });
    const { page } = v;
    await page.locator('.ft-frame').first().waitFor();
    await page.keyboard.press('Control+k');
    const search = page.getByRole('dialog');
    await search.locator('input').fill(words);
    const found = search.getByRole('option').filter({ hasText: row }).first();
    await expect(found).toBeVisible();
    // It fades in: its colours are read once it is there.
    await expect.poll(() => search.evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
    await page.waitForTimeout(300);
    await v.look('found: ' + words);
    await found.click();
    await expect(search).toHaveCount(0);
    const title = page.locator('h1.ft-question').first();
    if (heading) await expect(title).toHaveText(heading);
    // Whoever cannot see the screen change is told: the new title has the focus.
    await expect(title).toBeFocused();
    expect(v.errors).toEqual([]);
    await v.context.close();
  });

for (const [w, h, how] of [
  [1106, 820, undefined],
  [1280, 760, 'guitar'],
  [1440, 789, undefined],
  [1920, 1080, 'guitar'],
] as const)
  test(`a long line of music is whole over the instrument on a wide screen: ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
    const v = await visit(browser, '/?try=page', { w, h, how });
    const { page } = v;
    await page.locator('.ft-go, .ft-foot button').last().click();
    await on(page, 'two');
    await v.look('a line');
    const paper = page.locator('.ft-paper');
    await expect(paper).toHaveAttribute('data-long', 'true');
    const [music, board, foot] = await Promise.all(
      ['.ft-paper', '.ft-board', '.ft-foot'].map(async (s) => (await page.locator(s).first().boundingBox())!),
    );
    expect(music.width, 'the whole width').toBeGreaterThan(w * 0.6);
    expect(board.y, 'the instrument is under the music').toBeGreaterThanOrEqual(music.y + music.height);
    expect(board.y + board.height, 'and over the foot').toBeLessThanOrEqual(foot.y + 0.5);
    expect(await paper.evaluate((e) => e.scrollWidth - e.clientWidth), 'no bar is cut off').toBeLessThanOrEqual(1);
    await v.context.close();
  });

test('"More frets" shows every place of a scale on the neck, and "Fit" the one octave again', async ({ browser }) => {
  const v = await visit(browser, '/?try=start', { how: 'guitar' });
  const { page } = v;
  await allTools(page);
  await page.locator('.ft-topics button').nth(3).click();
  const named = page.locator('.ft-fret:not([data-open]) :is(span, em)');
  const one = await named.count();
  await page.getByRole('button', { name: /More frets/ }).click();
  await expect.poll(() => named.count()).toBeGreaterThan(one * 2);
  await page.getByRole('button', { name: /Fit/ }).click();
  await expect(named).toHaveCount(one);
  await v.context.close();
});
