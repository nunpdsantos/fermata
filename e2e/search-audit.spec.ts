import { test, expect, type Browser, type Locator, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { seededBrowser, LAPTOP, PHONE, settle, type Lang, type View } from './helpers/wave1';
import { DRAWN_UP, goTo } from './helpers/places';

/**
 * Search and sharing, the audit of 18 November 2026 (stream B), as the
 * learner meets it on the dev server:
 *  A2  "key of A minor", then "key of G major": Explore shows G major (root
 *      AND scale), also from D dorian and with "key of G" alone;
 *  A3  Spanish "Do7" offers C7 first and D°7 second; "Sol7" opens G7;
 *      Portuguese "Ré7" opens D7; English "Do7" keeps D°7 first;
 *  A4  in a Quiz session and in a theory lesson's check, choosing "Dm7" opens
 *      Explore with D minor 7; going back brings the same question;
 *  A13 results are named in the learner's language (PT «escala de Ré maior»
 *      → "D maior", with Dó-Ré-Mi "D (Ré) maior");
 *  A14 the arrows keep the selected result inside the list's visible box
 *      (only the list scrolls) and point the input's aria-activedescendant at it;
 *  Q14 the dialog's magnifier is an SVG, not the 🔎 emoji;
 *  A6  a link with an inversion opens in it, E the lowest tone (what Explore's
 *      own link carries: share-links.spec.ts).
 *
 * Rows are read as listbox options, and also as the base commit's buttons, so
 * this spec ran against 6de6c0e first and showed each fault there.
 * SEARCH_SHOTS=<dir> writes screenshots of the list (EN / PT / ES, day and
 * night, phone and laptop).
 */

const SHOTS = process.env.SEARCH_SHOTS;

async function open(browser: Browser, v: View, lang: Lang, state: Record<string, unknown> = {}, opts: { permissions?: string[]; path?: string } = {}) {
  const { context, page } = await seededBrowser(browser, v, { language: lang, lastView: 'explore', themeMode: 'fermata', ...state }, {}, { lang, permissions: opts.permissions });
  await page.goto(opts.path ?? '/');
  await expect(page.locator('#root')).not.toBeEmpty();
  await page.waitForTimeout(600);
  return { context, page };
}

function dialogOf(page: Page): Locator {
  return page.getByRole('dialog').filter({ has: page.locator('input') });
}

/** The result rows: listbox options (since the fix) or the base commit's buttons. */
function rowsOf(dialog: Locator): Locator {
  return dialog.locator('[role="option"], .max-h-64 > button');
}

async function search(page: Page, q: string): Promise<Locator> {
  await page.keyboard.press('Control+k');
  const dialog = dialogOf(page);
  await expect(dialog).toBeVisible();
  await dialog.locator('input').fill(q);
  await expect(rowsOf(dialog).first()).toBeVisible();
  return dialog;
}

const rowTexts = async (dialog: Locator) => (await rowsOf(dialog).allTextContents()).map((s) => s.trim());

async function chooseRow(dialog: Locator, text: RegExp) {
  await rowsOf(dialog).filter({ hasText: text }).first().click();
  await expect(dialog).toHaveCount(0);
}

/** What Explore shows: its title. */
const title = (page: Page) => page.getByTestId('studio-title');
/** The notes chosen on its instrument, lowest first. */
const chosen = (page: Page) => page.locator('.ft-board [data-chosen]').evaluateAll((all) => all.map((x) => Number((x as HTMLElement).dataset.midi)).sort((a, b) => a - b));

/** A session of the Quiz for somebody with no lesson done: the topics are their own choice. */
async function startQuiz(page: Page) {
  const panel = page.locator('#drill-panel');
  await panel.getByRole('button', { name: 'Choose topics myself' }).click();
  await panel.getByRole('button', { name: 'Start' }).click();
}

test.describe('A2: a key search applies its root and its scale', () => {
  test('A minor, then "key of G major": G major; from D dorian "key of G": G major', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en');
    let dialog = await search(page, 'key of A minor');
    await chooseRow(dialog, /Key$/);
    await expect(title(page)).toHaveText(/^A natural minor/);
    dialog = await search(page, 'key of G major');
    await chooseRow(dialog, /Key$/);
    await expect(title(page)).toHaveText(/^G major/);
    await context.close();

    const dorian = await open(browser, LAPTOP, 'en', {}, { path: '/?key=D&scale=dorian' });
    await expect(title(dorian.page)).toHaveText(/^D Dorian/);
    dialog = await search(dorian.page, 'key of G');
    await chooseRow(dialog, /Key$/);
    await expect(title(dorian.page)).toHaveText(/^G major/);
    await dorian.context.close();
  });
});

