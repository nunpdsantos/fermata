import { test, expect, type Browser, type Page } from '@playwright/test';
import { allTools } from './helpers/studioLessons';

/**
 * The leftovers round, 21 November 2026 (builder E, "tight screens"): what
 * was left of the QA report's finding P5, "content is cut off at the bottom
 * of the screen with no sign that there is more", on the dev server and the
 * build alike, with this machine's text and with text 8 % wider
 * (letter-spacing 0.04em, roughly how GitHub's Linux draws it).
 *
 * (E2, where a chord chosen in Classic's Explore landed with the metronome's
 * bar open, went with that screen in December 2026.)
 *
 * E3. The phone sheet of the theory lessons (375×667, 390×844, 360×640) at
 * Peek, Half and Full, piano, guitar and guitar in Open G: where its content
 * goes on below the foot, a fade shows there, ending in the sheet's own
 * surface colour (at 57cda40 the only sign was a 3 px line), and at Half it
 * lies under the last whole row, never over the fret
 * numbers; scrolled to the end, the last control is in view and the fade
 * goes. Where everything fits, no fade, and the sheet does not scroll; nor
 * does it by padding alone. (The owner's ruling, 21 November 2026, on the
 * before / after pictures: "i like all the changed ones better" — the
 * guitar's Half 28 px taller included.)
 */

type Seed = Record<string, unknown>;
const WIDE_TEXT = '*, *::before, *::after { letter-spacing: 0.04em !important; }';
const TEXTS = [{ wide: false, label: '' }, { wide: true, label: ' (text 8 % wider)' }] as const;

