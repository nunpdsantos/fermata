import { test, expect, type Browser, type Page } from '@playwright/test';
import { auditPage } from './helpers/designAudit';

/**
 * Level 2, "First notes", while it is being tried (23 December 2026): "The
 * staff", "Two guide notes", "Five notes", "Steps and skips", "Notes in time"
 * and "A whole page" (`/?try=staff`, `guide`, `five`, `skip`, `time`, `page`).
 * What they say about music, and how a tune is judged, is checked in
 * src/studio/__tests__/.
 */
const LOCALE = { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' } as const;
type Lang = keyof typeof LOCALE;
interface Opts { lang?: Lang; w?: number; h?: number; how?: string }
async function visit(browser: Browser, url: string, { lang = 'en', w = 390, h = 664, how }: Opts = {}) {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] }, locale: LOCALE[lang],
    viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000,
    reducedMotion: 'reduce', serviceWorkers: 'block', colorScheme: how === 'night' ? 'dark' : 'light',
  });
  if (how)
    await context.addInitScript((how) => {
      if (localStorage.getItem('music-theory-app')) return;
      localStorage.setItem('music-theory-app', JSON.stringify({
        state: { instrument: how === 'guitar' ? 'guitar' : 'piano', lastView: 'explore', ...(how === 'night' ? { themeMode: 'fermata-night' } : {}) }, version: 6,
      }));
      localStorage.setItem('fermata-welcome-v1', 'seen');
    }, how);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await expect(page.locator('.ft-frame').first()).toBeVisible();
  const look = async (name: string) => {
    const audit = await auditPage(page, { minFontPx: 12, minTapPx: w < 1000 ? 43.5 : 36, tapExempt: '[data-midi]' });
    expect.soft(audit.fontViolations, name).toEqual([]);
    expect.soft(audit.contrastViolations, name).toEqual([]);
    expect.soft(audit.clipViolations, name).toEqual([]);
    expect.soft(audit.tapViolations, name).toEqual([]);
    expect.soft(audit.hScroll.scrollWidth, name).toBeLessThanOrEqual(audit.hScroll.clientWidth);
    // What to press is on screen before any scrolling.
    const floor = await page.locator('.ft-scroll').evaluate((e) => e.getBoundingClientRect().bottom);
    for (const button of await page.locator('.ft-scroll button[data-call]').all()) {
      const box = (await button.boundingBox())!;
      expect.soft(box.y + box.height, name).toBeLessThanOrEqual(floor + 0.5);
    }
    if (w === 390)
      expect.soft(await page.locator('.ft-scroll').evaluate((e) => e.scrollHeight - e.clientHeight), name).toBeLessThanOrEqual(1);
  };
  return { context, page, look, errors, low: how === 'guitar' ? 48 : 60 };
}
type Visit = Awaited<ReturnType<typeof visit>>;
const ODE = [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2];
const CLAIR = [0, 0, 0, 2, 4, 2, 0, 4, 2, 2, 0];
const SECOND = [7, 4, 4, 5, 2, 2, 0, 4, 7, 7, 0];
const PAGE = [[7, 4, 4, 5, 2, 2, 0, 2, 4, 5, 7, 7, 7], SECOND, [2, 2, 2, 2, 2, 4, 5, 4, 4, 4, 4, 4, 5, 7], SECOND];
const main = (page: Page) => page.locator('.ft-actions [data-main]');
const next = (page: Page) => page.locator('.ft-foot button').last();
const ready = (page: Page) => expect(next(page)).toHaveAttribute('data-ready', 'true');
const on = (page: Page, step: string) => expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', step);
const press = async ({ page, low }: Visit, ...notes: number[]) => {
  for (const n of notes) await page.locator(`.ft-board [data-midi="${low + n}"]`).first().click();
};
/** Four questions, the first answered wrong or right as it comes; the looks are taken on the way. */
async function quiz({ page, look }: Visit, name: string, answers: string) {
  const answer = (i: number) => page.locator(answers).nth(i);
  await expect(answer(0)).toHaveAttribute('data-call', 'true', { timeout: 10_000 });
  await look(name);
  await answer(0).click();
  await expect(page.locator('h1[data-verdict]')).toBeVisible();
  await look(name + ', answered');
  for (let i = 1; i < 4; i++) {
    await main(page).click();
    await expect(answer(1)).toHaveAttribute('data-call', 'true', { timeout: 10_000 });
    await answer(1).click();
    await expect(answer(1)).toHaveAttribute('data-verdict', /right|wrong/);
  }
  await ready(page);
  await look(name + ', done');
}
const CHOICES = '.ft-choices button';
const COLUMNS = '.ft-column';
/** Plays each note as its turn lights, in the page itself: a test's own clicks arrive too unevenly to be judged. */
const perform = (page: Page, notes: number[]) =>
  page.evaluate((notes) => {
    const w = window as typeof window & { stopPlaying?: () => void };
    w.stopPlaying?.();
    let last: string | null = null;
    let i = 0;
    const watch = new MutationObserver(() => {
      const at = document.querySelector('.ft-here[data-look="on"]')?.getAttribute('x');
      if (!at || at === last) return;
      last = at;
      const drum = document.querySelector('.ft-drum');
      drum?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      drum?.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
      if (!drum) document.querySelector<HTMLElement>(`.ft-board [data-midi="${notes[i]}"]`)!.click();
      i++;
    });
    watch.observe(document.querySelector('.ft-page')!, { subtree: true, attributes: true, childList: true });
    w.stopPlaying = () => watch.disconnect();
  }, notes);