test.describe('A3 + A13: solfège chords, named in the learner\'s language', () => {
  test('ES: "Do7" → C7 first, D°7 second; "Sol7" opens G7', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'es');
    let dialog = await search(page, 'Do7');
    const texts = await rowTexts(dialog);
    expect(texts.slice(0, 2)).toEqual(['C Séptima de dominanteAcorde', 'D Séptima disminuidaAcorde']);
    await chooseRow(dialog, /^C Séptima de dominante/);
    await expect(title(page)).toHaveText(/^C7/);
    dialog = await search(page, 'Sol7');
    expect((await rowTexts(dialog))[0]).toBe('G Séptima de dominanteAcorde');
    await chooseRow(dialog, /^G Séptima de dominante/);
    await expect(title(page)).toHaveText(/^G7/);
    await context.close();
  });

  test('PT: "Ré7" opens D7; «escala de Ré maior» is "D maior" ("D (Ré) maior" with Dó-Ré-Mi)', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'pt');
    let dialog = await search(page, 'Ré7');
    expect((await rowTexts(dialog))[0]).toBe('D Sétima da dominanteAcorde');
    await chooseRow(dialog, /^D Sétima da dominante/);
    await expect(title(page)).toHaveText(/^D7/);
    dialog = await search(page, 'escala de Ré maior');
    expect((await rowTexts(dialog))[0]).toBe('D maiorEscala');
    await chooseRow(dialog, /^D maior/);
    await expect(title(page)).toHaveText(/^D maior/);
    await context.close();

    const sol = await open(browser, LAPTOP, 'pt', { showSolfege: true });
    dialog = await search(sol.page, 'escala de Ré maior');
    expect((await rowTexts(dialog))[0]).toBe('D (Ré) maiorEscala');
    await chooseRow(dialog, /^D \(Ré\) maior/);
    await expect(title(sol.page)).toHaveText(/^D \(Ré\) maior/);
    await sol.context.close();
  });

  test('EN: "Do7" keeps D°7 first, then C7', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en');
    const dialog = await search(page, 'Do7');
    expect((await rowTexts(dialog)).slice(0, 2)).toEqual(['D Diminished 7thChord', 'C Dominant 7thChord']);
    await context.close();
  });
});

test.describe('A4: a chord chosen in the Quiz or in a theory lesson opens Explore, and the place is kept', () => {
  test('the Quiz, mid-session: "Dm7" → Explore with D minor 7; the Quiz brings back the same question', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en', { lastView: 'drill' });
    const panel = page.locator('#drill-panel');
    await startQuiz(page);
    const answers = panel.getByTestId('drill-answers');
    await expect(answers).toBeVisible({ timeout: 15_000 });
    // One answer, so the session is under way (work in progress).
    await answers.getByRole('button').first().click();
    const cont = panel.getByRole('button', { name: 'Continue' });
    if (await cont.isVisible().catch(() => false)) await cont.click();
    await page.waitForTimeout(800);
    const before = await panel.locator('.drill-question-prompt').textContent();
    const header = await panel.locator('.drill-question-header').textContent();

    const dialog = await search(page, 'Dm7');
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('#explore-panel')).toBeVisible({ timeout: 15_000 });
    await expect(title(page)).toHaveText(/^Dm7/);

    await goTo(page, 'drill');
    await expect(panel.locator('.drill-question-prompt')).toHaveText(before!);
    await expect(panel.locator('.drill-question-header')).toHaveText(header!);
    await context.close();
  });

  test('a theory lesson, in a check: "Dm7" → Explore with D minor 7; Back brings the same question', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en', { lastView: 'learn' });
    let dialog = await search(page, 'The Major Scale');
    await chooseRow(dialog, /^The Major Scale/);
    await expect(page.getByRole('heading', { level: 1, name: 'The Major Scale' })).toBeVisible({ timeout: 15_000 });
    const start = page.getByRole('button', { name: 'Start the check' });
    await start.scrollIntoViewIfNeeded();
    await start.click();
    await expect(page.getByTestId('focused-check')).toBeVisible();
    const position = await page.getByTestId('check-position').textContent();
    const prompt = await page.getByTestId('check-prompt').textContent();

    dialog = await search(page, 'Dm7');
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('#explore-panel')).toBeVisible({ timeout: 15_000 });
    await expect(title(page)).toHaveText(/^Dm7/);

    await page.locator('.ft-back').first().click();
    await expect(page.getByTestId('focused-check')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('check-position')).toHaveText(position!);
    await expect(page.getByTestId('check-prompt')).toHaveText(prompt!);
    await context.close();
  });
});

