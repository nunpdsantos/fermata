import { test, expect, type Browser, type Page } from '@playwright/test';
import { allTools, exploreDoor } from './helpers/studioLessons';

/**
 * Tall phones (24 December 2026; the owner's own, 412 × 778 inside another
 * app's browser): the piano took all the height that was left, its keys nine
 * times as long as wide, and the offer to install covered the instruction.
 * A real key is 150 mm by 23.5: 6.4 times.
 */
const LONGEST = 6.6;
const ODE = 15;
async function phone(browser: Browser, w: number, h: number, url: string, guitar = false) {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    locale: 'pt-PT',
    viewport: { width: w, height: h },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  if (guitar)
    await context.addInitScript(() => {
      if (localStorage.getItem('music-theory-app')) return;
      localStorage.setItem(
        'music-theory-app',
        JSON.stringify({ state: { instrument: 'guitar', lastView: 'explore' }, version: 6 }),
      );
      // An instrument chosen on an earlier visit that went no further: still a newcomer.
      localStorage.setItem('fermata-welcome-v1', 'pending');
    });
  const page = await context.newPage();
  await page.goto(url);
  await expect(page.locator('.ft-lesson h1')).toBeVisible();
  return { context, page };
}
async function fits(page: Page, name: string) {
  expect
    .soft(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), name)
    .toBeLessThanOrEqual(1);
  for (const key of await page.locator('.ft-white').all()) {
    const { width, height } = (await key.boundingBox())!;
    expect.soft(height / width, name).toBeLessThanOrEqual(LONGEST);
    expect.soft(height / width, name).toBeGreaterThan(2);
  }
}

/** What each phone's browser leaves to the page, its bars showing. */
const PHONES = {
  'iPhone SE': [375, 549],
  'iPhone 13 mini': [375, 629],
  'iPhone 16': [393, 659],
  'iPhone 17 Pro Max': [440, 796],
  'Galaxy S25': [360, 652],
  'Galaxy S20 FE': [412, 778],
  'Galaxy S20 FE, installed': [412, 866],
  'Galaxy Z Flip': [412, 880],
  'Galaxy Z Fold, closed': [344, 748],
  'Galaxy Z Fold, open': [691, 641],
  'iPhone 13 mini, sideways': [812, 320],
  'iPhone SE, sideways': [667, 331],
  'iPad mini': [744, 1026],
  'iPad mini, sideways': [1133, 650],
  'iPad Pro 13-inch': [1024, 1266],
  'Galaxy Tab S9, sideways': [1205, 573],
} as const;
for (const [name, [w, h]] of Object.entries(PHONES)) {
  for (const guitar of [false, true])
    test(`the first tune fits: ${name}${guitar ? ', guitar' : ''}`, async ({ browser }) => {
      const { context, page } = await phone(browser, w, h, '/?try=start', guitar);
      await fits(page, 'first');
      for (let i = 0; i < ODE; i++) {
        await page.locator('.ft-board [data-target]').first().click();
        await expect(page.locator('.ft-tally')).toHaveText(`${i + 1} / 15`);
      }
      await fits(page, 'played');
      await context.close();
    });
  // One of each kind: chords, a shape, names, written music with a piano or a drum under it, pads.
  test(`the lessons fit: ${name}`, async ({ browser }) => {
    test.setTimeout(90_000);
    for (const lesson of ['key', 'high', 'names', 'staff', 'black', 'copy', 'mood', 'fifth']) {
      const { context, page } = await phone(browser, w, h, `/?try=${lesson}`);
      for (let i = 0; i < 9; i++) {
        const at = (await page.locator('.ft-lesson').getAttribute('data-step'))!;
        await fits(page, `${lesson}, ${at}`);
        const next = page.locator('.ft-foot button').last();
        // The last dot has its ring on the last screen.
        if (await page.locator('.ft-dots i').last().getAttribute('data-here')) break;
        await next.click();
        await expect(page.locator('.ft-lesson')).not.toHaveAttribute('data-step', at);
      }
      await context.close();
    }
  });
}

/** Explore scrolls, so nothing there may need it: the whole instrument is in sight, and no string's name lies on the next. */
for (const guitar of [false, true])
  test(`Explore shows the whole ${guitar ? 'guitar' : 'piano'} on every phone and tablet`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    for (const [name, [w, h]] of Object.entries(PHONES)) {
      const context = await browser.newContext({
        storageState: { cookies: [], origins: [] },
        viewport: { width: w, height: h },
        isMobile: true,
        hasTouch: true,
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
      });
      await context.addInitScript(
        (instrument) => {
          localStorage.setItem(
            'music-theory-app',
            JSON.stringify({ state: { instrument, lastView: 'explore' }, version: 6 }),
          );
          localStorage.setItem('fermata-welcome-v1', 'seen');
        },
        guitar ? 'guitar' : 'piano',
      );
      const page = await context.newPage();
      await page.goto('/');
      await allTools(page);
      for (const topic of ['Notes', 'Chords', 'Scales', 'Progressions']) {
        await page.locator('.ft-topics button', { hasText: topic }).click();
        const board = page.locator(guitar ? '.ft-guitar' : '.ft-piano');
        await expect(board).toBeVisible();
        const under = await board.evaluate(
          (el) =>
            el.getBoundingClientRect().bottom -
            document.querySelector('.ft-scroll')!.getBoundingClientRect().bottom,
        );
        expect.soft(under, `${name}, ${topic}`).toBeLessThanOrEqual(1);
        const overlap = await page
          .locator('.ft-string > .ft-open :is(span, small)')
          .evaluateAll((all) =>
            Math.max(
              0,
              ...all
                .slice(1)
                .map((el, i) => all[i].getBoundingClientRect().bottom - el.getBoundingClientRect().top),
            ),
          );
        expect.soft(overlap, `${name}, ${topic}: open strings`).toBeLessThanOrEqual(3);
      }
      await context.close();
    }
  });

test('the offer to install never covers a screen of Studio', async ({ browser }) => {
  const { context, page } = await phone(browser, 412, 778, '/?try=start');
  await page.evaluate(() =>
    window.dispatchEvent(
      Object.assign(new Event('beforeinstallprompt'), {
        prompt: async () => {},
        userChoice: Promise.resolve({ outcome: 'dismissed' }),
      }),
    ),
  );
  const offer = page.getByRole('alert').filter({ hasText: 'Fermatina' });
  await page.locator('.ft-board [data-target]').first().click();
  await expect(page.locator('.ft-tally')).toHaveText('1 / 15');
  await expect(offer).toHaveCount(0);
  await page.locator('#tab-explore').click();
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'explore');
  await expect(offer).toHaveCount(0);
  await exploreDoor(page, 'chords').click();
  await expect(page.getByTestId('studio-title')).toBeVisible();
  await expect(offer).toHaveCount(0);
  await context.close();
});
