import { test, expect, type Browser } from '@playwright/test';
import { main, next, on, playAt, ready, visit, walk, type Opts, type Step } from './helpers/studioLessons';
import { both, duet, hands, level, SIZES, SLOW, type Way } from './helpers/studioLevel';

/**
 * Two hands (release 40): "Melody and bass", the last level of grade 2 (`/?try=bass`,
 * `turns`, `both`, `walk`, `waltz`, `piece`), "A whole piece" (`whole`, grade 5), and a
 * piece for two hands under "Songs", from its first screen to the next song. What is
 * pressed is the lessons' own (helpers/studioDuets.json).
 */
level({
  bass: (way) => [hands(way, 'bass.meet'), ['quiz'], hands(way, 'bass.play'), hands(way, 'bass.time'), duet(way, 'bass.time')],
  turns: (way) => [['both'], ['quiz'], hands(way, 'turns.play'), hands(way, 'turns.time'), duet(way, 'turns.time', 1.2)],
  both: (way) => [hands(way, 'both.same'), hands(way, 'both.under'), duet(way, 'both.under', 1.3), hands(way, 'both.time'), duet(way, 'both.time', 1.3)],
  walk: (way) => [hands(way, 'walk.half'), duet(way, 'walk.half', 1.3), hands(way, 'walk.long'), duet(way, 'walk.long', 1.2)],
  waltz: (way) => [['both'], hands(way, 'waltz.left'), hands(way, 'waltz.time'), duet(way, 'waltz.time', 1.2)],
  piece: (way) => [hands(way, 'piece.right'), hands(way, 'piece.left'), hands(way, 'piece.time'), duet(way, 'piece.time', SLOW[way].piece)],
  whole: (way) => [['quiz'], hands(way, 'whole.one'), hands(way, 'whole.two'), duet(way, 'whole.one', SLOW[way].whole), duet(way, 'whole.whole', SLOW[way].whole)],
});

const SONGS = { en: 'Songs', pt: 'Canções', es: 'Canciones' } as const;
/** From home to the first piece for two hands of grade 2, "Mary Had a Little Lamb", its lesson done. */
async function mary(browser: Browser, size: Opts) {
  const v = await visit(browser, '/?try=start', size);
  await v.page.evaluate(() => {
    localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true }));
    localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({ open: null, at: { both: { step: 0, runs: 1, done: true } } }));
  });
  await v.page.reload();
  await on(v.page, 'home');
  await v.page.locator('.ft-more').getByRole('button', { name: SONGS[size.lang ?? 'en'] }).click();
  await v.page.locator('.ft-grades button').nth(1).click();
  await v.page.locator('.ft-shelf section').first().getByRole('button').first().click();
  await on(v.page, 'right');
  return v;
}
for (const [i, size] of SIZES.entries()) {
  const { lang = 'en', w = 390, h = 664, how } = size;
  const way: Way = how === 'guitar' ? 'guitar' : 'piano';
  test(`a piece for two hands, from its first screen to the next song: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
    test.setTimeout(300_000);
    const v = await mary(browser, size);
    const steps: readonly Step[] = [hands(way, 'song.right'), hands(way, 'song.left'), hands(way, 'song.time'), duet(way, 'song.time', SLOW[way].song)];
    const name = (await v.page.locator('cite').textContent())!;
    await walk(v, steps, i > 0);
    await next(v.page).click();
    // Never back to where it was: another piece, at its first screen.
    await on(v.page, 'right');
    await expect(v.page.locator('cite')).not.toHaveText(name);
    expect(v.errors).toEqual([]);
    await v.context.close();
  });
}
test('a line that goes wrong is played by itself, and then the whole song again', async ({ browser }) => {
  test.setTimeout(120_000);
  const v = await mary(browser, {});
  const { page, look } = v;
  for (const step of ['left', 'both', 'time']) {
    await next(page).click();
    await on(page, step);
  }
  // Only the first line is played: the second goes wrong.
  const song = both('piano', 'song.time');
  await playAt(page, song.filter(([at]) => at < 8), 1000 * (60 / 72) * SLOW.piano.song);
  await main(page).click();
  const line = page.getByRole('button', { name: 'Just this line' });
  await expect(line).toBeVisible({ timeout: 90_000 });
  await look('missed');
  await line.click();
  await on(page, 'both');
  const asked = page.getByRole('combobox', { name: 'What to practise' }).locator('option:checked');
  await expect(asked).toHaveText('Line 2');
  await look('one line');
  await next(page).click();
  await on(page, 'time');
  await expect(next(page)).toContainText('Whole song');
  await next(page).click();
  await on(page, 'time');
  await expect(next(page)).not.toContainText('Whole song');
  await v.context.close();
});
test('both together is enough for the mark: the beat may come later', async ({ browser }) => {
  const v = await mary(browser, {});
  const { page } = v;
  for (let i = 0; i < 2; i++) await next(page).click();
  await on(page, 'both');
  for (const [, ...notes] of both('piano', 'song.time'))
    for (const n of notes) await page.locator(`.ft-board [data-midi="${n}"]`).first().click();
  await ready(page);
  for (const step of ['left', 'right', 'songs']) {
    await page.locator('.ft-foot button').first().click();
    await on(page, step);
  }
  await expect(page.locator('.ft-shelf section').first().getByLabel(/played whole/)).toHaveCount(1);
  await v.context.close();
});

test('a fret is played wherever it is touched, on its dot too', async ({ browser }) => {
  for (const lesson of ['bass', 'grand', 'names']) {
    const v = await visit(browser, '/?try=' + lesson, { w: 360, h: 640, how: 'guitar' });
    await v.page.locator('.ft-board .ft-fret').first().waitFor();
    // Down the middle of every fret, from its upper edge to its lower one.
    const missed = await v.page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('.ft-board .ft-fret')).flatMap((fret) => {
        const { left, top, width, height } = fret.getBoundingClientRect();
        return [0.15, 0.5, 0.85]
          .filter((k) => document.elementFromPoint(left + width / 2, top + height * k)?.closest('button') !== fret)
          .map((k) => fret.dataset.midi + ' at ' + k);
      }),
    );
    expect(missed, lesson).toEqual([]);
    await v.context.close();
  }
});