test.describe('A14 + Q14: the list as a screen reader and a keyboard meet it', () => {
  for (const v of [LAPTOP, PHONE]) {
    test(`${v.name}: every arrow press keeps the selected result in the list's view; only the list scrolls; aria-activedescendant follows`, async ({ browser }) => {
      const { context, page } = await open(browser, v, 'en');
      const dialog = await search(page, 'C');
      const rows = rowsOf(dialog);
      const count = await rows.count();
      expect(count).toBeGreaterThanOrEqual(8);
      const list = dialog.locator('[role="listbox"], .max-h-64').first();
      const listBox = (await list.boundingBox())!;
      const pageScroll = () => page.evaluate(() => [window.scrollY, document.scrollingElement?.scrollTop ?? 0, document.body.scrollTop]);
      const scrollBefore = await pageScroll();
      const input = dialog.locator('input');
      const selected = () => dialog.locator('[aria-selected="true"], .max-h-64 > button[style*="card-hover"]').first();
      const steps = [...Array(count - 1).fill('ArrowDown'), ...Array(count - 1).fill('ArrowUp')];
      let index = 0;
      for (const key of steps) {
        await page.keyboard.press(key);
        index += key === 'ArrowDown' ? 1 : -1;
        await page.waitForTimeout(30);
        const row = selected();
        await expect(row, `${key} → row ${index}`).toHaveText(await rows.nth(index).textContent() ?? '');
        const box = (await row.boundingBox())!;
        expect(box.y, `${key} → row ${index}: its top is in the list's view`).toBeGreaterThanOrEqual(listBox.y - 0.5);
        expect(box.y + box.height, `${key} → row ${index}: its bottom is in the list's view`).toBeLessThanOrEqual(listBox.y + listBox.height + 0.5);
        expect(await pageScroll(), 'the page did not scroll').toEqual(scrollBefore);
        // Soft, so a missing announcement does not hide a row out of sight.
        expect.soft(await input.getAttribute('aria-activedescendant'), `${key} → row ${index}: aria-activedescendant`).toBe((await row.getAttribute('id')) ?? 'an option id');
      }
      await expect(input).toBeFocused();
      await expect(input).toHaveAttribute('role', 'combobox');
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      await expect(input).toHaveAttribute('aria-controls', (await list.getAttribute('id')) ?? 'missing');
      // Q14: the app's monochrome magnifier, not an emoji.
      expect(await dialog.textContent()).not.toMatch(/\u{1F50E}|\u{1F50D}/u);
      await expect(dialog.locator('svg circle[r="7"]')).toHaveCount(1);
      await context.close();
    });
  }
});

test.describe('A6: a shared link carries the inversion', () => {
  test('a link with the first inversion opens in it, E the lowest tone; the address is clean', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en', {}, { path: '/?key=C&scale=major&chord=C&inst=piano&inv=1' });
    await expect(page.locator('.ft-variants')).toContainText('First inversion', { timeout: 15_000 });
    expect(await chosen(page)).toEqual([64, 67, 72]);
    expect(new URL(page.url()).search).toBe('');
    await context.close();
  });

  test('an old link (no inv) opens in root position; a malformed inv is ignored', async ({ browser }) => {
    for (const path of ['/?key=C&scale=major&chord=C&inst=piano', '/?key=C&scale=major&chord=C&inst=piano&inv=banana', '/?chord=C&inv=7']) {
      const { context, page } = await open(browser, LAPTOP, 'en', {}, { path });
      await expect(page.locator('.ft-variants')).toContainText('Root position', { timeout: 15_000 });
      expect(await chosen(page)).toEqual([60, 64, 67]);
      await context.close();
    }
  });
});

