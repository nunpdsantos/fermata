import { test, expect, type Browser, type Page } from '@playwright/test';
import { auditPage } from './helpers/designAudit';
import { course } from './helpers/studioLessons';

/**
 * The four lessons that complete Level 1 while they are being tried (23
 * December 2026): "The beat", "Long and short", "Notes have names" and "A
 * tune by ear" (`/?try=beat`, `long`, `names`, `ear`). What they say about
 * music, and how a tap is judged, is checked in src/studio/__tests__/.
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
const main = (page: Page) => page.locator('.ft-actions [data-main]');
const next = (page: Page) => page.locator('.ft-foot button').last();
/** Which answer is marked as the right one after a miss: that question comes again at the end. */
const answer = (page: Page) => page.locator('.ft-choices button').evaluateAll((all) => all.findIndex((x) => x.matches('[data-answer], [data-verdict="right"]')));
/** What sounds is heard to its end before a screen is done: a whole song along with the app takes a while. */
const ready = (page: Page) => expect(next(page)).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
const choice = (page: Page, i: number) => page.locator('.ft-choices button').nth(i);
/** Taps the drum as each beat lights, in the page itself: a test's own clicks arrive too unevenly to be judged. */
const follow = (page: Page, every = 1) =>
  page.evaluate((every) => {
    const w = window as typeof window & { stopTapping?: () => void };
    w.stopTapping?.();
    let last = -1;
    const watch = new MutationObserver(() => {
      const i = Array.from(document.querySelectorAll('.ft-beats i, .ft-rhythm i')).findIndex((x) => x.hasAttribute('data-on'));
      if (i === last) return;
      last = i;
      if (i < 0 || i % every) return;
      const drum = document.querySelector('.ft-drum')!;
      drum.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      drum.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    });
    watch.observe(document.querySelector('.ft-page')!, { subtree: true, attributes: true, attributeFilter: ['data-on'] });
    w.stopTapping = () => watch.disconnect();
  }, every);
/** Holds the drum down for some milliseconds, timed in the page. */
const hold = (page: Page, ms: number) =>
  page.evaluate(async (ms) => {
    const drum = document.querySelector('.ft-drum')!;
    drum.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await new Promise((r) => setTimeout(r, ms));
    drum.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
  }, ms);

const WALKS: Record<string, (v: Visit) => Promise<void>> = {
  async beat({ page, look }) {
    await look('make');
    await page.evaluate(async () => {
      for (let i = 0; i < 9; i++) {
        const drum = document.querySelector('.ft-drum')!;
        drum.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
        drum.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
        await new Promise((r) => setTimeout(r, 400));
      }
    });
    await ready(page);
    await look('made');
    for (const [name, every] of [['follow', 1], ['keep', 1], ['strong', 4], ['under', 1]] as const) {
      await next(page).click();
      await expect(page.locator('.ft-lesson')).toHaveAttribute('data-step', name);
      await look(name);
      await main(page).click();
      if (name === 'follow') {
        // Nothing tapped: the missed beats show, and the way on is to try again.
        await expect(page.locator('.ft-beats [data-missed]')).toHaveCount(8, { timeout: 15_000 });
        await look('missed');
        await main(page).click();
      }
      await follow(page, every);
      await expect(page.locator('.ft-beats b').nth(1)).toBeVisible({ timeout: 10_000 });
      await look(name + ', tapping');
      await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 20_000 });
      await ready(page);
      await look(name + ', kept');
    }
  },
  async long({ page, look }) {
    await look('hear');
    await page.locator('.ft-ear button').first().click();
    await page.locator('.ft-ear button').last().click();
    await ready(page);
    await look('heard');
    await next(page).click();
    await look('hold');
    await hold(page, 100);
    await expect(page.locator('h1[data-verdict="wrong"]')).toBeVisible();
    await look('too short');
    for (const beats of [2, 1, 4]) await hold(page, (beats * 60_000) / 92);
    await ready(page);
    await look('held');
    await next(page).click();
    await look('count');
    await main(page).click();
    await expect(choice(page, 0)).toHaveAttribute('data-call', 'true', { timeout: 10_000 });
    await look('asking');
    await choice(page, 0).click();
    await look('wrong');
    const again = await answer(page);
    for (const right of [2, 0, again]) {
      await main(page).click();
      await expect(choice(page, right)).toHaveAttribute('data-call', 'true', { timeout: 10_000 });
      await choice(page, right).click();
      await expect(choice(page, right)).toHaveAttribute('data-verdict', 'right');
    }
    await ready(page);
    await next(page).click();
    await look('signs');
    for (let i = 0; i < 3; i++) await choice(page, i).click();
    await ready(page);
    await look('signs, seen');
    await next(page).click();
    await look('tap');
    for (const line of ['first', 'second']) {
      await main(page).click();
      await follow(page);
      await expect(page.locator('h1[data-verdict]')).toHaveCount(0);
      await expect(page.locator('h1[data-verdict="right"]')).toBeVisible({ timeout: 20_000 });
      await look('tap, ' + line);
    }
    await ready(page);
  },
  async names({ page, look, low }) {
    const press = async (...notes: number[]) => {
      for (const n of notes) await page.locator(`.ft-board [data-midi="${low + n}"]`).first().click();
    };
    await look('up');
    await press(0, 2, 9);
    await look('up, a slip');
    await press(4, 5, 7, 9, 11, 12);
    await ready(page);
    await look('up, all seven');
    await next(page).click();
    await press(5);
    await look('find, a slip');
    await press(12, 0);
    await ready(page);
    await next(page).click();
    await press(5);
    await look('name, a slip');
    await press(4, 7, 2, 9, 5, 11);
    await ready(page);
    await look('name, all');
    await next(page).click();
    await look('say');
    await choice(page, 1).click();
    await look('say, wrong');
    const again = await answer(page);
    for (const right of [1, 1, 1, again]) {
      await main(page).click();
      await choice(page, right).click();
    }
    await ready(page);
    await next(page).click();
    await press(0, 0, 7, 4);
    await look('read, a slip');
    await press(7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0);
    await ready(page);
    await look('read');
  },
  async ear({ page, look, low }) {
    const press = async (...notes: number[]) => {
      for (const n of notes) await page.locator(`.ft-board [data-midi="${low + n}"]`).first().click();
    };
    await look('echo');
    await main(page).click();
    await press(0, 7);
    await look('echo, a slip');
    await press(4);
    await look('echo, found');
    // The one that was missed comes again at the end.
    for (const echo of [[4, 2, 0], [0, 4, 7], [7, 5, 4, 0], [0, 4]]) {
      await main(page).click();
      await press(...echo);
    }
    await ready(page);
    for (const part of [[0, 2, 4, 0], [4, 5, 7], [7, 9, 7, 5, 4, 0], [0, -5, 0]]) {
      await next(page).click();
      // Heard first: before that a key only sounds.
      await main(page).click();
      await press(...part);
      await ready(page);
    }
    await look('last part');
    await next(page).click();
    await look('whole');
    await press(0, 2, 4, 0, 4, 5, 7, 7, 9, 7, 5, 4, 0, 0, -5, 0);
    await ready(page);
    await look('whole, played');
  },
};

