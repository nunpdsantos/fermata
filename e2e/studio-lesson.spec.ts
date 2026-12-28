import { test, expect, type Browser, type Page } from '@playwright/test';
import { auditPage } from './helpers/designAudit';
import { allTools } from './helpers/studioLessons';

/**
 * Two of Studio's own lessons: "Your chords live in a key" (`/?try=key`, 22
 * December 2026) and "Low and high" (`/?try=high`, 23 December 2026). The path
 * opens them (studio-front.spec.ts). What they say about music is checked
 * in src/studio/__tests__/.
 */
const LOCALE = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' } as const;
type Lang = keyof typeof LOCALE;
const LINK = '/?try=key';
const HIGH = '/?try=high';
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
const settings = (instrument: 'piano' | 'guitar') => ({
  'music-theory-app': JSON.stringify({ state: { instrument, lastView: 'drill' }, version: 6 }),
  'fermata-welcome-v1': 'seen',
});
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
  await expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  await next(page).click();
  for (const [name, at] of [['ear', 1], ['ear2', 2]] as const) {
    await step(page, name);
    await main(page).click();
    await expect(ear(page, 0)).toHaveAttribute('data-on', 'true');
    await ear(page, 0).click();
    await expect(ear(page, 0)).toBeDisabled();
    await look(name);
    await ear(page, at).click();
    await expect(ear(page, 0)).toHaveAttribute('data-verdict', 'wrong');
    await expect(ear(page, at)).toHaveAttribute('data-verdict', 'right');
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

/** The same for "Low and high"; `low` is its lowest C on this instrument. */
async function throughHigh(page: Page, low: number, look: (name: string) => Promise<void> = async () => {}) {
  const press = (...offsets: number[]) =>
    offsets.reduce((before, n) => before.then(() => page.locator(`.ft-board [data-midi="${low + n}"]`).first().click()), Promise.resolve());
  await step(page, 'hear');
  await ear(page, 0).click();
  await expect(ear(page, 0)).toHaveAttribute('data-on', 'true');
  await ear(page, 1).click();
  await look('hear');
  await next(page).click();
  await step(page, 'ear');
  await look('ear');
  await main(page).click();
  // A miss, then each distance answered right.
  for (const [i, answer] of [0, 0, 0, 0, 1].entries()) {
    await ear(page, answer).click();
    await expect(ear(page, answer)).toHaveAttribute('data-verdict', i ? 'right' : 'wrong');
    await expect(page.locator('.ft-ear [data-answer]')).toHaveCount(i ? 0 : 1);
    if (!i || i === 4) await look(i ? 'ear, the last answer' : 'ear, a miss');
    if (i < 4) await main(page).click();
  }
  await expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  await next(page).click();
  await step(page, 'climb');
  await look('climb');
  await press(0, 4, 5, 7);
  await look('climbed');
  await press(11, 7, 5, 0);
  await expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  await look('came down');
  await next(page).click();
  await step(page, 'why');
  await look('why');
  await main(page).click();
  await expect(page.locator('.ft-board [data-on]').first()).toBeVisible();
  await look('why, sounding');
  await next(page).click();
  await step(page, 'tune');
  await main(page).click();
  await look('tune');
  await page.locator('.ft-choices button').first().click();
  await look('tune, a miss');
  await page.locator('.ft-choices button').last().click();
  await expect(page.locator('.ft-choices button').first()).toHaveAttribute('data-verdict', 'wrong');
  await expect(page.locator('.ft-choices button').last()).toHaveAttribute('data-verdict', 'right');
  await look('tune answered');
  await next(page).click();
  await step(page, 'use');
  await look('use');
  await press(0, 0, 4, 11, 5);
  await expect(page.locator('.ft-board [data-target]').first()).toBeVisible();
  await look('use, the mark');
  await press(7, 7, 9, 9, 7);
  await expect(page.locator('.ft-links')).toBeVisible();
  await look('use, done');
}

const SCREENS = [
  ['key', 'en', 390, 664], ['key', 'pt', 390, 664], ['key', 'es', 390, 664], ['key', 'en', 320, 568],
  ['key', 'pt', 844, 390], ['key', 'es', 667, 375], ['key', 'en', 640, 360], ['key', 'pt', 1440, 900],
  ['piano', 'en', 390, 664], ['piano', 'pt', 390, 664], ['guitar', 'es', 390, 664], ['guitar', 'pt', 390, 664],
  ['guitar', 'es', 320, 568], ['piano', 'pt', 320, 568], ['piano', 'pt', 844, 390], ['guitar', 'es', 667, 375],
  ['piano', 'en', 1440, 900], ['guitar', 'pt', 1440, 900],
] as const;
for (const [what, lang, w, h] of SCREENS) {
  test(`every screen fits and reads well: ${what === 'key' ? 'chords' : 'low and high, ' + what}, ${lang} ${w}×${h}`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { context, page } = await visit(browser, {
      lang, w, h,
      url: what === 'key' ? LINK : HIGH,
      saved: what === 'guitar' ? settings('guitar') : undefined,
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const look = async (name: string) => {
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
    };
    if (what === 'key') await through(page, look);
    else await throughHigh(page, what === 'guitar' ? 48 : 60, look);
    expect(errors).toEqual([]);
    await context.close();
  });
}

test('it opens again where it was left, until it is closed', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await step(page, 'hear');
  expect(new URL(page.url()).search).toBe('');
  await next(page).click();
  await next(page).click();
  await page.reload();
  await step(page, 'ear');
  // Explore, and back to the lesson by its tab; the tab again is the map, and the lesson is still where it was.
  await allTools(page);
  await page.locator('#tab-lessons').click();
  await step(page, 'ear');
  await page.locator('#tab-lessons').click();
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'path');
  await page.goto(LINK);
  await step(page, 'ear');
  // Nothing of the learner's was written: no lesson ticked, no answer counted.
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /progress|session|drill/.test(k)))).toEqual([]);
  await page.locator('#tab-home').click();
  await expect(page.locator('.ft-front')).toBeVisible();
  await page.reload();
  await expect(page.locator('.ft-front')).toBeVisible();
  await expect(page.locator('[data-lesson]')).toHaveCount(0);
  // The link again: where it was closed.
  await page.goto(LINK);
  await step(page, 'ear');
  await context.close();
});