// ─── The fix pass after the review of b94d761 ────────────────────────────────
test.describe('review of b94d761', () => {
  test('item 5: after the arrows ran past the last row, the mouse pointing at a half-hidden row scrolls nothing', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en');
    const dialog = await search(page, 'C');
    const rows = rowsOf(dialog);
    const count = await rows.count();
    for (let i = 0; i < count + 3; i++) await page.keyboard.press('ArrowDown');
    const list = dialog.getByRole('listbox');
    const box = (await list.boundingBox())!;
    expect(await list.evaluate((el) => el.scrollTop), 'the arrows scrolled to the last row').toBeGreaterThan(0);
    // The learner drags the list's scroll bar back to the top (no row is
    // pointed at on the way)…
    await list.evaluate((el) => { el.scrollTop = 0; });
    // …then points straight at the row the list's bottom edge cuts in half.
    const cut = await rows.evaluateAll((els, bottom) => els.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.top < bottom && r.bottom > bottom;
    }), box.y + box.height);
    expect(cut, 'a row is cut by the list\'s bottom edge').toBeGreaterThan(0);
    const rowBox = (await rows.nth(cut).boundingBox())!;
    // Two steps: a pointer that only lies there chooses nothing.
    await page.mouse.move(rowBox.x + 44, box.y + box.height - 3);
    await page.mouse.move(rowBox.x + 40, box.y + box.height - 4);
    await expect(rows.nth(cut)).toHaveAttribute('aria-selected', 'true');
    await page.waitForTimeout(200);
    expect(await list.evaluate((el) => el.scrollTop), 'the mouse scrolled the list').toBe(0);
    await context.close();
  });

  test('item 7: "C/E" opens C major in 1st inversion, E the lowest tone', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en');
    const dialog = await search(page, 'C/E');
    await chooseRow(dialog, /^C Major\/E/);
    await expect(page.locator('.ft-variants')).toContainText('First inversion');
    expect(await chosen(page)).toEqual([64, 67, 72]);
    await context.close();
  });

  test('item 8: "tuner" opens the tuner, "metronome" the metronome, as the "⋯" menu does; in the Quiz no metronome', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en');
    let dialog = await search(page, 'tuner');
    await chooseRow(dialog, /^Tuner\s*Tool$/);
    await expect(page.getByRole('dialog', { name: /^Tuner/ })).toBeVisible({ timeout: 15_000 });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: /^Tuner/ })).toHaveCount(0);
    dialog = await search(page, 'metronome');
    await chooseRow(dialog, /^Metronome\s*Tool$/);
    await expect(page.getByTestId('metronome-play')).toBeFocused({ timeout: 15_000 });
    await context.close();

    const drill = await open(browser, LAPTOP, 'pt', { lastView: 'drill' });
    await drill.page.keyboard.press('Control+k');
    const d = dialogOf(drill.page);
    await d.locator('input').fill('metrónomo');
    await drill.page.waitForTimeout(300);
    await expect(d.locator('[data-search-type="Tool"]')).toHaveCount(0);
    await d.locator('input').fill('afinador');
    await expect(rowsOf(d).filter({ hasText: /^Afinador\s*Ferramenta$/ })).toHaveCount(1);
    await drill.context.close();
  });

  for (const from of ['drill', 'learn'] as const) {
    test(`item 9: a chord chosen from ${from} leaves focus on Explore's title, not on <body>`, async ({ browser }) => {
      const { context, page } = await open(browser, LAPTOP, 'en', { lastView: from });
      if (from === 'drill') {
        await startQuiz(page);
        await expect(page.getByTestId('drill-answers')).toBeVisible({ timeout: 15_000 });
        await page.getByTestId('drill-answers').getByRole('button').first().focus();
      }
      const dialog = await search(page, 'Dm7');
      await page.keyboard.press('Enter');
      await expect(dialog).toHaveCount(0);
      await expect(title(page)).toBeFocused({ timeout: 15_000 });
      await context.close();
    });
  }
});