const WALKS: Record<string, (v: Visit) => Promise<void>> = {
  async staff(v) {
    const { page, look } = v;
    await look('write');
    await press(v, 0, 9);
    await look('write, a slip');
    await press(v, 2, 4, 5, 7);
    await ready(page);
    await look('written');
    await next(page).click();
    await quiz(v, 'higher', COLUMNS);
    await next(page).click();
    await quiz(v, 'line', CHOICES);
    await next(page).click();
    await look('follow');
    await press(v, 0, 7);
    await look('follow, a slip');
    await press(v, 2, 4, 2, 4, 5, 7, 5, 4, 2, 0);
    await ready(page);
    await look('followed');
  },
  async guide(v) {
    const { page, look } = v;
    await look('meet');
    await press(v, 0, 5);
    await look('meet, a slip');
    await press(v, 7);
    await ready(page);
    await look('met');
    await next(page).click();
    await quiz(v, 'which', CHOICES);
    await next(page).click();
    await look('play');
    await press(v, 12);
    await look('play, another octave');
    await press(v, 0, 7, 7, 0, 7, 0, 0, 7);
    await ready(page);
    await next(page).click();
    await look('beside');
    await press(v, 2, 5, 4);
    await ready(page);
    await look('all five');
  },
  async five(v) {
    const { page, look } = v;
    await look('row');
    for (let i = 0; i < 5; i++) await page.locator(COLUMNS).nth(i).click();
    await ready(page);
    await look('row, all');
    await next(page).click();
    await quiz(v, 'say', CHOICES);
    await next(page).click();
    await quiz(v, 'where', COLUMNS);
    await next(page).click();
    await look('play');
    await press(v, 4, 0, 7, 2, 5, 4, 7, 0);
    await ready(page);
    await next(page).click();
    await look('tune');
    await press(v, ...ODE);
    await ready(page);
    await look('tune, read');
  },
  async skip(v) {
    const { page, look } = v;
    await quiz(v, 'see', CHOICES);
    await next(page).click();
    await look('hear');
    await main(page).click();
    await quiz(v, 'by ear', CHOICES);
    await next(page).click();
    await look('play');
    await press(v, 0, 4, 7, 4, 0, 2, 5, 2, 0);
    await ready(page);
    await next(page).click();
    await press(v, ...CLAIR.slice(0, 5));
    await look('tune, half way');
    await press(v, ...CLAIR.slice(5));
    await ready(page);
    await look('tune, read');
  },
  async time({ low, ...v }) {
    const { page, look } = v;
    await look('watch');
    await main(page).click();
    await expect(page.locator('.ft-here[data-look="on"]')).toBeVisible({ timeout: 10_000 });
    await look('watching');
    await expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 25_000 });
    await look('watched');
    await next(page).click();
    await quiz({ low, ...v }, 'bar', CHOICES);
    for (const step of ['tap', 'play']) {
      await next(page).click();
      await on(page, step);
      await look(step);
      await main(page).click();
      await perform(page, CLAIR.map((n) => low + n));
      await expect(page.locator('.ft-head[data-look="right"]').nth(1)).toBeVisible({ timeout: 15_000 });
      await look(step + ', going by');
      await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 25_000 });
      await ready(page);
      await look(step + ', done');
    }
  },
  async page(v) {
    const { page, look } = v;
    for (const line of [0, 1]) {
      await look('line ' + (line + 1));
      await press(v, ...PAGE[line]);
      await ready(page);
      await look(`line ${line + 1}, read`);
      await next(page).click();
    }
    await look('time');
    await next(page).click();
    await look('whole');
    await press(v, ...PAGE.flat());
    await expect(page.locator('.ft-whole .ft-paper')).toHaveCount(4);
    await ready(page);
    await look('whole, read');
  },
};

