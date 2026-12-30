import { test, expect, type Browser } from '@playwright/test';
import { SKILLS, stepsIn, type Grade } from '../src/studio/practice/skills';
import { answerAll, CHOICES, main, next, on, perform, ready, skill, type Opts, visit } from './helpers/studioLessons';

/**
 * Reading, rhythm, ear, singing, chords and scales, and hands, the six skills of the course:
 * the steps of each in four grades, made fresh every time. That what is made is
 * good to play is checked in src/studio/__tests__/practiceMake.test.ts and
 * makeHeard.test.ts; singing with a voice is in studio-voice.spec.ts.
 */
const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt', how: 'guitar' }, { lang: 'es', w: 320, h: 568 },
  { lang: 'pt', w: 844, h: 390 }, { lang: 'en', w: 1440, h: 900, how: 'night' },
];
async function open(browser: Browser, size: Opts = {}) {
  const v = await visit(browser, '/?try=start', size);
  await v.page.evaluate(() => localStorage.setItem('fermatina.studio.front.v1', JSON.stringify({ played: true })));
  await v.page.reload();
  await on(v.page, 'home');
  return v;
}
/** The third and the fourth by themselves: two together take a test as long as it may. */
const GRADES = [[1, 2], [3], [4], [5]] as const;
for (const size of SIZES)
  for (const [i, name] of [[0, 'reading'], [1, 'rhythm'], [2, 'ear'], [3, 'singing'], [4, 'chords and scales'], [5, 'hands']] as const)
    for (const grades of GRADES)
    test(`${name}, grade ${grades.join(' and ')}: every step fits and reads well: ${size.lang} ${size.w ?? 390}×${size.h ?? 664}${size.how ? ', ' + size.how : ''}`, async ({ browser }) => {
      test.setTimeout(180_000);
      const v = await open(browser, size);
      const { page, look } = v;
      await look('home');
      await skill(page, i);
      let steps = 0;
      let helped = 0;
      for (const grade of grades) {
        await page.locator('.ft-grades button').nth(grade - 1).click();
        await look(`the steps of grade ${grade}`, true);
        // Each with the oval of a note; under the ear's last ones there is a way to a theory lesson as well.
        const own = page.locator('.ft-steps button:has(> i)');
        const count = await own.count();
        await expect(page.locator('.ft-steps button')).toHaveCount(count + (name === 'ear' && grade === 5 ? 1 : 0));
        steps += count;
        for (let s = 0; s < count; s++) {
          await own.nth(s).click();
          await expect(page.locator('.ft-dots')).toBeVisible();
          const screens = await page.locator('.ft-dots i').count();
          for (let k = 0; k < screens; k++) {
            const name = `grade ${grade}, step ${s + 1}, ${await page.locator('.ft-lesson').getAttribute('data-step')}`;
            await look(name);
            // "Help" fits on the same screen.
            const help = page.locator('.ft-actions button[aria-pressed]').filter({ has: page.locator('b') });
            if (await help.count()) {
              await help.click();
              await expect(help).toHaveAttribute('aria-pressed', 'true');
              await expect(page.locator('.ft-copy')).not.toBeEmpty();
              await look(name + ', helped');
              helped++;
            }
            await next(page).click();
          }
          await on(page, 'skill');
        }
        // Gone past, none of them is done.
        await expect(page.locator('.ft-steps [data-done]')).toHaveCount(0);
      }
      const all = grades.reduce((n, grade) => n + stepsIn(SKILLS[i], grade as Grade).length, 0);
      expect(steps).toBe(all);
      // Where the ear answers there is none, but where one's own answer is played.
      expect(helped > 0).toBe(true);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });

test('a step is done once its last rhythm is tapped, and is counted in the list, after a reload too', async ({ browser }) => {
  test.setTimeout(120_000);
  const v = await open(browser);
  const { page, look } = v;
  await skill(page, 1);
  await page.locator('.ft-go').click();
  await main(page).click();
  await ready(page);
  await next(page).click();
  const quiz = async (name: string, byEar = false) => {
    if (byEar) await main(page).click();
    await answerAll(page, CHOICES, { seen: async (round) => (round ? undefined : look(name + ', answered')) });
    await next(page).click();
  };
  await quiz('how long');
  await quiz('missing');
  await quiz('which', true);
  // Three rhythms, whichever they are: this step has no rests.
  for (let i = 0; i < 3; i++) {
    await main(page).click();
    await perform(page, Array.from({ length: 16 }, () => 4));
    await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 40_000 });
  }
  await look('tapped');
  await expect(next(page)).toHaveText(/^Done/);
  await next(page).click();
  await on(page, 'skill');
  await expect(page.locator('.ft-tally')).toHaveText('1 / 5');
  await expect(page.locator('.ft-frame h1')).toHaveText('Eighth notes');
  await page.goBack();
  for (const again of [false, true]) {
    if (again) {
      await page.reload();
      await on(page, 'home');
      await page.locator('.ft-more').getByRole('button', { name: /^Exercises/ }).click();
    }
    await on(page, 'drills');
    await expect(page.getByRole('button', { name: 'Rhythm, 1 of 5' })).toBeVisible();
  }
  expect(v.errors).toEqual([]);
  await v.context.close();
});

test('Back goes from a step to its skill, to all of them and then home; "Home" goes there at once', async ({ browser }) => {
  const v = await open(browser);
  const { page } = v;
  await skill(page, 0);
  await page.locator('.ft-grades button').nth(1).click();
  await page.locator('.ft-steps button').nth(1).click();
  await on(page, 'meet');
  await next(page).click();
  await on(page, 'say');
  await page.goBack();
  await on(page, 'skill');
  await page.locator('.ft-steps button').nth(1).click();
  await page.locator('#tab-home').click();
  await on(page, 'home');
  await skill(page, 0);
  await page.locator('.ft-foot button').first().click();
  await on(page, 'drills');
  await page.locator('.ft-foot button').first().click();
  await on(page, 'home');
  await v.context.close();
});

/** Does what the words ask, and nothing else: what is said and what is right are the same. */
for (const how of ['piano', 'guitar'])
  test(`chords and scales: whoever does what the title says gets it right, ${how}`, async ({ browser }) => {
    test.setTimeout(90_000);
    const v = await open(browser, how === 'guitar' ? { how } : {});
    const { page, look } = v;
    const title = page.locator('.ft-frame h1');
    const key = (n: number) => page.locator(`.ft-board [data-midi="${n}"]`).first();
    const chosen = () => page.locator('.ft-board [data-chosen]').evaluateAll((all) => all.map((k) => Number((k as HTMLElement).dataset.midi)));
    const move = (words: string) => {
      const [, way, wide] = words.match(/Go (up|down) a (half|whole) step/)!;
      return (way === 'up' ? 1 : -1) * (wide === 'half' ? 1 : 2);
    };
    await skill(page, 4);
    await page.locator('.ft-steps button').first().click();
    for (const step of ['up', 'down']) {
      await on(page, step);
      for (let i = 0; i < 5; i++) {
        const words = (await title.textContent())!;
        const [from] = await chosen();
        await key(from + move(words)).click();
        if (i < 4) await expect(page.locator('.ft-overline')).toContainText(`${i + 1} / 5`);
      }
      await expect(title).toHaveAttribute('data-verdict', 'right');
      await ready(page);
      await next(page).click();
    }
    await on(page, 'look');
    await answerAll(page, CHOICES);
    await next(page).click();
    await on(page, 'walk');
    let [at] = await chosen();
    // First a wrong one, past the right one (what lies before it is counted, not wrong): it says so, and the line is where it was.
    const by = move((await title.textContent())!);
    const wrong = at + by + Math.sign(by);
    if (await key(wrong).count()) {
      await key(wrong).click();
      await expect(title).toHaveAttribute('data-verdict', 'wrong');
      await look('a wrong note');
      await key(at).click();
      await expect(title).not.toHaveAttribute('data-verdict', /./);
    }
    for (let i = 0; i < 6; i++) {
      at += move((await title.textContent())!);
      await key(at).click();
      if (i < 5) await expect(page.locator('.ft-overline')).toContainText(`${i + 1} / 6`);
    }
    await expect(title).toHaveAttribute('data-verdict', 'right');
    await look('found');
    await next(page).click();
    await on(page, 'skill');
    await expect(page.locator('.ft-tally')).toHaveText('1 / 4');
    await page.goBack();
    await expect(page.getByRole('button', { name: 'Chords and scales, 1 of 4' })).toBeVisible();
    expect(v.errors).toEqual([]);
    await v.context.close();
  });