// ─── Leftovers of 21 November 2026: Quick Search's keys ──────────────────────
// Q1: the dialog's code is fetched the first time search opens, and until it
// arrived nothing listened: an Escape or a second Ctrl+K there was lost and
// the dialog opened anyway. Here the code is HELD BACK on purpose (a route on
// its chunk, released by the test), so the keys always come before it.
// Q2: closing with Ctrl / Cmd+K gave focus back to nothing (Escape gave it
// back) and left the dialog remembering where focus had been.
// The fix pass after the cold review: whose default a Ctrl+K is, runs of keys
// inside one frame, and the browser's Back before the code arrives; the third
// pass: the history after a cancel while the code is on its way, and the
// dialog's count of frames to come.
// Focus goes back to where it was when the dialog was DRAWN (its effect reads
// it then), not when search was asked for: focus moved while the code is on
// its way is where a close returns.
//
// What these rows see of search's state after each key: on the dev server,
// the store itself (its module); on both servers, the piano of the theory
// lessons, which plays a
// letter of the computer keyboard (and takes its default) only while search
// is closed (components/instruments/Piano.tsx returns early while it is open).
// The unit tests (QuickSearch.test.tsx) hold the state after every key too.
test.describe('leftovers: Quick Search from the moment it is asked for', () => {
  const CHUNK = /\/QuickSearch(\.tsx|-[\w-]+\.js)(\?.*)?$/;
  /** Two buttons focus may be on: the instrument's "Hide", and "⋯". */
  const hide = (page: Page) => page.locator('[data-testid="instrument-dock"] [aria-controls="instrument-region"]');
  const menuButton = (page: Page) => page.locator('[data-testid="app-menu"] button').first();

  /** The store, where the dev server serves its module (the build has no such address: null). */
  async function storeOpen(page: Page): Promise<boolean | null> {
    return page.evaluate(async () => {
      const r = await fetch('/src/state/store.ts');
      if (!(r.headers.get('content-type') ?? '').includes('javascript')) return null;
      const { useAppStore } = await import('/src/state/store.ts' as string);
      return useAppStore.getState().quickSearchOpen as boolean;
    });
  }

  /** Two frames: what a key set in motion has been drawn. */
  const frames = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

  /** Every keydown the page gets, with whether its default was prevented, read once its dispatch is over. */
  async function recordKeys(page: Page) {
    await page.evaluate(() => {
      const seen: [string, boolean][] = [];
      (window as unknown as { __keys: typeof seen }).__keys = seen;
      window.addEventListener('keydown', (e) => {
        if (['Control', 'Meta', 'Shift', 'Alt'].includes(e.key)) return; // a modifier pressed on its own
        setTimeout(() => seen.push([`${e.ctrlKey ? 'Ctrl+' : ''}${e.metaKey ? 'Meta+' : ''}${e.key}`, e.defaultPrevented]));
      }, true);
    });
  }
  const keysSeen = (page: Page) => page.evaluate(() => (window as unknown as { __keys: [string, boolean][] }).__keys.slice());
  /** The default of the last key the page got, once it has been recorded. */
  async function lastPrevented(page: Page, count: number): Promise<boolean> {
    await expect.poll(async () => (await keysSeen(page)).length).toBe(count);
    return (await keysSeen(page))[count - 1][1];
  }

  /** Search closed, as the piano sees it: an "a" plays C and takes its default only while search is closed. */
  async function closedForThePiano(page: Page): Promise<boolean> {
    const n = (await keysSeen(page)).length;
    await page.keyboard.press('a');
    return lastPrevented(page, n + 1);
  }

  /** A page with the dialog's code held back until `release`. */
  async function held(browser: Browser) {
    const { context, page } = await seededBrowser(browser, LAPTOP, { language: 'en', themeMode: 'fermata', ...DRAWN_UP });
    let release!: () => void;
    const gate = new Promise<void>((r) => { release = r; });
    let asked!: (url: string) => void;
    const chunkUrl = new Promise<string>((r) => { asked = r; });
    await context.route(CHUNK, async (route) => {
      asked(route.request().url());
      await gate;
      await route.continue();
    });
    await page.goto('/');
    await expect(hide(page)).toBeVisible({ timeout: 15_000 });
    // The history model is its own chunk, fetched once the first screen is up: it has written its entry.
    await expect.poll(() => page.evaluate(() => (history.state as { fm?: number } | null)?.fm ?? 0), { timeout: 10_000 }).toBe(1);
    await page.waitForTimeout(400);
    await recordKeys(page);
    /** The code arrives: released, fetched and run (the page imports the same address, so this resolves once it has been evaluated), then drawn. */
    const arrive = async () => {
      release();
      await page.evaluate((u) => import(u).then(() => undefined), await chunkUrl);
      await frames(page);
      await page.waitForTimeout(300); // past the dialog's 50 ms focus timer
    };
    return { context, page, chunkUrl, arrive };
  }

  for (const [name, keys, opens] of [
    ['Escape', ['Escape'], false],
    ['a second Ctrl+K', ['Control+k'], false],
    ['a second Ctrl+K, then a third', ['Control+k', 'Control+k'], true],
  ] as const) {
    test(`Q1: the code held back, Ctrl+K then ${name}: the state after each key (the piano on both servers, the store too on the dev server); ${opens ? 'it opens with the code' : 'when the code arrives, no dialog appears and focus has not moved'}`, async ({ browser }) => {
      const { context, page, chunkUrl, arrive } = await held(browser);
      await menuButton(page).focus();
      const dev = (await storeOpen(page)) !== null;
      expect(await closedForThePiano(page), 'before any key: closed (the probe sees it)').toBe(true);

      await page.keyboard.press('Control+k');
      await chunkUrl; // asked for, and held
      await frames(page);
      // From here a letter is kept for the search that is coming (release 54): the piano has none of it.
      await page.keyboard.press('a');
      if (dev) expect(await storeOpen(page), 'after Ctrl+K: asked for (store)').toBe(true);
      await expect(dialogOf(page), 'its code held back: nothing drawn yet').toHaveCount(0);
      for (const [i, key] of keys.entries()) {
        await page.keyboard.press(key);
        await frames(page);
        // Looked at after EACH key: two toggles would cancel out.
        const open = i % 2 === 1;
        if (open) await page.keyboard.press('a');
        else expect(await closedForThePiano(page), `after ${key} (key ${i + 2})`).toBe(true);
        if (dev) expect(await storeOpen(page), `after ${key} (key ${i + 2}, store)`).toBe(open);
      }
      await expect(dialogOf(page)).toHaveCount(0);
      await expect(menuButton(page), 'nothing has moved focus').toBeFocused();

      await arrive();
      if (opens) {
        await expect(dialogOf(page)).toBeVisible();
        await expect(dialogOf(page).locator('input')).toBeFocused();
        await expect(dialogOf(page).locator('input'), 'what was typed since it was asked for, and nothing from before').toHaveValue('a');
        await page.keyboard.press('Escape');
        await expect(dialogOf(page)).toHaveCount(0);
        await expect(menuButton(page), 'Escape gives focus back').toBeFocused();
      } else {
        await expect(dialogOf(page), 'no dialog appeared').toHaveCount(0);
        expect(await closedForThePiano(page), 'still closed').toBe(true);
        await expect(menuButton(page), 'focus has not moved').toBeFocused();
        // The code is there now and its keys work: one Ctrl+K opens, one closes.
        await page.keyboard.press('Control+k');
        await expect(dialogOf(page).locator('input')).toBeFocused();
        await page.keyboard.press('Control+k');
        await expect(dialogOf(page)).toHaveCount(0);
        await expect(menuButton(page)).toBeFocused();
      }
      await context.close();
    });
  }

  test('Ctrl+K is the app\'s, not the browser\'s: its default is prevented for the page\'s first press (the host\'s listener) and for later ones (the dialog\'s), in either case; Escape\'s is not', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en');
    await recordKeys(page);
    await page.keyboard.press('Control+k');
    expect(await lastPrevented(page, 1), 'the first press of the page: the host\'s').toBe(true);
    await expect(dialogOf(page).locator('input')).toBeFocused();
    await page.keyboard.press('Control+k');
    expect(await lastPrevented(page, 2), 'a later press, closing: the dialog\'s').toBe(true);
    await expect(dialogOf(page)).toHaveCount(0);
    await page.keyboard.press('Control+Shift+K');
    expect(await lastPrevented(page, 3), 'a capital K, opening: the dialog\'s').toBe(true);
    await expect(dialogOf(page).locator('input')).toBeFocused();
    await page.keyboard.press('Escape');
    expect(await lastPrevented(page, 4), 'Escape is not taken from the page').toBe(false);
    await expect(dialogOf(page)).toHaveCount(0);
    expect((await keysSeen(page)).map(([k]) => k)).toEqual(['Ctrl+k', 'Ctrl+k', 'Ctrl+K', 'Escape']);
    await context.close();
  });

  // The outcome of each way of closing: focus ends where search opened, and the next open from elsewhere
  // goes back there. Which part of the dialog gave it back is not held here: the Escape leg needs the
  // dialog's own frame, but for Ctrl / Cmd+K, the backdrop and Back, the dialog's clean-up, which gives
  // focus back at once when no frame of its own is to come, would do the same if their own give-back went.
  test('Q2: every way of closing ends with focus where search opened, and the next open from elsewhere goes back there', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en', DRAWN_UP);
    const ways: [string, () => Promise<unknown>][] = [
      ['Escape', () => page.keyboard.press('Escape')],
      ['Ctrl+K', () => page.keyboard.press('Control+k')],
      ['Cmd+K', () => page.keyboard.press('Meta+k')],
      ['a click on the backdrop', () => page.mouse.click(40, 860)],
      ['the browser\'s Back', () => page.goBack()],
    ];
    for (const [how, close] of ways) {
      await hide(page).focus();
      await page.keyboard.press('Control+k');
      await expect(dialogOf(page).locator('input'), `${how}: open, the input focused`).toBeFocused();
      await close();
      await expect(dialogOf(page), `${how}: closed`).toHaveCount(0);
      await expect(hide(page), `${how}: focus is back on "Hide"`).toBeFocused();
      // Nothing remembered: opened from elsewhere and closed, focus goes back THERE. A dialog still
      // holding "Hide" (its frame giving focus back without forgetting it) sends focus to it.
      await menuButton(page).focus();
      await page.keyboard.press('Control+k');
      await expect(dialogOf(page).locator('input'), `${how}: opened from the menu button`).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(dialogOf(page)).toHaveCount(0);
      await expect(menuButton(page), `${how}: the next close goes back to where that open began`).toBeFocused();
    }
    await context.close();
  });

  // Runs of keys faster than a frame (review item 3: close, open, close in one frame ended on <body>).
  // Both variants draw each key's change before the next key: real presses (each its own task), and keys
  // sent inside one task with a microtask between them. So both hold the fault of an open that takes the
  // closing input as the place to go back to (`??=` made `=`), and a frame that moves focus while search is
  // open again. Keys sent back to back inside one task were a third variant until the second review: React
  // draws only their end state, so it could not hold the first of those faults, and it is gone.
  const RUNS: { keys: ('Control+k' | 'Escape')[]; opens: boolean }[] = [
    { keys: ['Control+k', 'Control+k', 'Control+k'], opens: false },
    { keys: ['Control+k', 'Control+k', 'Control+k', 'Control+k'], opens: true },
    { keys: ['Escape', 'Control+k', 'Escape'], opens: false },
    { keys: ['Escape', 'Control+k', 'Control+k', 'Control+k'], opens: true },
  ];
  for (const how of ['real key presses', 'inside one task, a microtask between keys'] as const) {
    test(`Q2: from open, runs of three and four keys (${how}) end with focus where search opened, or in the open dialog's input`, async ({ browser }) => {
      const { context, page } = await open(browser, LAPTOP, 'en', DRAWN_UP);
      for (const run of RUNS) {
        const label = `${how}: ${run.keys.join(' ')}`;
        await hide(page).focus();
        await page.keyboard.press('Control+k');
        await expect(dialogOf(page).locator('input'), `${label}: open, the input focused`).toBeFocused();
        if (how === 'real key presses') {
          for (const k of run.keys) await page.keyboard.press(k);
        } else {
          await page.evaluate(async (keys) => {
            for (const k of keys) {
              const init = k === 'Escape' ? { key: 'Escape' } : { key: 'k', ctrlKey: true };
              (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true }));
              // React schedules a key's change in a microtask: awaiting one lets it run, still inside this task.
              await Promise.resolve();
            }
          }, run.keys);
        }
        await frames(page);
        await page.waitForTimeout(400); // the frame, the 50 ms timer, the exit
        if (run.opens) {
          await expect(dialogOf(page).locator('input'), `${label}: ends open, the input`).toBeFocused();
          await page.keyboard.press('Escape');
          await expect(dialogOf(page)).toHaveCount(0);
        } else {
          await expect(dialogOf(page), `${label}: ends closed`).toHaveCount(0);
        }
        await expect(hide(page), `${label}: closed at last, focus where search opened`).toBeFocused();
      }
      await context.close();
    });
  }

  // A Back row clicks first. The history model writes an entry only after an input that counts as a user
  // activation (`activates` in state/appHistory.ts, which leaves out a key pressed with Ctrl or Meta: the
  // browser's own shortcuts). So on a fresh page where Cmd / Ctrl+K is the very first input there is no
  // entry for search, and Back leaves the app, with the code held back or loaded alike (seen on both
  // servers, 21 November 2026). That is the history model's, and was not changed in this round.
  test('the browser\'s Back while the code is held back cancels search: the screen stays, no dialog when the code arrives, focus not moved, Forward brings nothing back; one entry for the open, none added since', async ({ browser }) => {
    const { context, page, chunkUrl, arrive } = await held(browser);
    const explore = page.locator('#tab-explore');
    const at = () => page.evaluate(() => ({ i: (history.state as { i: number }).i, l: (history.state as { l: number }).l, length: history.length }));
    await explore.click();
    await expect(page.locator('#explore-panel')).toBeVisible();
    await expect(explore).toBeFocused();
    const before = await at();
    await page.keyboard.press('Control+k');
    await chunkUrl;
    await frames(page);
    expect(await at(), 'asked for: one entry, covering one layer').toEqual({ i: before.i + 1, l: 1, length: before.length + 1 });
    await page.goBack();
    await frames(page);
    await expect(page.locator('#explore-panel'), 'Back cancelled search: still Explore').toBeVisible();
    expect(await at(), 'on the entry it was asked from (the one for search still ahead)').toEqual({ ...before, length: before.length + 1 });
    await arrive();
    await expect(dialogOf(page), 'no dialog when the code arrives').toHaveCount(0);
    await expect(explore, 'focus has not moved').toBeFocused();
    await page.goForward();
    await frames(page);
    await page.waitForTimeout(200);
    await expect(dialogOf(page), 'Forward brings nothing back').toHaveCount(0);
    await expect(page.locator('#explore-panel')).toBeVisible();
    expect((await at()).length, 'no entry added by any of it').toBe(before.length + 1);
    // One Back, over the entry that shows nothing of its own: the screen before Explore.
    await page.goBack();
    await expect(page.locator('#learn-panel'), 'the screen before').toBeVisible();
    await expect(dialogOf(page)).toHaveCount(0);
    await context.close();
  });

  // Cancelled while its code is on its way, search leaves no layer in the history model: the next Back,
  // asking again and Back again do what they do when the code was loaded and search closed the same way
  // (the reference, run first in the same row: one Back from Explore lands on the theory lessons). The code then
  // arrives, closed, and changes nothing. (Second review, finding 1: a layer left open swallowed Backs.)
  for (const cancel of ['Escape', 'a second Ctrl+K', 'Back'] as const) {
    test(`cancelled by ${cancel} while the code is held back: the history afterwards is the loaded dialog's`, async ({ browser }) => {
      const search = (page: Page) => page.getByRole('button', { name: 'Quick search, Command+K' });
      const where = (page: Page) => page.evaluate(() => {
        const st = history.state as { i: number; l: number } | null;
        const view = ['explore', 'learn', 'drill'].find((v) => document.getElementById(`${v}-panel`)?.offsetParent);
        return st ? `i=${st.i} l=${st.l} entries=${history.length} ${view}` : `left the app (${location.href})`;
      });
      const settle = async (page: Page, ms = 500) => { await frames(page); await page.waitForTimeout(ms); };
      const runIt = async (code: 'held' | 'loaded') => {
        const { context, page, chunkUrl, arrive } = await held(browser);
        const log: string[] = [];
        if (code === 'loaded') {
          // The reference: the code fetched and drawn first by a key nobody pressed (it leaves no entry;
          // a real Ctrl+K does since release 53, and the counts below would be one apart), closed.
          await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })));
          await arrive();
          await expect(dialogOf(page).locator('input')).toBeFocused();
          await page.keyboard.press('Escape');
          await expect(dialogOf(page)).toHaveCount(0);
        }
        await page.waitForTimeout(1500); // the theory lessons note their place on their entry
        await goTo(page, 'explore');
        await expect(page.locator('#explore-panel h1').first()).toBeVisible({ timeout: 15_000 });
        await settle(page);
        log.push(`in Explore: ${await where(page)}`);
        await page.keyboard.press('Control+k');
        if (code === 'held') await chunkUrl;
        else await expect(dialogOf(page).locator('input')).toBeFocused();
        await settle(page);
        log.push(`asked: ${await where(page)}`);
        if (cancel === 'Back') await page.goBack();
        else await page.keyboard.press(cancel === 'Escape' ? 'Escape' : 'Control+k');
        await settle(page);
        log.push(`cancelled: ${await where(page)}`);
        await page.goBack();
        await settle(page, 800);
        log.push(`next Back: ${await where(page)}`);
        await search(page).click(); // asked again, by a tap
        if (code === 'loaded') await expect(dialogOf(page).locator('input')).toBeFocused();
        await settle(page);
        log.push(`asked again: ${await where(page)}`);
        await page.goBack();
        await settle(page, 800);
        log.push(`closed by Back: ${await where(page)}`);
        if (code === 'held') {
          await expect(dialogOf(page), 'the code still held back').toHaveCount(0);
          const before = await where(page);
          await arrive();
          await expect(dialogOf(page), 'it arrives, closed: no dialog').toHaveCount(0);
          expect(await where(page), 'and nothing written').toBe(before);
        }
        await context.close();
        return log;
      };
      const reference = await runIt('loaded');
      expect(reference[3], 'the reference: one Back from Explore lands on the theory lessons').toMatch(/ learn$/);
      expect(reference[4], 'the reference: asked again, an entry of its own covering a layer').toMatch(/ l=1 /);
      expect(await runIt('held')).toEqual(reference);
    });
  }

  // The dialog's count of frames to come, after a close and an open inside one frame (second review,
  // finding 2): a close the dialog did not make gives focus back at once to where that open began and
  // forgets it, and the next open from elsewhere goes back THERE. The store is closed from outside through
  // its module, which only the dev server serves: on the build this row is skipped (the unit tests in
  // QuickSearch.focus.test.tsx hold the same after every run of 2 to 5 keys).
  test('a close and an open inside one frame, then search closed from outside: focus back at once where that open began; the next open, from "Hide", closed by Escape, goes back to it', async ({ browser }) => {
    const { context, page } = await open(browser, LAPTOP, 'en', DRAWN_UP);
    test.skip((await storeOpen(page)) === null, 'the store is reached through its module, which only the dev server serves');
    await menuButton(page).focus();
    await page.keyboard.press('Control+k');
    await expect(dialogOf(page).locator('input')).toBeFocused();
    await page.evaluate(async () => {
      for (let n = 0; n < 2; n++) {
        (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
        await Promise.resolve(); // drawn before the next, inside one task: no frame between
      }
    });
    await frames(page);
    await page.waitForTimeout(300);
    expect(await storeOpen(page), 'closed and opened again').toBe(true);
    await expect(dialogOf(page).locator('input')).toBeFocused();
    await page.evaluate(async () => {
      const { useAppStore } = await import('/src/state/store.ts' as string);
      useAppStore.getState().setQuickSearchOpen(false);
    });
    await expect(menuButton(page), 'closed from outside: back at once where that open began').toBeFocused({ timeout: 150 });
    await page.waitForTimeout(400);
    await expect(menuButton(page), 'and it stays there').toBeFocused();
    await hide(page).focus();
    await page.keyboard.press('Control+k');
    await expect(dialogOf(page).locator('input')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialogOf(page)).toHaveCount(0);
    await expect(hide(page), 'the next open went back to where IT began').toBeFocused();
    await context.close();
  });
});

// ─── Screenshots: the list in EN / PT / ES, day and night ────────────────────
test.describe('screenshots', () => {
  test.skip(!SHOTS, 'SEARCH_SHOTS=<dir> writes the screenshots');
  const QUERIES: Record<Lang, string> = { en: 'Do7', pt: 'Ré', es: 'Do7' };
  for (const v of [PHONE, LAPTOP]) {
    for (const lang of ['en', 'pt', 'es'] as const) {
      for (const theme of ['fermata', 'fermata-night'] as const) {
        test(`${v.name} ${lang} ${theme}`, async ({ browser }) => {
          const { context, page } = await open(browser, v, lang, { themeMode: theme });
          await search(page, QUERIES[lang]);
          await page.keyboard.press('ArrowDown');
          await settle(page);
          fs.mkdirSync(SHOTS!, { recursive: true });
          await page.screenshot({ path: `${SHOTS}/search-${v.name}-${lang}-${theme === 'fermata' ? 'day' : 'night'}.png` });
          await context.close();
        });
      }
    }
  }
});