const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt' }, { lang: 'es', w: 320, h: 568 }, { lang: 'pt', w: 844, h: 390 },
  { lang: 'en', w: 1440, h: 900 }, { lang: 'pt', how: 'guitar' }, { lang: 'en', how: 'night' },
  { lang: 'pt', w: 320, h: 568, how: 'guitar' },
];
for (const [lesson, walk] of Object.entries(WALKS))
  for (const size of SIZES) {
    const { lang, w = 390, h = 664, how } = size;
    test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(150_000);
      const v = await visit(browser, '/?try=' + lesson, size);
      await walk(v);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
  }

test('a long line moves up as it is read: the note to play and the clef are always in sight', async ({ browser }) => {
  const v = await visit(browser, '/?try=five');
  const { context, page } = v;
  for (let i = 0; i < 4; i++) await next(page).click();
  await on(page, 'tune');
  const window = (await page.locator('.ft-score').boundingBox())!;
  const seen = async (what: string) => {
    const box = (await page.locator(what).boundingBox())!;
    expect(box.x, what).toBeGreaterThanOrEqual(window.x - 1);
    expect(box.x + box.width, what).toBeLessThanOrEqual(window.x + window.width + 1);
    return box;
  };
  const clef = await seen('.ft-clef');
  let moved = 0;
  for (const n of ODE) {
    const note = await seen('.ft-here[data-look="next"]');
    expect(note.x).toBeGreaterThanOrEqual(clef.x + clef.width - 1);
    expect((await seen('.ft-clef')).x).toBe(clef.x);
    moved = Math.max(moved, await page.locator('.ft-score').evaluate((e) => e.scrollLeft));
    await press(v, n);
  }
  expect(moved).toBeGreaterThan(20);
  // Read to its end, it goes back to the beginning, to be heard.
  await expect.poll(() => page.locator('.ft-score').evaluate((e) => e.scrollLeft)).toBe(0);
  await context.close();
});

test('the keyboard alone can answer and play', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=staff', { w: 1366, h: 768 });
  for (const n of [0, 2, 4, 5, 7]) await page.locator(`.ft-board [data-midi="${60 + n}"]`).press('Enter');
  await next(page).press('Enter');
  await expect(page.locator('.ft-frame h1')).toBeFocused();
  await page.locator(COLUMNS).nth(1).press('Enter');
  await expect(page.locator('h1[data-verdict="right"]')).toBeVisible();
  await context.close();
});