test('the older lesson of the same name is as it was', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: '/' });
  await page.goto('/?lesson=l1u35m1');
  await expect(page.locator('#learn-panel h1').first()).toHaveText('Your Chords Live in a Key');
  await expect(page.locator('#learn-panel')).toContainText('Four Chords That Belong Together');
  await context.close();
});

test('a newcomer gets the guitar; someone who has used Fermatina keeps their instrument and can change it', async ({ browser }) => {
  const first = await visit(browser);
  await expect(first.page.locator('.ft-guitar')).toBeVisible();
  await first.context.close();
  const { context, page } = await visit(browser, { saved: settings('piano') });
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
  await page.locator('.ft-necks button').first().click();
  await expect(page.locator('.ft-guitar')).toBeVisible();
  await context.close();
});

test('the song plays to its end, and the lesson says what comes next', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await main(page).click();
  const lit = page.locator('.ft-song [aria-pressed="true"]');
  await expect(lit).toHaveText('D', { timeout: 5_000 });
  await expect(lit).toHaveText('Am', { timeout: 5_000 });
  await expect(page.locator('.ft-lesson h1')).toHaveText('They fit together', { timeout: 25_000 });
  await expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  await context.close();
});

test('stopped by leaving: no chord goes on sounding in Explore', async ({ browser }) => {
  const { context, page } = await visit(browser);
  await next(page).click();
  await main(page).click();
  await expect(page.locator('.ft-count')).toBeVisible();
  await allTools(page);
  await page.locator('#tab-lessons').click();
  await expect(main(page)).toContainText('Play along');
  await context.close();
});

