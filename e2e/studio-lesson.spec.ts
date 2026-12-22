import { test, expect, type Browser, type Page } from '@playwright/test';
import { auditPage } from './helpers/designAudit';

/**
 * Studio's first own lesson, "Your chords live in a key" (22 December 2026),
 * while it is being tried: `/?try=key` opens it and nothing links to it.
 * What it says about music is checked in src/studio/__tests__/.
 */
const LOCALE = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' } as const;
type Lang = keyof typeof LOCALE;
const LINK = '/?try=key';
async function visit(
  browser: Browser,
  opts: { lang?: Lang; w?: number; h?: number; url?: string; saved?: Record<string, string>; night?: boolean } = {},
) {
  const w = opts.w ?? 390;
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] }, locale: LOCALE[opts.lang ?? 'en'],
    viewport: { width: w, height: opts.h ?? 664 }, isMobile: w < 1000, hasTouch: w < 1000,
    reducedMotion: 'reduce', serviceWorkers: 'block', colorScheme: opts.night ? 'dark' : 'light',
  });
  if (opts.saved)
    await context.addInitScript((saved) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v);
    }, opts.saved);
  const page = await context.newPage();
  await page.goto(opts.url ?? LINK);
  await expect(page.locator('.ft-frame').first()).toBeVisible();
  return { context, page };
}
const lesson = (page: Page) => page.locator('.ft-lesson');
const next = (page: Page) => page.locator('.ft-foot button').last();
const main = (page: Page) => page.locator('.ft-actions [data-main]');
const ear = (page: Page, i: number) => page.locator('.ft-ear button').nth(i);
const step = (page: Page, name: string) => expect(lesson(page)).toHaveAttribute('data-step', name);

/** From the first screen to the last, `look` called on every state worth seeing. */
async function through(page: Page, look: (name: string) => Promise<void> = async () => {}) {
  await step(page, 'hear');
  await main(page).click();
  await expect(page.locator('.ft-board [data-on]').first()).toBeVisible();
  await look('hear');
  await next(page).click();
  await step(page, 'play');
  await look('play');
  await main(page).click();
  await expect(page.locator('.ft-count')).toBeVisible();
  await expect(next(page)).toHaveAttribute('data-ready', 'true');
  await next(page).click();
  for (const [name, at] of [['ear', 1], ['ear2', 2]] as const) {
    await step(page, name);
    await main(page).click();
    await expect(ear(page, 0)).toHaveAttribute('data-on', 'true');
    await ear(page, 0).click();
    await expect(ear(page, 0)).toBeDisabled();
    await look(name);
    await ear(page, at).click();
    await expect(ear(page, at)).toHaveAttribute('data-found', 'true');
    await look(name + ' answered');
    await next(page).click();
  }
  await step(page, 'why');
  for (let i = 0; i < 4; i++) await main(page).click();
  await expect(page.locator('.ft-seven [data-have]')).toHaveCount(7);
  await look('why');
  await next(page).click();
  await step(page, 'use');
  await page.locator('.ft-choices button').first().click();
  await look('use, a wrong answer');
  await page.locator('.ft-choices button').nth(1).click();
  await expect(page.locator('.ft-links')).toBeVisible();
  await look('use');
}

const SCREENS = [
  ['en', 390, 664], ['pt', 390, 664], ['es', 390, 664], ['en', 320, 568], ['pt', 844, 390], ['es', 667, 375], ['en', 640, 360], ['pt', 1440, 900],
] as const;
for (const [lang, w, h] of SCREENS) {
  test(`every screen of the lesson fits and reads well, ${lang} ${w}×${h}`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { context, page } = await visit(browser, { lang, w, h });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await through(page, async (name) => {
      const audit = await auditPage(page, { minFontPx: 12, minTapPx: w < 1000 ? 43.5 : 36, tapExempt: '[data-midi]' });
      expect.soft(audit.fontViolations, name).toEqual([]);
      expect.soft(audit.contrastViolations, name).toEqual([]);
      expect.soft(audit.clipViolations, name).toEqual([]);
      expect.soft(audit.tapViolations, name).toEqual([]);
      expect.soft(audit.hScroll.scrollWidth, name).toBeLessThanOrEqual(audit.hScroll.clientWidth);
      // The thing to do, and the way on, without scrolling.
      const foot = (await page.locator('.ft-foot').boundingBox())!;
      expect.soft(foot.y + foot.height, name).toBeLessThanOrEqual(h + 0.5);
      for (const at of [main(page), page.locator('.ft-choices, .ft-ear')])
        for (const box of await at.all()) {
          const b = (await box.boundingBox())!;
          expect.soft(b.y + b.height, name).toBeLessThanOrEqual(foot.y + (h < 400 ? 24 : 0.5));
        }
      if (w === 390) expect.soft(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), name).toBeLessThanOrEqual(1);
    });
    expect(errors).toEqual([]);
    await context.close();
  });
}

