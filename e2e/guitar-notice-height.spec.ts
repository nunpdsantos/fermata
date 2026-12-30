import { test, expect, type Browser, type Page } from '@playwright/test';

/**
 * The notice of the theory lessons' guitar (music audit 2, the review of
 * builder K, item 8), and the line of its chord shapes.
 *
 * In an alternate tuning the board says so in a notice: chord shapes are for
 * standard tuning only, or a note of the position is out of reach. At
 * 1440×900 that notice took a line of its own and made the dock 26 px taller.
 * Below 1280 px it takes a line of its own. From 1280 px it shares the
 * controls' line where it fits beside them, and where it does not it takes
 * its own line(s): the layout decides, by widths.
 *
 * The main rows are asserted twice: with this machine's text and with text
 * 8 % wider (letter-spacing 0.04em, roughly how GitHub's Linux draws it;
 * e2e/neck-orientation.spec.ts does the same). On every row that measures the
 * notice (`checkRow`):
 *  - the notice's own line boxes lie inside the dock (all four sides) and the
 *    window, and no ancestor that clips cuts any of them;
 *  - the position's chip, where there is one, is whole inside its row, the
 *    row at least as wide as it;
 *  - on the controls' line, the notice adds no height (± 0.5 px);
 *  - on its own line(s), it adds exactly its own box and the row's gap
 *    (6 px, `gap-y-1.5`), ± 0.5 px, and two lines at most;
 *  - no ResizeObserver loop message, in the console or as a window error.
 * Hard claims, two-sided, with both texts: below 1280 px every notice takes
 * its own line, in EN / PT / ES; from 1280 px a chord's notice shares the
 * controls' line and adds no height. By design, not a fixed number: from
 * 1280 px the scale position's notice may take one line or two, asserted as
 * its box + the gap.
 *
 * The chord shapes' line (ChordShapeSelector, `.chord-shapes-line`), with the
 * eight grips of C/E: where the chips scroll, every chip selected in turn, by
 * click, by the arrow keys and without focus, is clear of every fade that
 * shows, is not scrolled further than needed and leaves the dock as high as it
 * was; the selected chip is placed again when the window narrows or widens the
 * row; the line is never narrower than its label, the WIDEST chip of the row
 * and both fades, re-measured when the text grows after the first layout.
 */

// From 1024 px; 1279 / 1280 on either side of where the notice may share the line.
const SIZES = [{ w: 1024, h: 768 }, { w: 1100, h: 768 }, { w: 1180, h: 800 }, { w: 1279, h: 800 }, { w: 1280, h: 720 }, { w: 1366, h: 768 }, { w: 1440, h: 900 }, { w: 1536, h: 864 }];
const LANGS = ['en', 'pt', 'es'] as const;
const TEXTS = [{ wide: false, label: '' }, { wide: true, label: ' (text 8 % wider)' }] as const;
// `chips(w)`: how many selected chips the controls row shows: none for the
// Open G chord (shapes are standard tuning only); the scale position's chips
// below 1200 px, where from 1200 px the laptop dock carries the position as a
// select in its bar instead.
const CASES = [
  { name: 'Open G, a chord', state: { guitarTuningId: 'open-g' }, shows: 'C', chord: true, chips: () => 0 },
  { name: 'Open G, a note out of reach (G major, position III)', state: { guitarTuningId: 'open-g', selectedKey: { natural: 'G', accidental: '' }, guitarScalePosition: 3 }, shows: null, chord: false, chips: (w: number) => (w >= 1200 ? 0 : 1) },
] as const;
/** The controls row's gap between its lines (`gap-y-1.5`): what a notice on its own line adds besides its own box. */
const ROW_GAP = 6;
const WIDE_TEXT = '*, *::before, *::after { letter-spacing: 0.04em !important; }';
const SELECTED_CHIP = '.chip-row-scroll [aria-checked="true"]';