const SIZES: readonly Opts[] = [
  { lang: 'en' }, { lang: 'pt' }, { lang: 'es', w: 320, h: 568 }, { lang: 'pt', w: 844, h: 390 },
  { lang: 'en', w: 1440, h: 900 }, { lang: 'pt', how: 'guitar' }, { lang: 'en', how: 'night' },
];
for (const [lesson, walk] of Object.entries(WALKS))
  for (const size of SIZES) {
    // The two rhythm lessons show no instrument.
    if (size.how === 'guitar' && (lesson === 'beat' || lesson === 'long')) continue;
    const { lang, w = 390, h = 664, how } = size;
    test(`"${lesson}" from start to end: ${lang} ${w}×${h}${how ? ', ' + how : ''}`, async ({ browser }) => {
      test.setTimeout(150_000);
      const v = await visit(browser, '/?try=' + lesson, size);
      await walk(v);
      expect(v.errors).toEqual([]);
      await v.context.close();
    });
  }

test('the drum answers a finger, and a finger that slides off lets the note go', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=long', { w: 1440, h: 900 });
  for (const i of [0, 1]) await page.locator('.ft-ear button').nth(i).click();
  await next(page).click();
  const box = (await page.locator('.ft-drum').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(page.locator('.ft-drum')).toHaveAttribute('data-down', 'true');
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(page.locator('.ft-drum[data-down]')).toHaveCount(0);
  await expect(page.locator('h1[data-verdict="wrong"]')).toBeVisible();
  await context.close();
});

test('a level ends on its last lesson, and leads to the next one', async ({ browser }) => {
  const { context, page } = await visit(browser, '/?try=start');
  await page.evaluate(() => {
    localStorage.setItem('fermatina.studio.front.v1', '{"played":true}');
    const at = Object.fromEntries(['high', 'beat', 'long', 'names'].map((id) => [id, { step: 0, runs: 1, done: true }]));
    localStorage.setItem('fermatina.studio.lesson.v1', JSON.stringify({ open: null, at: { ...at, ear: { step: 5, runs: 0 } } }));
  });
  await page.reload();
  await expect(page.locator('.ft-go')).toHaveText('Carry on · 6 / 6');
  await page.locator('.ft-go').click();
  await next(page).click();
  // The rest of the day first: a hand, a voice, an ear. Gone past, they are not offered again.
  await expect(page.locator('.ft-overline')).toHaveText('✓ A tune by ear · 5 / 6, done. Next: Hands');
  for (const [title, screens] of [['Your own piano', 3], ['One note', 3], ['C D E', 3]] as const) {
    await expect(page.locator('.ft-frame h1')).toHaveText(title);
    await page.locator('.ft-go').click();
    for (let i = 0; i < screens; i++) await next(page).click();
  }
  // Whoever wants more has one more exercise for the hand.
  await expect(page.locator('.ft-frame h1')).toHaveText('✓That is today done');
  await page.locator('.ft-go').click();
  for (let i = 0; i < 4; i++) await next(page).click();
  // Then home goes straight on to the next level; the map says that this one is done.
  await expect(page.locator('.ft-frame h1')).toHaveText('The staff');
  await expect(page.locator('.ft-frame h1')).toBeFocused();
  // It opens on the level it was left on, and the first is still in sight, to play again.
  await page.reload();
  await expect(page.locator('.ft-frame h1')).toHaveText('The staff');
  await course(page);
  // Its last screen was gone past: five are whole, and that one says what is left of it.
  await expect(page.locator('.ft-climb [data-done]')).toHaveCount(5);
  await expect(page.locator('.ft-climb [data-part]')).toHaveCount(1);
  await page.getByRole('button', { name: /^A tune by ear/ }).click();
  await expect(page.locator('.ft-frame h1')).toHaveText('A tune by ear');
  await expect(page.locator('.ft-go')).toHaveText('Finish it · 5 of 6 played');
  await context.close();
});
