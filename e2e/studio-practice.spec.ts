import { test, expect, type Browser, type Page } from '@playwright/test';
import { main, next, on, perform, ready, visit, type Opts } from './helpers/studioLessons';

/**
 * Reading and rhythm, the lines under the lessons at home (release 27): eight
 * steps each, made fresh every time. That what is made is good to play is
 * checked in src/studio/__tests__/practiceMake.test.ts.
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
const skill = async (page: Page, i: number) => {
  await page.locator('.ft-line').nth(i).click();
  await on(page, 'skill');
};
for (const size of SIZES)
  for (const [i, name] of [[1, 'reading'], [2, 'rhythm']] as const)
    test(`${name}: every step fits and reads well: ${size.lang} ${size.w ?? 390}×${size.h ?? 664}${size.how ? ', ' + size.how : ''}`, async ({ browser }) => {
      test.setTimeout(120_000);
      const v = await open(browser, size);
      const { page, look } = v;
      await look('home');
      await skill(page, i);
      await look('the steps');
      await expect(page.locator('.ft-steps button')).toHaveCount(8);
      for (let s = 0; s < 8; s++) {
        await page.locator('.ft-steps button').nth(s).click();
        await expect(page.locator('.ft-dots')).toBeVisible();
        const screens = await page.locator('.ft-dots i').count();
        for (let k = 0; k < screens; k++) {
          await look(`step ${s + 1}, ${await page.locator('.ft-lesson').getAttribute('data-step')}`);
          await next(page).click();
        }
        await on(page, 'skill');
      }
      // Gone past, none of them is done.
      await expect(page.locator('.ft-steps [data-done]')).toHaveCount(0);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });

test('a step is done once its last rhythm is tapped, and its note is filled at home, after a reload too', async ({ browser }) => {
  test.setTimeout(120_000);
  const v = await open(browser);
  const { page, look } = v;
  await skill(page, 2);
  await page.locator('.ft-go').click();
  await main(page).click();
  await ready(page);
  await next(page).click();
  const quiz = async (name: string, cards: number, byEar = false) => {
    if (byEar) await main(page).click();
    for (let i = 0; i < cards; i++) {
      if (i) await main(page).click();
      const answer = page.locator('.ft-choices button').first();
      await expect(answer).toHaveAttribute('data-call', 'true', { timeout: 15_000 });
      await answer.click();
      await expect(page.locator('h1[data-verdict]')).toBeVisible();
      // Right or wrong, one answer is marked as the right one.
      await expect(page.locator('.ft-choices [data-verdict="right"], .ft-choices [data-answer]')).toHaveCount(1);
      if (!i) await look(name + ', answered');
    }
    await ready(page);
    await next(page).click();
  };
  await quiz('how long', 5);
  await quiz('missing', 4);
  await quiz('which', 4, true);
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
  await expect(page.locator('.ft-tally')).toHaveText('1 / 8');
  await expect(page.locator('.ft-frame h1')).toHaveText('Rests');
  await page.goBack();
  for (const again of [false, true]) {
    if (again) await page.reload();
    await on(page, 'home');
    await expect(page.getByRole('button', { name: 'Rhythm, 1 of 8' })).toBeVisible();
  }
  expect(v.errors).toEqual([]);
  await v.context.close();
});

test('Back goes from a step to its skill and then home; "Home" goes there at once', async ({ browser }) => {
  const v = await open(browser);
  const { page } = v;
  await skill(page, 1);
  await page.locator('.ft-steps button').nth(5).click();
  await on(page, 'meet');
  await next(page).click();
  await on(page, 'say');
  await page.goBack();
  await on(page, 'skill');
  await page.locator('.ft-steps button').nth(5).click();
  await page.locator('.ft-tomap').click();
  await on(page, 'home');
  await skill(page, 1);
  await page.locator('.ft-foot button').first().click();
  await on(page, 'home');
  await v.context.close();
});