// No ResizeObserver loop, two ways. (1) No message: the console's, and the
// window's error events (Chromium reports "ResizeObserver loop completed with
// undelivered notifications" as an error event). Until release 23 reduced
// motion transitioned every property (index.css, 0.01 ms); a size that is
// transitioned and written in an
// observer's callback changes a frame later and is never reported: hence
// (2) a quiet window: every observer of the page counted for 500 ms while
// nothing changes. A loop calls back every frame (the planted one below:
// dozens in that time); one or two callbacks are a last size landing late,
// not a loop (on GitHub's dev shard one came in
// a row with no chips at all, run 44688260743, first attempt), so two at
// most are let pass. Two known-positive rows below plant one loop of each kind.
const consoleSeen = new WeakMap<Page, string[]>();
const RO_MESSAGE = /ResizeObserver/;
function listen(page: Page) {
  const seen: string[] = [];
  consoleSeen.set(page, seen);
  page.on('console', (m) => { if (RO_MESSAGE.test(m.text())) seen.push(m.text()); });
  page.on('pageerror', (e) => { if (RO_MESSAGE.test(String(e))) seen.push(String(e)); });
}
const ERROR_LOG = () => {
  const w = window as unknown as { __roErrors: string[]; __roCalls: number };
  w.__roErrors = [];
  w.__roCalls = 0;
  window.addEventListener('error', (e) => { if (/ResizeObserver/.test(String(e.message))) w.__roErrors.push(String(e.message)); });
  const Native = window.ResizeObserver;
  window.ResizeObserver = class extends Native {
    constructor(callback: ResizeObserverCallback) {
      super((entries, observer) => { w.__roCalls++; callback(entries, observer); });
    }
  };
};
type LoopWindow = { __roErrors: string[]; __roCalls: number };
async function expectNoLoop(page: Page, where: string) {
  const errors = await page.evaluate(() => (window as unknown as LoopWindow).__roErrors.slice());
  expect([...errors, ...(consoleSeen.get(page) ?? [])], `${where}: no ResizeObserver loop message`).toEqual([]);
  const calls = await page.evaluate(() => new Promise<number[]>((done) => {
    const w = window as unknown as LoopWindow;
    const from = w.__roCalls;
    setTimeout(() => done([from, w.__roCalls]), 500);
  }));
  expect(calls[1] - calls[0], `${where}: no ResizeObserver callback in 500 ms with nothing changing (${calls[0]} → ${calls[1]}; two at most are a late size landing, a loop is one every frame)`).toBeLessThanOrEqual(2);
}

type Motion = 'reduce' | 'no-preference';
/** A lesson that puts the chord on the neck: C from a list of chords, C/E from its "Try this". */
const LESSON = { C: 'l1u35m1', 'C/E': 'l2u7m4' } as const;
const SHOW_ON_GUITAR = /^(Show on the guitar|Mostrar na guitarra|Mostrar en la guitarra)$/;
async function open(browser: Browser, size: { w: number; h: number }, lang: string, state: Record<string, unknown>, shows: keyof typeof LESSON | null, wide: boolean | string, motion: Motion = 'reduce') {
  const context = await browser.newContext({ viewport: { width: size.w, height: size.h }, reducedMotion: motion, serviceWorkers: 'block' });
  await context.addInitScript((blob) => {
    if (sessionStorage.getItem('__seeded')) return;
    localStorage.setItem('music-theory-app', blob);
    sessionStorage.setItem('__seeded', '1');
  }, JSON.stringify({ state: { language: lang, lastView: 'learn', dockDetents: { explore: 'half', learn: 'full' }, dockChosen: { explore: false, learn: true }, instrument: 'guitar', selectedKey: { natural: 'C', accidental: '' }, selectedScale: 'major', ...state }, version: 6 }));
  await context.addInitScript(ERROR_LOG);
  const page = await context.newPage();
  listen(page);
  await page.goto(shows ? `/?lesson=${LESSON[shows]}` : '/');
  await expect(page.locator('[role="grid"]').first()).toBeAttached({ timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  if (shows === 'C') await page.getByTestId('try-this-chords').first().getByRole('button').filter({ hasText: /^C$/ }).click();
  if (shows === 'C/E') await page.getByTestId('inline-try-this').nth(1).getByRole('button', { name: SHOW_ON_GUITAR }).click();
  if (shows) await expect(page.getByTestId('instrument-dock').locator(state.guitarTuningId ? '.fretboard-controls [role="status"]' : '.chord-shapes-line')).toBeVisible();
  if (wide) await page.addStyleTag({ content: typeof wide === 'string' ? wide : WIDE_TEXT });
  return { context, page };
}

/** Two frames and a pause: under reduced motion a restyled element can show its old size for one frame. */
const settled = (page: Page) => page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 250)))));
const dockHeight = (page: Page) => page.getByTestId('instrument-dock').evaluate((el) => el.getBoundingClientRect().height);
const gripChips = (page: Page) => page.getByTestId('instrument-dock').locator('.chord-shapes-line [role="radio"]');

