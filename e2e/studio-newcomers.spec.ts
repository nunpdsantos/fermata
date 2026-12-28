import { test, expect, type Page } from '@playwright/test';
import { allTools, door, on, visit } from './helpers/studioLessons';

/**
 * What five simulated newcomers fell over on 26 December 2026: the search did
 * not know the course, a line of music was cut off beside a huge keyboard on
 * a wide screen, and "More frets" showed no more of a scale. What was decided
 * about the rest the same day (release 33) is at the end: the Quiz, the way the
 * neck faces, Classic in the menu, and a lesson gone past.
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

/** The place of a lesson in the save: finished ones, before the page opens. */
const finished = (page: Page, ids: string[]) =>
  page.evaluate((ids) => {
    localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true, past: true }));
    const at = Object.fromEntries(ids.map((id) => [id, { step: 0, runs: 1, done: true }]));
    localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({ open: null, at }));
  }, ids);
const place = (page: Page, id: string) =>
  page.evaluate((id) => JSON.parse(localStorage.getItem('fermatina.studio.lesson.v1') ?? '{}').at?.[id], id);

for (const [lang, w, h, words] of [
  ['pt', 360, 640, { quiz: 'Quiz', on: 'Continuar as aulas', start: 'Iniciar', first: '«A escala maior»' }],
  ['en', 1280, 760, { quiz: 'Quiz', on: 'Go on with the lessons', start: 'Start', first: '“The major scale”' }],
] as const)
  test(`the Quiz asks only what the lessons have taught: ${lang}, ${w}×${h}`, async ({ browser }) => {
    const { context, page, errors } = await visit(browser, '/', { lang, w, h });
    await finished(page, ['high']);
    await page.goto('/');
    const quiz = page.locator('.ft-topics').getByRole('button', { name: words.quiz, exact: true });
    const intro = page.getByTestId('drill-intro');
    await door(page, 3).click();
    await quiz.click();
    await expect(intro.getByTestId('drill-follow-empty')).toContainText(words.first);
    await expect(intro.getByRole('button', { name: words.start, exact: true })).toHaveCount(0);
    await intro.getByRole('button', { name: words.on }).click();
    await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'home');

    await finished(page, ['high', 'scale', 'sign']);
    await page.goto('/');
    await door(page, 3).click();
    await quiz.click();
    const start = intro.getByRole('button', { name: words.start, exact: true });
    await expect(start).toBeInViewport({ ratio: 1 });
    await start.click();
    await expect(page.getByTestId('drill-answers')).toBeVisible({ timeout: 15_000 });
    const queue: string[] = await page.evaluate(() => JSON.parse(localStorage.getItem('fermata-drill-v1')!).state.activeSession.queue);
    expect(queue.length).toBeGreaterThan(3);
    for (const id of queue) expect(id).toMatch(/^(scale|keysig):/);
    // In Portuguese a first visit has Dó Ré Mi on: the questions say it too.
    const asked = page.locator('#drill-panel');
    if (lang === 'pt') await expect(asked).toContainText(/[A-G] \((Dó|Fá|Sol)\) maior/);
    else await expect(asked).not.toContainText('(');
    expect(errors).toEqual([]);
    await context.close();
  });

for (const [w, h] of [[320, 568], [844, 390], [820, 1106], [1440, 789]] as const)
  test(`the first time the guitar is chosen, the neck is shown every way round: ${w}×${h}`, async ({ browser }) => {
    const v = await visit(browser, '/?try=names', { w, h });
    const { page } = v;
    const sheet = page.locator('.ft-sheet');
    const guitar = sheet.getByRole('button', { name: 'Guitar', exact: true });
    const nut = page.locator('.ft-guitar');
    await page.locator('.ft-voice').click();
    await guitar.click();
    const ways = page.locator('.ft-necks button');
    // As on somebody facing you, as in books, and left-handed.
    await expect(ways).toHaveCount(3);
    for (const way of await ways.all()) await expect(way).toBeInViewport({ ratio: 1 });
    // How it is drawn unless somebody says otherwise: the nut on the right.
    await expect(ways.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(nut).toHaveAttribute('data-nut', 'right');
    await page.waitForTimeout(300);
    await v.look('the neck both ways round');
    await ways.nth(1).click();
    await expect(sheet).toHaveCount(0);
    await expect(nut).toHaveAttribute('data-nut', 'left');
    // Asked once: from then on the guitar is one press, and the pictures are in the panel to turn it back.
    await page.reload();
    await expect(nut).toHaveAttribute('data-nut', 'left');
    await page.locator('.ft-voice').click();
    await sheet.getByRole('button', { name: 'Piano', exact: true }).click();
    await page.locator('.ft-voice').click();
    await guitar.click();
    await expect(sheet).toHaveCount(0);
    await page.locator('.ft-voice').click();
    await ways.first().click();
    await expect(nut).toHaveAttribute('data-nut', 'right');
    expect(v.errors).toEqual([]);
    await v.context.close();
  });

test('the menu offers Classic only to whoever has used it', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=start');
  const menu = page.getByTestId('app-menu');
  const classic = page.getByRole('menuitem', { name: 'Return to Classic' });
  await menu.click();
  await expect(page.getByRole('menuitem').first()).toBeVisible();
  await expect(classic).toHaveCount(0);
  await page.goto('/?classic=1');
  await page.locator('#tab-drill').waitFor();
  await menu.click();
  await page.getByRole('menuitem', { name: 'Back to the new version' }).click();
  await expect(page.locator('.ft-frame').first()).toBeVisible();
  await menu.click();
  await expect(classic).toBeVisible();
  await context.close();
});

test('a lesson with most of it gone past is not done: home goes on, and it opens where it was left waiting', async ({ browser }) => {
  const { context, page } = await visit(browser, '/');
  await finished(page, []);
  await page.goto('/?try=high');
  const foot = page.locator('.ft-foot button').last();
  await page.locator('.ft-ear button').first().click();
  await page.locator('.ft-ear button').last().click();
  await expect(foot).toHaveText('Next ›');
  await foot.click();
  for (const step of ['ear', 'climb', 'why', 'tune', 'use']) {
    await on(page, step);
    await foot.click();
  }
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'home');
  // Home says the next one, not this one again.
  await expect(page.locator('h1.ft-question')).toHaveText('The beat');
  const kept = await place(page, 'high');
  expect(kept).toMatchObject({ step: 1, did: true, screens: 1 });
  expect(kept.done).toBeUndefined();
  await page.goto('/?try=high');
  await expect(page.locator('h1.ft-question')).toHaveText('Listen to two notes');
  await context.close();
});