test('the end opens the song in Explore, in its key; a second time asks something else', async ({ browser }) => {
  // The song is played along with to its end on the way.
  test.setTimeout(90_000);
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

test('each lesson keeps its own place, and a beginner is not handed a guitar', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: HIGH });
  await step(page, 'hear');
  await expect(lesson(page)).toHaveAttribute('data-lesson', 'high');
  await expect(page.locator('.ft-piano')).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  await next(page).click();
  await page.goto(LINK);
  await expect(lesson(page)).toHaveAttribute('data-lesson', 'key');
  await step(page, 'hear');
  await page.goto(HIGH);
  await step(page, 'ear');
  await page.reload();
  await expect(lesson(page)).toHaveAttribute('data-lesson', 'high');
  await step(page, 'ear');
  await context.close();
});

test('the tune plays to its end, and its last note is not shown before the answer', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: HIGH });
  for (let i = 0; i < 4; i++) await next(page).click();
  await step(page, 'tune');
  await main(page).click();
  // Each note is lit for half a second: watched on every frame, not now and then.
  const lit = await page.waitForFunction(() => {
    const seen = ((window as unknown as { seen?: string[] }).seen ??= []);
    const steps = Array.from(document.querySelectorAll('.ft-shape i'));
    const at = steps.findIndex((x) => x.hasAttribute('data-on'));
    const key = document.querySelector('.ft-board [data-on]')?.getAttribute('data-midi') ?? 'no key';
    const now = `${at}: ${key}`;
    if (at >= 0 && seen.at(-1) !== now) seen.push(now);
    return at === 6 && seen;
  });
  expect(await lit.jsonValue()).toEqual(['0: 60', '1: 60', '2: 67', '3: 67', '4: 69', '5: 69', '6: no key']);
  await expect(main(page)).toContainText('Listen again', { timeout: 5_000 });
  await context.close();
});

test('the keyboard alone can do it', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: HIGH, w: 1366, h: 768 });
  for (let i = 0; i < 2; i++) await next(page).press('Enter');
  await step(page, 'climb');
  await expect(page.locator('.ft-lesson h1')).toBeFocused();
  for (const n of [60, 62, 64, 65]) await page.locator(`.ft-board [data-midi="${n}"]`).press('Enter');
  await expect(page.locator('.ft-lesson h1')).toHaveText('✓Great! Now 4 going down');
  await context.close();
});

test('one thing to press at a time, and the answer shows where it was pressed', async ({ browser }) => {
  const { context, page } = await visit(browser, { url: HIGH });
  /** What stands out as the thing to press: filled or ringed, the instrument, or the way on. */
  const calls = () =>
    page.locator('.ft-lesson').evaluate((e) =>
      Array.from(e.querySelectorAll('[data-call], .ft-foot [data-ready]')).map((x) =>
        x.classList.contains('ft-stage') ? 'instrument' : (x.textContent ?? '').replace(/[^A-Za-z ]/g, '').trim()));
  await expect.poll(calls).toEqual(['Low']);
  await ear(page, 0).click();
  await expect.poll(calls).toEqual(['High']);
  await ear(page, 1).click();
  await expect.poll(calls).toEqual(['Next']);
  await next(page).click();
  await expect.poll(calls).toEqual(['Listen']);
  await main(page).click();
  await expect.poll(calls).toEqual(['First', 'Second']);
  await ear(page, 0).click();
  await expect(ear(page, 0)).toHaveAttribute('data-verdict', 'wrong');
  // Never by colour alone: the sign is drawn before the word.
  expect(await ear(page, 0).evaluate((e) => getComputedStyle(e, '::before').content)).toContain('✗');
  expect(await ear(page, 1).evaluate((e) => getComputedStyle(e, '::before').content)).toContain('✓');
  await expect.poll(calls).toEqual(['Two more notes']);
  await next(page).click();
  await expect.poll(calls).toEqual(['instrument']);
  await page.locator('.ft-board [data-midi="64"]').click();
  await expect(page.locator('.ft-board [data-mark="right"]')).toHaveText('✓');
  await page.locator('.ft-board [data-midi="60"]').click();
  await expect(page.locator('.ft-board [data-mark="wrong"]')).toHaveText('✗');
  await context.close();
});