/** The notice's text, line box by line box: each inside the dock and the window, and inside every ancestor that clips. */
const noticeCut = (page: Page) => page.evaluate(() => {
  const dock = document.querySelector('[data-testid="instrument-dock"]')!;
  const notice = dock.querySelector('[role="status"]')!;
  const range = document.createRange();
  range.selectNodeContents(notice);
  const lines = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
  const problems: string[] = [];
  const within = (r: DOMRect, b: { left: number; right: number; top: number; bottom: number }, what: string) => {
    if (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < b.top - 0.5 || r.bottom > b.bottom + 0.5) problems.push(`a line ${r.left.toFixed(1)}–${r.right.toFixed(1)} × ${r.top.toFixed(1)}–${r.bottom.toFixed(1)} outside ${what}`);
  };
  const clips: { el: Element; what: string }[] = [];
  for (let el = notice.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') clips.push({ el, what: `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} (overflow ${cs.overflowX}/${cs.overflowY})` });
  }
  for (const r of lines) {
    within(r, dock.getBoundingClientRect(), 'the dock');
    within(r, { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, 'the window');
    for (const c of clips) within(r, c.el.getBoundingClientRect(), c.what);
  }
  return { lines: lines.length, problems };
});

/** The always-true checks; returns where the notice sits and its box. */
async function checkRow(page: Page, where: string, chips: number) {
  const dock = page.getByTestId('instrument-dock');
  const notice = dock.getByRole('status');
  await expect(notice, where).toHaveCount(1);
  await expect(notice, where).toBeVisible();
  await settled(page);
  const box = (await notice.boundingBox())!;
  const dockBox = (await dock.boundingBox())!;
  // Inside the dock, on all four sides.
  expect(box.x, `${where}: notice inside the dock (left)`).toBeGreaterThanOrEqual(dockBox.x - 0.5);
  expect(box.x + box.width, `${where}: notice inside the dock (right)`).toBeLessThanOrEqual(dockBox.x + dockBox.width + 0.5);
  expect(box.y, `${where}: notice inside the dock (top)`).toBeGreaterThanOrEqual(dockBox.y - 0.5);
  expect(box.y + box.height, `${where}: notice inside the dock (bottom)`).toBeLessThanOrEqual(dockBox.y + dockBox.height + 0.5);
  // Nothing of its text cut: every line box inside the dock, the window and each ancestor that clips.
  const cut = await noticeCut(page);
  expect(cut.lines, `${where}: the notice's text has line boxes`).toBeGreaterThan(0);
  expect(cut.problems, `${where}: notice whole`).toEqual([]);
  // The selected chip (the Open G chord has no shapes): whole inside its row, the row at least as wide.
  const chip = dock.locator(SELECTED_CHIP);
  await expect(chip, `${where}: selected chips`).toHaveCount(chips);
  let chipText = '';
  if (chips > 0) {
    const at = (await chip.boundingBox())!;
    const row = (await dock.locator('.chip-row-scroll').first().boundingBox())!;
    chipText = `, chip row ${row.width.toFixed(1)} px for a ${at.width.toFixed(1)} px chip`;
    expect(row.width, `${where}: chip row ${row.width.toFixed(1)} px, its selected chip ${at.width.toFixed(1)} px`).toBeGreaterThanOrEqual(at.width - 0.5);
    expect(at.x, `${where}: selected chip cut on the left (chip x ${at.x.toFixed(1)}, row x ${row.x.toFixed(1)})`).toBeGreaterThanOrEqual(row.x - 0.5);
    expect(at.x + at.width, `${where}: selected chip cut on the right`).toBeLessThanOrEqual(row.x + row.width + 0.5);
  }
  // On the controls' line or not: the notice starts above the bottom of the row's first control.
  const first = await page.evaluate(() => {
    const controls = document.querySelector('[data-testid="instrument-dock"] .fretboard-controls')!;
    const item = Array.from(controls.children).find((c) => c.getAttribute('role') !== 'status')!;
    const r = item.getBoundingClientRect();
    return { bottom: r.bottom };
  });
  const controls = (await dock.locator('.fretboard-controls').boundingBox())!;
  const lineHeight = await notice.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
  return { box, controls, sameLine: box.y < first.bottom - 1, lines: Math.round(box.height / lineHeight), lineHeight, chips: chipText };
}

for (const c of CASES) {
  for (const size of SIZES) {
    for (const lang of LANGS) {
      for (const text of TEXTS) {
        const mustShare = c.chord && size.w >= 1280;
        const mustOwn = size.w < 1280;
        const claim = mustShare ? 'shares the controls\' line and adds no height'
          : mustOwn ? 'takes its own line, adding its box and the gap'
            : 'on the controls\' line adds nothing; on its own line(s) adds its box and the gap';
        test(`${c.name}, ${size.w}×${size.h} ${lang}${text.label}: ${claim}`, async ({ browser }) => {
          const where = `${c.name} ${size.w}×${size.h} ${lang}${text.label}`;
          const { context, page } = await open(browser, size, lang, c.state, c.shows, text.wide);
          try {
            const at = await checkRow(page, where, c.chips(size.w));
            const withIt = await dockHeight(page);
            // By its place, not its role: hidden, it leaves the accessibility tree.
            const notice = page.getByTestId('instrument-dock').locator('.fretboard-controls > [role="status"]');
            await notice.evaluate((el) => { (el as HTMLElement).style.display = 'none'; });
            await settled(page);
            const without = await dockHeight(page);
            await notice.evaluate((el) => { (el as HTMLElement).style.display = ''; });
            await settled(page);
            console.log(`notice height: ${where}: with ${withIt.toFixed(1)} px, without ${without.toFixed(1)} px, ${at.sameLine ? 'on the controls\' line' : `its own line(s): ${at.lines}, box ${at.box.height.toFixed(1)} px`}${at.chips}`);
            if (mustShare) expect(at.sameLine, `${where}: must share the controls' line`).toBe(true);
            if (mustOwn) expect(at.sameLine, `${where}: below 1280 px, must take its own line`).toBe(false);
            if (at.sameLine) {
              expect(Math.abs(withIt - without), `${where}: on the controls' line, with ${withIt}, without ${without}`).toBeLessThanOrEqual(0.5);
            } else {
              expect(Math.abs(withIt - without - (at.box.height + ROW_GAP)), `${where}: own line: with ${withIt}, without ${without}, box ${at.box.height}, gap ${ROW_GAP}`).toBeLessThanOrEqual(0.5);
              expect(at.lines, `${where}: at most two lines`).toBeLessThanOrEqual(2);
            }
            await expectNoLoop(page, where);
          } finally {
            await context.close();
          }
        });
      }
    }
  }
}

// ─── The edge fades (cold review F1 / F4) ────────────────────────────────────
// C/E, eight chips: on a phone they scroll; at 1024×768 they have the row of
// the docked instrument. Each chip selected in turn is whole and clear of every
// fade that SHOWS (an end with nothing beyond it shows none: flush is right
// there). Not further than needed: selected WITHOUT focus (as from the full
// neck, which shares the grip), only the board's own scroll moves
// the row, and it stops with the chip at the fade's edge or at the row's end;
// by click or by the arrow keys the chip takes focus first (ui/roving.ts), and
// Chromium scrolls a focused chip that is partly out of view to the row's
// centre, so there it is either just clear or centred. And the grip selected
// does not move the dock's height.
type FadeState = { height: number; n: number; idx: number; fade: number; clearL: number; clearR: number; moreL: boolean; moreR: boolean; scroll: number; maxScroll: number; inside: boolean; edge: number; widths: number[] };
const fadeState = (page: Page) => page.evaluate((): FadeState => {
  const dock = document.querySelector('[data-testid="instrument-dock"]')!;
  const line = dock.querySelector('.chord-shapes-line')!;
  const edge = line.querySelector('.edge-fade')!;
  const row = edge.querySelector('.chip-group')!;
  const chips = Array.from(row.querySelectorAll('[role="radio"]'));
  const sel = row.querySelector('[aria-checked="true"]')!;
  const fade = parseFloat(getComputedStyle(edge, '::before').width);
  const f = edge.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  const c = sel.getBoundingClientRect();
  return {
    height: dock.getBoundingClientRect().height,
    n: chips.length, idx: chips.indexOf(sel), fade,
    clearL: c.left - (f.left + fade), clearR: (f.right - fade) - c.right,
    moreL: edge.hasAttribute('data-more-left'), moreR: edge.hasAttribute('data-more-right'),
    scroll: row.scrollLeft, maxScroll: row.scrollWidth - row.clientWidth,
    // Whole: inside the box that clips it, the scroller (2 px outside the
    // fades' box on each side, room for a focus ring). At the row's far end
    // the last chip can lie up to 1 px past the fades' box: the scroll range
    // is whole pixels, so a fraction of the content cannot be scrolled to; it
    // is drawn whole, in the scroller's padding, where no fade shows.
    inside: c.left >= r.left - 0.5 && c.right <= r.right + 0.5, edge: f.width,
    widths: chips.map((x) => x.getBoundingClientRect().width),
  };
});
const fadeText = (s: FadeState) => `chip ${s.idx + 1} of ${s.n} (scroll ${s.scroll.toFixed(1)} of ${s.maxScroll.toFixed(1)}, clear ${s.clearL.toFixed(1)} / ${s.clearR.toFixed(1)} px, fades ${s.moreL ? 'L' : '-'}${s.moreR ? 'R' : '-'}, row ${s.edge.toFixed(1)} px)`;
/** The selected chip whole inside the row and clear of every fade that shows. */
function checkPlaced(s: FadeState, where: string) {
  const at = `${where}, ${fadeText(s)}`;
  expect(s.fade, `${at}: the fades are 18 px`).toBe(18);
  expect(s.inside, `${at}: whole inside the row`).toBe(true);
  if (s.moreL) expect(s.clearL, `${at}: clear of the left fade`).toBeGreaterThanOrEqual(-0.5);
  if (s.moreR) expect(s.clearR, `${at}: clear of the right fade`).toBeGreaterThanOrEqual(-0.5);
}
function checkFades(before: FadeState, after: FadeState, where: string, focused: boolean) {
  checkPlaced(after, where);
  const at = `${where}, ${fadeText(after)}`;
  // Not further than needed (or, for a focused chip, centred by the browser).
  // Chromium centres the chip as it takes focus, before the selection is
  // drawn: then the chip selected turns bolder and the one left lighter
  // (`.chip[aria-checked="true"]`, weight 600 against 500), which moves the
  // chip off centre by up to the sum of those width changes on each side.
  const reweighted = after.widths.reduce((sum, w, i) => sum + Math.abs(w - (before.widths[i] ?? w)), 0);
  const centred = Math.abs(after.clearL - after.clearR) <= 1.5 + 2 * reweighted;
  if (after.scroll > before.scroll + 0.5 && after.scroll < after.maxScroll - 0.5) expect(after.clearR <= 1 || (focused && centred), `${at}: moved right no further than the fade${focused ? ', or centred by the focus' : ''}`).toBe(true);
  // A row left at its end can end sooner, as the bolder chip is now a shorter one: the browser moves it, not the board.
  const atItsEnd = after.scroll >= after.maxScroll - 0.5;
  if (after.scroll < before.scroll - 0.5 && after.scroll > 0.5 && !atItsEnd) expect(after.clearL <= 1 || (focused && centred), `${at}: moved left no further than the fade${focused ? ', or centred by the focus' : ''}`).toBe(true);
}

// On a phone the instrument is a sheet: "Show on the guitar" draws it up.
const PHONE = { w: 390, h: 844 };
const FADE_SIZES = [{ ...PHONE, scrolls: true }, { w: 1024, h: 768, scrolls: false }] as const;
for (const size of FADE_SIZES) {
  for (const lang of ['en', 'es'] as const) {
    for (const text of TEXTS) {
      for (const how of ['click', 'arrow keys', 'selection without focus'] as const) {
        test(`fades: C/E, ${size.w}×${size.h} ${lang}${text.label}, every chip by ${how}: clear of every fade that shows, no further than needed, the dock unmoved`, async ({ browser }) => {
          const where = `fades ${size.w}×${size.h} ${lang}${text.label} by ${how}`;
          const { context, page } = await open(browser, size, lang, {}, 'C/E', text.wide);
          try {
            await settled(page);
            const chips = gripChips(page);
            const n = await chips.count();
            expect(n, `${where}: eight grips`).toBeGreaterThanOrEqual(6);
            let state = await fadeState(page);
            const start = state;
            // On a phone the chips must scroll, or there is nothing to test.
            if (size.scrolls) expect(start.maxScroll, `${where}: the row scrolls`).toBeGreaterThan(50);
            console.log(`fade row: ${where}: row ${start.edge.toFixed(1)} px, scrolls ${start.maxScroll.toFixed(1)} px, dock ${start.height.toFixed(1)} px`);
            const step = async (act: () => Promise<void>, want: number) => {
              const before = state;
              await act();
              await settled(page);
              state = await fadeState(page);
              expect(state.idx, `${where}: selected`).toBe(want);
              checkFades(before, state, where, how !== 'selection without focus');
              expect(Math.abs(state.height - start.height), `${where}, chip ${want + 1}: the dock ${state.height.toFixed(1)} px, at first ${start.height.toFixed(1)} px`).toBeLessThanOrEqual(0.5);
            };
            if (how === 'click') {
              for (let i = 0; i < n; i++) await step(() => chips.nth(i).click(), i);
              for (let i = n - 2; i >= 0; i--) await step(() => chips.nth(i).click(), i);
            } else if (how === 'selection without focus') {
              // A click event with no pointer and no focus: the chip is chosen, nothing takes focus.
              for (let i = 0; i < n; i++) await step(() => chips.nth(i).dispatchEvent('click'), i);
              for (let i = n - 2; i >= 0; i--) await step(() => chips.nth(i).dispatchEvent('click'), i);
              expect(await page.evaluate(() => document.activeElement?.getAttribute('role')), `${where}: no chip took focus`).not.toBe('radio');
            } else {
              await chips.nth(start.idx).focus();
              for (let i = start.idx + 1; i < n; i++) await step(() => page.keyboard.press('ArrowRight'), i);
              for (let i = n - 2; i >= 0; i--) await step(() => page.keyboard.press('ArrowLeft'), i);
            }
            await expectNoLoop(page, where);
          } finally {
            await context.close();
          }
        });
      }
    }
  }
}

// ─── Placed again when the row's box changes (B) ─────────────────────────────
// The last chip selected (the row scrolled to its end), then the window made
// NARROWER: nothing about the chips or their label changes, so only re-placing
// on the row's own box brings the chip back. The precondition asserts the row
// now scrolls further than where it was left (without re-placing, the last chip
// is cut by that much). Then the reverse, WIDER.
const MOTIONS = [{ motion: 'reduce' as Motion, label: '' }, { motion: 'no-preference' as Motion, label: ', motion not reduced' }];
for (const lang of ['en', 'es'] as const) {
  for (const text of TEXTS) {
    for (const { motion, label: motionLabel } of MOTIONS) {
      test(`placed again (B): C/E, ${lang}${text.label}${motionLabel}, the window from 430 to 360 px and back: the last chip in view and clear each time`, async ({ browser }) => {
        const where = `placed again, the window 430 ↔ 360 px, ${lang}${text.label}${motionLabel}`;
        const { context, page } = await open(browser, { w: 430, h: 844 }, lang, {}, 'C/E', text.wide, motion);
        try {
          await settled(page);
          const chips = gripChips(page);
          await chips.nth((await chips.count()) - 1).dispatchEvent('click');
          await settled(page);
          const before = await fadeState(page);
          checkPlaced(before, `${where}, 430 px`);
          await page.setViewportSize({ width: 360, height: 844 });
          await settled(page);
          const narrower = await fadeState(page);
          expect(narrower.maxScroll, `${where}: precondition, the row now scrolls further (${narrower.maxScroll.toFixed(1)} px) than where the chip was left (${before.scroll.toFixed(1)} px)`).toBeGreaterThan(before.scroll + 1);
          checkPlaced(narrower, `${where}, 360 px`);
          await page.setViewportSize({ width: 430, height: 844 });
          await settled(page);
          const wider = await fadeState(page);
          expect(wider.edge, `${where}: the row wider again`).toBeGreaterThan(narrower.edge + 1);
          checkPlaced(wider, `${where}, back at 430 px`);
          await expectNoLoop(page, where);
        } finally {
          await context.close();
        }
      });
    }
  }
}

// ─── The line's minimum is the widest chip's (C) ─────────────────────────────
/** What the line must hold: its label, the gap, the widest chip as drawn selected (measured on copies of the chips) and both fades. */
const lineNeeds = (page: Page) => page.evaluate(() => {
  const line = document.querySelector<HTMLElement>('[data-testid="instrument-dock"] .chord-shapes-line')!;
  const row = line.querySelector('.chip-group')!;
  const label = line.firstElementChild!.getBoundingClientRect().width;
  const copies = Array.from(row.querySelectorAll('[role="radio"]'), (c) => {
    const copy = c.cloneNode(true) as HTMLElement;
    copy.setAttribute('aria-checked', 'true');
    copy.style.cssText = 'position: absolute; visibility: hidden';
    return copy;
  });
  row.append(...copies);
  const widths = copies.map((c) => c.getBoundingClientRect().width);
  const widest = Math.max(...widths);
  const words = copies[widths.indexOf(widest)].textContent ?? '';
  for (const c of copies) c.remove();
  return { exact: label + parseFloat(getComputedStyle(line).columnGap) + widest + 36, words, spaces: (words.match(/[ \u00a0]/g) ?? []).length, min: parseFloat(line.style.minWidth) };
});

// ─── Re-measured when the chips grow (cold review F5) ───────────────────────
// When only the chips' text grows AFTER the first layout (letter-spacing 1em
// on the chips, not the label) the row's own box keeps its width and only the
// observer on the chips tells the line: its minimum follows the new widths,
// and the chip selected is whole. Motion reduced and not: written inside the
// observer's callback, the new minimum made Chromium report a ResizeObserver
// loop with motion not reduced (with it reduced, the 0.01 ms transition hid it).
for (const { motion, label: motionLabel } of MOTIONS) {
  test(`re-measured when the chips' text grows after the first layout: C/E, 1280×720 en${motionLabel}`, async ({ browser }) => {
    const where = `re-measured${motionLabel}`;
    const { context, page } = await open(browser, { w: 1280, h: 720 }, 'en', {}, 'C/E', false, motion);
    try {
      await settled(page);
      const before = await lineNeeds(page);
      expect(before.min, `${where}: at first`).toBeCloseTo(Math.ceil(before.exact), 0);
      await page.addStyleTag({ content: '.chord-shapes-line [role="radio"] { letter-spacing: 1em !important; }' });
      await settled(page);
      const after = await lineNeeds(page);
      expect(after.min, `${where}: the minimum grew with the chips`).toBeGreaterThan(before.min + 20);
      expect(after.min, `${where}: the line's minimum follows the widened chips`).toBeCloseTo(Math.ceil(after.exact), 0);
      checkPlaced(await fadeState(page), where);
      // The copies woke the edge fade's own observer (it watches the row's children): let that pass first.
      await settled(page);
      await expectNoLoop(page, where);
    } finally {
      await context.close();
    }
  });
}

// ─── A learner's own text spacing (cold review of the third pass, F1) ────────
// WCAG 1.4.12's text spacing (letter-spacing 0.12em, word-spacing 0.16em) on
// everything, set once the page has loaded (so these rows also pass through
// the re-measure and its next-frame write). The minimum the app wrote comes
// from its canvas measure, which adds the letter-spacing after every character
// and the word-spacing after every space itself: without the word-spacing term
// it came short by 2.2 px for each space in the widest chip's words.
for (const lang of LANGS) {
  test(`a learner's own text spacing (letter-spacing 0.12em, word-spacing 0.16em): the chips' line keeps its minimum for the widest chip as drawn, C/E, 1280×720 ${lang}`, async ({ browser }) => {
    const where = `own text spacing, 1280×720 ${lang}`;
    const { context, page } = await open(browser, { w: 1280, h: 720 }, lang, {}, 'C/E', '*, *::before, *::after { letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }');
    try {
      await settled(page);
      const m = await lineNeeds(page);
      expect(m.spaces, `${where}: the widest chip's words hold a space (else the word-spacing is not tested): "${m.words}"`).toBeGreaterThan(0);
      // The minimum is that sum rounded up to a whole pixel.
      expect(m.min - m.exact, `${where}: the line's minimum ${m.min} px for "${m.words}", ${m.exact.toFixed(1)} px`).toBeGreaterThanOrEqual(-0.1);
      expect(m.min - m.exact, `${where}: the line's minimum ${m.min} px no more than a pixel over ${m.exact.toFixed(1)} px`).toBeLessThanOrEqual(1.1);
      // The copies woke the edge fade's own observer (it watches the row's children): let that pass first.
      await settled(page);
      await expectNoLoop(page, where);
    } finally {
      await context.close();
    }
  });
}

// ─── The loop detector sees a loop (two known positives) ─────────────────────
// An observer planted on the page that changes its own target's size each
// time it is told. (1) With the size not transitioned the browser reports it;
// (2) with the size transitioned (0.01 ms, as reduced motion did to every
// property until release 23) it
// reports nothing, but calls back frame after frame: the quiet window sees
// it. Either way, the check every row above ends on must fail.
for (const transitioned of [false, true]) {
  test(`the ResizeObserver loop check catches a planted loop${transitioned ? ' the browser does not report (its size transitioned)' : ' the browser reports'}`, async ({ browser }) => {
    const { context, page } = await open(browser, { w: 1280, h: 720 }, 'en', {}, null, false);
    try {
      await settled(page);
      const planted = await page.evaluate((transitioned) => new Promise<{ errors: string[]; calls: number }>((done) => {
        const w = window as unknown as LoopWindow;
        const el = document.createElement('div');
        el.style.cssText = 'width: 10px; height: 10px';
        el.style.setProperty('transition', transitioned ? 'width 0.01ms' : 'none', 'important');
        document.body.append(el);
        const from = w.__roCalls;
        new ResizeObserver(() => { el.style.width = `${parseFloat(el.style.width) + 1}px`; }).observe(el);
        setTimeout(() => done({ errors: w.__roErrors.slice(), calls: w.__roCalls - from }), 300);
      }), transitioned);
      console.log(`loop detector: ${transitioned ? 'transitioned' : 'not transitioned'}: ${planted.errors.length} messages, ${planted.calls} callbacks in 300 ms; the first message "${planted.errors[0] ?? ''}"`);
      if (!transitioned) expect(planted.errors.some((m) => /ResizeObserver loop/.test(m)), 'the planted loop is reported').toBe(true);
      else expect(planted.errors, 'a transitioned loop is not reported').toEqual([]);
      expect(planted.calls, 'the planted loop calls back again and again').toBeGreaterThan(5);
      await expect(expectNoLoop(page, 'the planted loop')).rejects.toThrow(transitioned ? /no ResizeObserver callback in 500 ms/ : /no ResizeObserver loop message/);
    } finally {
      await context.close();
    }
  });
}