test('it opens again where it was left, and only for someone who had the link', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await step(page, 'hear');
  expect(new URL(page.url()).search).toBe('');
  await next(page).click();
  await next(page).click();
  await page.reload();
  await step(page, 'ear');
  // Explore and back.
  await page.locator('#tab-explore').click();
  await expect(page.getByTestId('studio-title')).toBeVisible();
  await page.locator('#tab-learn').click();
  await step(page, 'ear');
  // Nothing of the learner's was written: no lesson ticked, no answer counted.
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /progress|session|drill/.test(k)))).toEqual([]);
  await page.locator('.ft-lesson .ft-context button').click();
  await expect(page.locator('.ft-question')).toHaveText('C major');
  await page.reload();
  await expect(page.locator('.ft-question')).toHaveText('C major');
  await expect(lesson(page)).toHaveCount(0);
  // The link again: where it was closed.
  await page.goto(LINK);
  await step(page, 'ear');
  await context.close();
});

test('without the link there is no such lesson, and the one in Learn is as it was', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: '/' });
  await expect(lesson(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('fermatina.studio.lesson.v1'))).toBeNull();
  await page.goto('/?lesson=l1u35m1');
  await expect(page.locator('#learn-panel h1').first()).toHaveText('Your Chords Live in a Key');
  await expect(page.locator('#learn-panel')).toContainText('Four Chords That Belong Together');
  await context.close();
});

test('a newcomer gets the guitar; someone who has used Fermatina keeps their instrument and can change it', async ({ browser }) => {
  const first = await visit(browser);
  await expect(first.page.locator('.ft-guitar')).toBeVisible();
  await first.context.close();
  const saved = { 'music-theory-app': JSON.stringify({ state: { instrument: 'piano', lastView: 'drill' }, version: 6 }), 'fermata-welcome-v1': 'seen' };
  const { context, page } = await visit(browser, { saved });
  await step(page, 'hear');
  await expect(page.locator('.ft-piano')).toBeVisible();
  // The keys hold still while the chords change.
  const keys = () => page.locator('.ft-piano [data-midi]').evaluateAll((xs) => xs.map((x) => x.getAttribute('data-midi')).join());
  const before = await keys();
  for (let i = 0; i < 6; i++) {
    await page.locator('.ft-song button').nth(i).click();
    expect(await keys()).toBe(before);
  }
  await page.locator('.ft-voice').click();
  await page.locator('.ft-sheet').getByRole('button', { name: 'Guitar', exact: true }).click();
  await expect(page.locator('.ft-guitar')).toBeVisible();
  await context.close();
});

test('the song plays to its end, and the lesson says what comes next', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await main(page).click();
  const lit = page.locator('.ft-song [aria-pressed="true"]');
  await expect(lit).toHaveText('D', { timeout: 5_000 });
  await expect(lit).toHaveText('Am', { timeout: 5_000 });
  await expect(page.locator('.ft-copy')).toHaveText('They sound right together. Now play them yourself.', { timeout: 25_000 });
  await expect(next(page)).toHaveAttribute('data-ready', 'true');
  await context.close();
});

test('stopped by leaving: no chord goes on sounding in Explore', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await next(page).click();
  await main(page).click();
  await expect(page.locator('.ft-count')).toBeVisible();
  await page.locator('#tab-explore').click();
  await expect(page.getByTestId('studio-title')).toBeVisible();
  await page.locator('#tab-learn').click();
  await expect(main(page)).toContainText('Play along');
  await context.close();
});

test('the end opens the song in Explore, in its key; a second time asks something else', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await through(page);
  await page.locator('.ft-links button').last().click();
  await step(page, 'hear');
  await next(page).click();
  await next(page).click();
  await main(page).click();
  await ear(page, 1).click();
  await expect(ear(page, 1)).toBeDisabled();
  await ear(page, 3).click();
  await expect(ear(page, 3)).toHaveText('D♭');
  for (let i = 0; i < 3; i++) await next(page).click();
  await page.locator('.ft-choices button').nth(1).click();
  await page.locator('.ft-links button').first().click();
  await expect(page.getByTestId('studio-title')).toContainText('G major');
  await expect(page.locator('.ft-song button')).toHaveText(['G', 'D', 'Am', 'G', 'D', 'C', '＋']);
  await context.close();
});