async function open(browser: Browser, baseURL: string, opts: { w: number; h: number; touch?: boolean; state?: Seed; wide?: boolean }) {
  const context = await browser.newContext({
    viewport: { width: opts.w, height: opts.h }, isMobile: !!opts.touch, hasTouch: !!opts.touch,
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  await context.addInitScript(({ blob, origin }) => {
    if (location.origin !== origin || sessionStorage.getItem('__seeded')) return;
    localStorage.clear();
    localStorage.setItem('fermata-welcome-v1', 'seen');
    localStorage.setItem('music-theory-app', blob);
    sessionStorage.setItem('__seeded', '1');
  }, { origin: new URL(baseURL).origin, blob: JSON.stringify({ state: {
    themeMode: 'fermata', language: 'en', lastView: 'learn', instrument: 'piano', baseOctave: 4,
    selectedKey: { natural: 'C', accidental: '' }, selectedScale: 'major', guitarScalePosition: 0, ...opts.state,
  }, version: 6 }) });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#learn-panel h1')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('instrument-dock')).toBeVisible();
  if (opts.state?.instrument === 'guitar') await expect(page.locator('[role="grid"]').first()).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  if (opts.wide) await page.addStyleTag({ content: WIDE_TEXT });
  await settled(page);
  return { context, page };
}

/**
 * Wait until the view and the dock keep their sizes, places and scroll for
 * eight frames with no animation or transition running (under reduced motion
 * every property has a 0.01 ms transition: a restyled box shows its old size
 * for a frame).
 */
async function settled(page: Page) {
  await page.evaluate(() => new Promise<void>((resolve) => {
    const read = () => ['#main-content', '[data-testid="instrument-dock"]', '[data-testid="instrument-dock"] .detent-content']
      .map((sel) => {
        const e = document.querySelector(sel);
        if (!e) return '-';
        const r = e.getBoundingClientRect();
        return `${e.clientHeight}/${e.scrollHeight}/${e.scrollTop}/${Math.round(r.top)}/${Math.round(r.left)}/${Math.round(r.height * 10)}`;
      }).join('|') + (document.getAnimations().some((a) => a.playState === 'running') ? '|moving' : '');
    let last = read(); let same = 0; let frames = 0;
    const tick = () => { const now = read(); same = now === last ? same + 1 : 0; last = now; if (same >= 8 || ++frames > 360) resolve(); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }));
}

/** The phone sheet: its content against its visible foot, and the fade. */
type SheetState = {
  shown: string; clientH: number; scrollH: number; scrollTop: number; below: number;
  fade: { opacity: number; position: string; height: number; image: string; bottom: number };
  surface: string; foot: number; straddling: string[]; lastControlBottom: number; halfLine: boolean;
};
const sheetState = (page: Page) => page.evaluate((): SheetState => {
  const sheet = document.querySelector('[data-testid="instrument-dock"]')!;
  const c = sheet.querySelector<HTMLElement>('.detent-content')!;
  const r = c.getBoundingClientRect();
  const foot = r.top + c.clientTop + c.clientHeight;
  let lowest = -Infinity;
  for (const k of Array.from(c.children)) { const b = k.getBoundingClientRect(); if (b.height > 0) lowest = Math.max(lowest, b.bottom); }
  const after = getComputedStyle(c, '::after');
  const fadeHeight = parseFloat(after.height) || 0;
  // The fade's box: held at the visible foot (sticky): its top is the foot less its height.
  const fadeTop = foot - fadeHeight;
  const rows = Array.from(c.querySelectorAll('[data-dock-row]')).map((row) => ({ name: row.getAttribute('data-dock-row')!, box: row.getBoundingClientRect() }));
  const straddling = rows.filter(({ box }) => box.height > 0 && box.top < fadeTop - 0.5 && box.bottom > fadeTop + 0.5).map(({ name, box }) => `${name} ${box.top.toFixed(1)}–${box.bottom.toFixed(1)}`);
  const controls = Array.from(c.querySelectorAll('button, select, [role="radio"]')).map((el) => el.getBoundingClientRect()).filter((b) => b.height > 0);
  return {
    shown: sheet.getAttribute('data-detent')!, clientH: c.clientHeight, scrollH: c.scrollHeight, scrollTop: c.scrollTop,
    below: c.clientHeight > 0 ? lowest - foot : 0,
    fade: { opacity: after.content === 'none' || after.display === 'none' ? 0 : Number(after.opacity), position: after.position, height: fadeHeight, image: after.backgroundImage, bottom: foot },
    surface: getComputedStyle(sheet).backgroundColor,
    foot, straddling, lastControlBottom: controls.length ? Math.max(...controls.map((b) => b.bottom)) : 0,
    // Half shown without the band (the attribute says Half has none; the line is drawn at Half only).
    halfLine: sheet.hasAttribute('data-half-line') && sheet.getAttribute('data-detent') === 'half',
  };
});

/** A wheel over the sheet's content: the furthest its scroll went at any scroll event, and where it rests (a scroll put back at once still counts). */
async function wheelOverSheet(page: Page) {
  const content = page.locator('[data-testid="instrument-dock"] .detent-content');
  await content.evaluate((el) => {
    const w = window as unknown as { __sheetScroll: number };
    w.__sheetScroll = el.scrollTop;
    el.addEventListener('scroll', () => { w.__sheetScroll = Math.max(w.__sheetScroll, el.scrollTop); });
  });
  const box = (await content.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height - 4, 40));
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(200);
  await settled(page);
  return Math.max(await content.evaluate((el) => el.scrollTop), await page.evaluate(() => (window as unknown as { __sheetScroll: number }).__sheetScroll));
}

test.describe('E3: the phone sheet fades at its foot while content lies below, and never scrolls by padding', () => {
  const INSTRUMENTS = [
    { name: 'piano', state: { instrument: 'piano' } },
    { name: 'guitar', state: { instrument: 'guitar' } },
    { name: 'guitar in Open G', state: { instrument: 'guitar', guitarTuningId: 'open-g' } },
  ] as const;
  for (const [w, h] of [[375, 667], [390, 844], [360, 640]] as const) {
    for (const inst of INSTRUMENTS) {
      for (const language of ['en', 'pt', 'es'] as const) {
        for (const { wide, label: textLabel } of TEXTS) {
          test(`${w}×${h}, ${inst.name}, ${language.toUpperCase()}${textLabel}: Peek, Half and Full`, async ({ browser, baseURL }) => {
            test.setTimeout(60_000);
            const { context, page } = await open(browser, baseURL!, { w, h, touch: true, wide, state: { ...inst.state, language, dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
            const sheet = page.getByTestId('instrument-dock');
            const handle = sheet.getByRole('separator');
            for (const [asked, key] of [['half', null], ['full', 'End'], ['peek', 'Home']] as const) {
              if (key) { await handle.focus(); await handle.press(key); }
              await settled(page);
              const s = await sheetState(page);
              const where = `${w}×${h} ${inst.name} ${language}${textLabel}, ${asked} (shown ${s.shown})`;
              console.log(`[sheet] ${where}: content ${s.clientH}/${s.scrollH}, ${s.below.toFixed(1)} px below the foot, fade ${s.fade.opacity}`);
              if (asked === 'peek') {
                expect(s.shown, where).toBe('peek');
                expect(s.fade.opacity, `${where}: no fade at Peek (the content is folded away, not cut)`).toBe(0);
                continue;
              }
              // The guitar's controls lie below Half at these phones (they do not fit: the sheet must not pretend they do);
              // the piano's keyboard fits at Half.
              if (asked === 'half') expect(s.below > 1, `${where}: content below Half's foot`).toBe(inst.name !== 'piano');
              // The band is taken at all three (where it would end across a string: the next describe but one).
              expect(s.halfLine, `${where}: Half with the band`).toBe(false);
              if (s.below > 1) {
                expect(s.fade.opacity, `${where}: content below the foot, the fade shows`).toBe(1);
                expect(s.fade.position, `${where}: held at the foot`).toBe('sticky');
                expect(s.fade.height, `${where}: 28 px`).toBe(28);
                expect(s.fade.image, `${where}: the fade ends in the sheet's own surface (${s.surface})`).toContain(`${s.surface} 85%`);
                expect(s.straddling, `${where}: no string or fret-number row half under the fade`).toEqual([]);
                // Scrolled to its end: the last control in view, and the fade gone.
                await page.locator('[data-testid="instrument-dock"] .detent-content').evaluate((el) => { el.scrollTop = el.scrollHeight; });
                await settled(page);
                const end = await sheetState(page);
                expect(end.below, `${where}: scrolled to the end, nothing below`).toBeLessThanOrEqual(1);
                expect(end.lastControlBottom, `${where}: scrolled to the end, the last control in view`).toBeLessThanOrEqual(end.foot + 0.5);
                expect(end.fade.opacity, `${where}: scrolled to the end, no fade`).toBe(0);
                await page.locator('[data-testid="instrument-dock"] .detent-content').evaluate((el) => { el.scrollTop = 0; });
              } else {
                expect(s.fade.opacity, `${where}: nothing below, no fade`).toBe(0);
                expect(await wheelOverSheet(page), `${where}: nothing below, the sheet does not scroll`).toBe(0);
              }
            }
            await context.close();
          });
        }
      }
    }
  }

  test('padding alone is never "more": a sheet whose only overflow is its padding does not scroll and shows no fade', async ({ browser, baseURL }) => {
    for (const { wide, label } of TEXTS) {
      const { context, page } = await open(browser, baseURL!, { w: 375, h: 667, touch: true, wide, state: { instrument: 'piano', dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
      // Padding at the content's foot, nothing more: the keyboard fits at Half.
      await page.addStyleTag({ content: '[data-testid="instrument-dock"] .detent-content { padding-bottom: 40px !important; }' });
      await settled(page);
      const s = await sheetState(page);
      expect(s.scrollH - s.clientH, `375×667 piano${label}: the padding overflows the content box (the case is real)`).toBeGreaterThanOrEqual(39);
      expect(s.below, `375×667 piano${label}: no content below the foot`).toBeLessThanOrEqual(1);
      expect(s.fade.opacity, `375×667 piano${label}: padding is not "more": no fade`).toBe(0);
      expect(await page.getByTestId('instrument-dock').evaluate((el) => el.hasAttribute('data-more-below')), `375×667 piano${label}: no "more below" mark (the 3 px line's, at 57cda40)`).toBe(false);
      expect(await wheelOverSheet(page), `375×667 piano${label}: the sheet does not scroll by its padding`).toBe(0);
      await context.close();
    }
  });
});

/** A phone on its side: the sheet's foot as drawn (the fade, the 3 px line) and the rows its foot cuts. */
const sidewaysFoot = (page: Page) => page.evaluate(() => {
  const sheet = document.querySelector('[data-testid="instrument-dock"]')!;
  const c = sheet.querySelector<HTMLElement>('.detent-content')!;
  const foot = c.getBoundingClientRect().top + c.clientTop + c.clientHeight;
  let lowest = -Infinity;
  for (const k of Array.from(c.children)) { const b = k.getBoundingClientRect(); if (b.height > 0) lowest = Math.max(lowest, b.bottom); }
  const drawn = (cs: CSSStyleDeclaration) => !['none', 'normal'].includes(cs.content) && cs.display !== 'none' && parseFloat(cs.height) > 0;
  const fade = getComputedStyle(c, '::after');
  const line = getComputedStyle(sheet, '::after');
  const cut = Array.from(c.querySelectorAll('[data-dock-row]')).map((row) => ({ name: row.getAttribute('data-dock-row')!, box: row.getBoundingClientRect() }))
    .filter(({ box }) => box.height > 0 && box.top < foot - 0.5 && box.bottom > foot + 0.5).map(({ name, box }) => `${name} ${box.top.toFixed(1)}–${box.bottom.toFixed(1)}`);
  return {
    shown: sheet.getAttribute('data-detent')!, below: c.clientHeight > 0 ? lowest - foot : 0,
    fadeDrawn: drawn(fade) && Number(fade.opacity) > 0,
    line: drawn(line) ? { height: parseFloat(line.height), bottom: sheet.getBoundingClientRect().bottom - parseFloat(line.bottom) } : null,
    sheetBottom: sheet.getBoundingClientRect().bottom, cut,
  };
});

test.describe('E3 leaves a phone on its side as at 57cda40: no fade, the 3 px line, Half as it was', () => {
  // 844×390 and 667×375: Half already stands at the view's 120 px floor, so the fade's whole band cannot be added under
  // its last whole row, and Full ends at the board's foot: the fade would lie over a whole string, the fret numbers or
  // the piano's strip. Measured against 57cda40 in all 54 cases (EN / PT / ES): the sheet's height, the view's, what
  // lies below, the cue and the rows under it equal, the screenshots identical.
  const INSTRUMENTS = [
    { name: 'piano', state: { instrument: 'piano' } },
    { name: 'guitar', state: { instrument: 'guitar' } },
    { name: 'guitar in Open G', state: { instrument: 'guitar', guitarTuningId: 'open-g' } },
  ] as const;
  for (const [w, h] of [[844, 390], [667, 375]] as const) {
    for (const inst of INSTRUMENTS) {
      for (const language of ['en', 'pt', 'es'] as const) {
        for (const { wide, label: textLabel } of TEXTS) {
          test(`${w}×${h}, ${inst.name}, ${language.toUpperCase()}${textLabel}: Peek, Half and Full`, async ({ browser, baseURL }) => {
            test.setTimeout(60_000);
            const { context, page } = await open(browser, baseURL!, { w, h, touch: true, wide, state: { ...inst.state, language, dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
            const handle = page.getByTestId('instrument-dock').getByRole('separator');
            for (const [asked, key] of [['half', null], ['full', 'End'], ['peek', 'Home']] as const) {
              if (key) { await handle.focus(); await handle.press(key); }
              await settled(page);
              const s = await sidewaysFoot(page);
              const where = `${w}×${h} ${inst.name} ${language}${textLabel}, ${asked} (shown ${s.shown})`;
              console.log(`[sideways] ${where}: ${s.below.toFixed(1)} px below the foot, fade ${s.fadeDrawn}, line ${JSON.stringify(s.line)}, cut ${s.cut.join('; ') || '-'}`);
              expect(s.shown, where).toBe(asked);
              if (asked !== 'peek') expect(s.below, `${where}: content goes on below the foot (the case is real)`).toBeGreaterThan(1);
              expect(s.fadeDrawn, `${where}: no fade on a phone on its side`).toBe(false);
              expect(s.line, `${where}: the 3 px line, as at 57cda40`).not.toBeNull();
              expect(s.line!.height, `${where}: 3 px`).toBe(3);
              expect(Math.abs(s.line!.bottom - s.sheetBottom), `${where}: at the sheet's foot`).toBeLessThanOrEqual(0.5);
              // Half as at 57cda40: it ends under the guitar's last whole string, no band added below it that cuts the next.
              if (asked === 'half' && inst.name !== 'piano') expect(s.cut, `${where}: no string or fret-number row cut by Half's foot`).toEqual([]);
            }
            await context.close();
          });
        }
      }
    }
  }
});

test.describe('E3 never ends Half\'s band across a string: where it would, Half is as at 57cda40, with its 3 px line', () => {
  // The guitar's dots are drawn over the fade: a band ending across a string cut them flat at the foot. In the theory
  // lessons it would do so up to about 530 px tall, and at no taller phone.
  for (const [w, h, line] of [[320, 520, true], [360, 520, true], [320, 568, false], [360, 640, false], [375, 667, false], [390, 844, false]] as const) {
    for (const tuning of ['standard', 'open-g'] as const) {
      for (const language of ['en', 'pt', 'es'] as const) {
        test(`${w}×${h}, guitar ${tuning}, ${language.toUpperCase()}: Half ${line ? 'as at 57cda40, with its line' : 'with the band and the fade'}`, async ({ browser, baseURL }) => {
          const { context, page } = await open(browser, baseURL!, { w, h, touch: true, state: { instrument: 'guitar', guitarTuningId: tuning, language, dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
          await settled(page);
          const where = `${w}×${h} guitar ${tuning} ${language}, Half`;
          const s = await sheetState(page);
          const f = await sidewaysFoot(page);
          const dots = await page.evaluate(() => {
            const sheet = document.querySelector('[data-testid="instrument-dock"]')!;
            const c = sheet.querySelector<HTMLElement>('.detent-content')!;
            const foot = c.getBoundingClientRect().top + c.clientTop + c.clientHeight;
            return Array.from(sheet.querySelectorAll('[data-dot]')).map((d) => d.getBoundingClientRect())
              .filter((b) => b.top < foot - 0.5 && b.bottom > foot + 0.5).map((b) => `${b.top.toFixed(1)}–${b.bottom.toFixed(1)}`);
          });
          console.log(`[band] ${where}: line ${s.halfLine}, fade ${s.fade.opacity}, cut ${f.cut.join('; ') || '-'}, dots cut ${dots.join('; ') || '-'}`);
          expect(s.shown, where).toBe('half');
          expect(s.below, `${where}: content goes on below (the case is real)`).toBeGreaterThan(1);
          expect(dots, `${where}: no dot cut by Half's foot`).toEqual([]);
          expect(s.halfLine, `${where}: the band refused exactly where it would cut a string`).toBe(line);
          if (line) {
            expect(f.fadeDrawn, `${where}: no fade`).toBe(false);
            expect(f.line?.height, `${where}: the 3 px line, as at 57cda40`).toBe(3);
            expect(f.cut, `${where}: no row cut by Half's foot (as at 57cda40)`).toEqual([]);
          } else {
            expect(f.fadeDrawn, `${where}: the fade`).toBe(true);
            expect(f.line, `${where}: no line`).toBeNull();
            expect(f.cut.filter((c) => c.startsWith('string')), `${where}: no string cut by Half's foot`).toEqual([]);
          }
          await context.close();
        });
      }
    }
  }
});

test.describe('Explore asks for none of the metronome before it is opened (the build\'s chunks)', () => {
  test('Explore\'s chords, no metronome: 0 requests for its chunks; opened: more than 0 (the known positive)', async ({ browser, baseURL }) => {
    const { context, page } = await open(browser, baseURL!, { w: 1280, h: 800, state: { instrument: 'piano' } });
    const probe = await page.request.get('/src/state/store.ts');
    test.skip(probe.ok() && (probe.headers()['content-type'] ?? '').includes('javascript'), 'the build\'s chunks: on the dev server metronome.spec.ts holds it');
    const loaded = () => page.evaluate(() => performance.getEntriesByType('resource').map((e) => new URL(e.name).pathname)
      .filter((p) => /^\/assets\/(MetronomeHost|placement|metronome)[^/]*\.(js|css)$/i.test(p)));
    await allTools(page);
    await page.waitForTimeout(1000);
    expect(await loaded(), 'the metronome never opened').toEqual([]);
    await page.getByRole('button', { name: /^More/ }).click();
    await page.getByRole('menuitem', { name: 'Metronome' }).click();
    await expect(page.getByTestId('metronome')).toBeVisible();
    await expect.poll(async () => (await loaded()).length, { message: 'opened: its chunks come' }).toBeGreaterThan(0);
    await context.close();
  });
});

/** The phone sheet on any screen: its height, the view's, the rows its foot cuts, what is left under the last whole one, the fade (drawn, its height) and the 3 px line. */
const sheetFoot = (page: Page) => page.evaluate(() => {
  const sheet = document.querySelector<HTMLElement>('[data-testid="instrument-dock"]')!;
  const c = sheet.querySelector<HTMLElement>('.detent-content')!;
  const foot = c.getBoundingClientRect().top + c.clientTop + c.clientHeight;
  let lowest = -Infinity;
  for (const k of Array.from(c.children)) { const b = k.getBoundingClientRect(); if (b.height > 0) lowest = Math.max(lowest, b.bottom); }
  const fade = getComputedStyle(c, '::after');
  const line = getComputedStyle(sheet, '::after');
  const drawn = (cs: CSSStyleDeclaration) => !['none', 'normal'].includes(cs.content) && cs.display !== 'none' && parseFloat(cs.height) > 0;
  const cut = Array.from(c.querySelectorAll('[data-dock-row], [data-testid="position-row"]')).map((el) => ({ n: el.getAttribute('data-dock-row') ?? 'position', b: el.getBoundingClientRect() }))
    .filter(({ b }) => b.height > 0 && b.top < foot - 0.5 && b.bottom > foot + 0.5).map(({ n }) => n);
  const whole = Array.from(c.querySelectorAll('[data-dock-row], [data-piano-key], button, select')).map((el) => el.getBoundingClientRect()).filter((b) => b.height > 0 && b.bottom <= foot + 0.5);
  return {
    spare: foot - Math.max(...whole.map((b) => b.bottom)),
    shown: sheet.getAttribute('data-detent')!, sheet: sheet.getBoundingClientRect().height, view: document.getElementById('main-content')!.getBoundingClientRect().height,
    below: c.clientHeight > 0 ? lowest - foot : 0, cut, fadeDrawn: drawn(fade) && Number(fade.opacity) > 0, fadeHeight: parseFloat(fade.height) || 0,
    line: drawn(line) ? parseFloat(line.height) : 0, overflowY: getComputedStyle(c).overflowY, fits: c.hasAttribute('data-fits'),
    fadeImage: fade.backgroundImage, surface: getComputedStyle(sheet).backgroundColor,
  };
});
/** Peek, Half and Full in turn, by the handle's keys. */
async function eachStop(page: Page, at: (asked: 'peek' | 'half' | 'full') => Promise<void>) {
  const handle = page.getByTestId('instrument-dock').getByRole('separator');
  for (const [asked, key] of [['half', null], ['full', 'End'], ['peek', 'Home']] as const) {
    if (key) { await handle.focus(); await handle.press(key); }
    await settled(page);
    await at(asked);
  }
}

test.describe('E3: every screen at most 500 px tall: no fade and no room kept for one, at every stop', () => {
  // index.css's short-screen rule (max-height 500 px, SHORT_SCREEN_QUERY) is
  // the one place that decides it: no fade (its height 0), the 3 px line, and
  // DetentSheet reads that height for Half's band, so Half takes none. The
  // second review found Half 28 px taller at 700×480, 800×500, 1024×500,
  // 500×500, 450×480 and 360×500 for a fade not drawn: so Half ends right
  // under a whole row, and the view keeps its 120 px.
  for (const [w, h] of [[360, 500], [450, 480], [500, 500], [667, 375], [700, 480], [800, 500], [844, 390], [1024, 500]] as const) {
    for (const instrument of ['guitar', 'piano'] as const) {
      test(`${w}×${h} ${instrument}: Peek, Half and Full, no fade, the 3 px line`, async ({ browser, baseURL }) => {
        const { context, page } = await open(browser, baseURL!, { w, h, touch: true, state: { instrument, dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
        await eachStop(page, async (asked) => {
          const s = await sheetFoot(page);
          const where = `${w}×${h} ${instrument}, ${asked}`;
          console.log(`[short] ${where}: sheet ${s.sheet}, view ${s.view}, cut ${s.cut.join(', ') || '-'}, ${s.below.toFixed(1)} below, ${s.spare.toFixed(1)} under the last whole row, line ${s.line}, fade ${s.fadeDrawn} (${s.fadeHeight} px)`);
          expect(s.shown, where).toBe(asked);
          expect([s.fadeDrawn, s.fadeHeight], `${where}: no fade, its height 0 (what Half's band reads)`).toEqual([false, 0]);
          expect(s.line, `${where}: the 3 px line wherever content goes on below, and at Peek`).toBe(asked === 'peek' || s.below > 1 ? 3 : 0);
          if (asked !== 'half') return;
          expect(s.cut, `${where}: no row cut`).toEqual([]);
          // The guitar's Half ends under a whole string; the piano's is at most 233 px, as recorded at 57cda40 (261 with the band).
          if (instrument === 'guitar') expect(s.spare, `${where}: no band under the last whole row`).toBeLessThan(28);
          else if (process.platform === 'darwin') expect(s.sheet, `${where}: no band under the keyboard`).toBeLessThanOrEqual(233.5);
          expect(s.view, `${where}: the view keeps its 120 px`).toBeGreaterThanOrEqual(120);
        });
        await context.close();
      });
    }
  }
  // At exactly 501 px the screen is not short: a phone-width sheet there is
  // an upright phone's. The piano's Half takes the band (40 px still below
  // it) with the fade; the guitar's band would end across a string, so its
  // Half is as at 57cda40 with the line, and Full, where content goes on,
  // has the fade.
  for (const [w, instrument] of [[360, 'piano'], [500, 'piano'], [360, 'guitar'], [639, 'guitar']] as const) {
    test(`${w}×501, ${instrument}: not a short screen: the fade's 28 px, and the upright phones' rule`, async ({ browser, baseURL }) => {
      const { context, page } = await open(browser, baseURL!, { w, h: 501, touch: true, state: { instrument, dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
      await eachStop(page, async (asked) => {
        if (asked === 'peek') return;
        const s = await sheetFoot(page);
        const where = `${w}×501 ${instrument}, ${asked}`;
        console.log(`[501] ${where}: sheet ${s.sheet}, ${s.below.toFixed(1)} below, fade ${s.fadeDrawn} (${s.fadeHeight} px), line ${s.line}`);
        expect(s.fadeHeight, `${where}: the fade is 28 px here`).toBe(28);
        if (s.below <= 1) return;
        const line = instrument === 'guitar' && asked === 'half';
        expect([s.fadeDrawn, s.line], `${where}: ${line ? 'Half without the band: the line' : 'the fade, not the line'}`).toEqual(line ? [false, 3] : [true, 0]);
        if (instrument === 'piano' && asked === 'half' && process.platform === 'darwin') expect(Math.abs(s.sheet - (233 + 28)), `${where}: Half with the band (57cda40: 233)`).toBeLessThanOrEqual(0.5);
      });
      await context.close();
    });
  }
});

test.describe('E3: Half shows everything where less than the band would stay hidden; the piano at the small sizes', () => {
  // The rule: where, after the band, less than the band's own height would
  // still be hidden, and showing everything fits in the room the view keeps,
  // Half shows everything and draws no fade (fitDockDetents). It changes the
  // piano at 320–430 px wide × 568 (282 → 301: 19 px were left under the fade)
  // and × 600 (298 → 301: 3 px); nothing else from 320×568 to 430×932.
  for (const [w, h, all] of [[320, 568, true], [340, 600, true], [360, 640, true], [360, 501, false]] as const) {
    test(`${w}×${h}, piano: Half ${all ? 'shows everything, no fade' : 'keeps the band and the fade (more than a band\'s height still below)'}`, async ({ browser, baseURL }) => {
      const { context, page } = await open(browser, baseURL!, { w, h, touch: true, state: { instrument: 'piano', dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
      const s = await sheetFoot(page);
      const where = `${w}×${h} piano, Half`;
      console.log(`[piano Half] ${where}: sheet ${s.sheet}, view ${s.view}, ${s.below.toFixed(1)} below, fade ${s.fadeDrawn}`);
      expect(s.shown).toBe('half');
      if (all) {
        expect(s.below, `${where}: everything shown`).toBeLessThanOrEqual(1);
        expect(s.fadeDrawn, `${where}: no fade`).toBe(false);
        expect(s.view, `${where}: the view keeps its 120 px`).toBeGreaterThanOrEqual(120);
      } else {
        expect(s.below, `${where}: more than the band's 28 px still below`).toBeGreaterThanOrEqual(28);
        expect(s.fadeDrawn, `${where}: the fade`).toBe(true);
      }
      await context.close();
    });
  }
});

test.describe('E3: content that fits is not scrollable (by style), and the fade ends in the sheet\'s own colour', () => {
  for (const [w, h, instrument, detent, fits] of [[375, 667, 'piano', 'half', true], [390, 844, 'piano', 'half', true], [360, 640, 'piano', 'half', true], [390, 844, 'guitar', 'full', true], [375, 667, 'guitar', 'half', false]] as const) {
    test(`${w}×${h}, ${instrument} at ${detent}: ${fits ? 'fits: not scrollable' : 'goes on below: scrollable'}`, async ({ browser, baseURL }) => {
      const { context, page } = await open(browser, baseURL!, { w, h, touch: true, state: { instrument, dockDetents: { explore: 'half', learn: detent }, dockChosen: { learn: true } } });
      const s = await sheetFoot(page);
      const where = `${w}×${h} ${instrument} ${detent}`;
      console.log(`[fits] ${where}: ${s.below.toFixed(1)} below, data-fits ${s.fits}, overflow-y ${s.overflowY}`);
      expect(s.fits, `${where}: data-fits`).toBe(fits);
      expect(s.overflowY, `${where}: computed overflow-y`).toBe(fits ? 'hidden' : 'auto');
      await context.close();
    });
  }
  for (const theme of ['fermata', 'fermata-night'] as const) {
    test(`375×667 guitar, ${theme === 'fermata' ? 'by day' : 'by night'}: the fade ends in the sheet's own surface colour, at Half and Full`, async ({ browser, baseURL }) => {
      const { context, page } = await open(browser, baseURL!, { w: 375, h: 667, touch: true, state: { instrument: 'guitar', themeMode: theme, dockDetents: { explore: 'half', learn: 'half' }, dockChosen: { learn: true } } });
      await eachStop(page, async (asked) => {
        if (asked === 'peek') return;
        const s = await sheetFoot(page);
        const where = `375×667 guitar ${theme}, ${asked}`;
        console.log(`[fade colour] ${where}: ${s.fadeImage} on ${s.surface}`);
        expect(s.fadeDrawn, `${where}: the fade drawn (the case is real)`).toBe(true);
        expect(s.fadeImage, `${where}: ends in the sheet's own surface`).toContain(`${s.surface} 85%`);
        expect(s.fadeImage, `${where}: from transparent`).toMatch(/^linear-gradient\(rgba\(0, 0, 0, 0\)/);
      });
      await context.close();
    });
  }
});
