import { test, expect, type Browser, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { auditPage, type AuditResult } from './helpers/designAudit';
import { smallScreenAssertions, dialogButtonsFit } from './helpers/smallScreenAssertions';
import { launchWithFakeMic, micContext, micFixture, RECORD_STREAMS } from './helpers/micFixtures';

/**
 * Brief U: the ONE microphone switch under the design system's rules (type
 * ≥ 12 px, targets ≥ 44 px on touch / 36 px with a mouse, contrast on what is
 * painted, nothing cut off, no sideways scroll) — off, asking (the sentence
 * before the browser is asked, and the browser asking), on, and off with a
 * problem — in the three places it appears: the top bar in Explore, inline
 * in a check answered on the instrument, at the top of the tuner. Phone
 * 390×844, phone sideways 844×390, tablet 768×1024 (touch) and laptop
 * 1440×900, day and night; PT and ES at 320 and 360 px; reduced motion.
 *
 * On an upright phone the bar has no room for it: it is turned on from "⋯",
 * and stands in the bar while it listens.
 *
 * Also: the top bar from 320 to 1440 px in EN, PT and ES (the three names
 * whole, every control a full --tap target, Search once: in the bar or in
 * "⋯"), and the three names in the same place in every view.
 *
 * DESIGN_AUDIT_OUT=<dir> writes a screenshot of each screen at 390×844,
 * 844×390 and 1440×900.
 */

const VIEWPORTS = [
  { name: 'phone', viewport: { width: 390, height: 844 }, touch: true },
  { name: 'phone-landscape', viewport: { width: 844, height: 390 }, touch: true },
  { name: 'tablet', viewport: { width: 768, height: 1024 }, touch: true },
  { name: 'laptop', viewport: { width: 1440, height: 900 }, touch: false },
] as const;
const THEMES = [
  { name: 'day', mode: 'fermata' },
  { name: 'night', mode: 'fermata-night' },
] as const;
type Viewport = { name: string; viewport: { width: number; height: number }; touch: boolean };
type Lang = 'en' | 'pt' | 'es';
type Place = 'bar' | 'check' | 'tuner';
const OUT = process.env.DESIGN_AUDIT_OUT;
const SHOT_SIZES = new Set(['390x844', '844x390', '1440x900']);
let base = '';

const WORDS = {
  en: { mic: 'Microphone', on: 'On', off: 'Off', allow: 'Turn on the microphone', more: 'More', tuner: 'Tuner', checkStart: 'Start the check', submit: 'Submit', next: /^(Continue|Next)$/, check: 'Check answer' },
  pt: { mic: 'Microfone', on: 'Ligado', off: 'Desligado', allow: 'Ligar o microfone', more: 'Mais', tuner: 'Afinador', checkStart: 'Começar a verificação', submit: 'Enviar', next: /^(Continuar|Seguinte)$/, check: 'Verificar resposta' },
  es: { mic: 'Micrófono', on: 'Activado', off: 'Desactivado', allow: 'Activar el micrófono', more: 'Más', tuner: 'Afinador', checkStart: 'Empezar la comprobación', submit: 'Enviar', next: /^(Continuar|Siguiente)$/, check: 'Comprobar respuesta' },
} as const;

const ASKING = () => {
  MediaDevices.prototype.getUserMedia = () => new Promise(() => undefined);
};
const REFUSED = () => {
  MediaDevices.prototype.getUserMedia = () => Promise.reject(new DOMException('refused', 'NotAllowedError'));
};

async function open(browser: Browser, v: Viewport, theme: string, state: Record<string, unknown>, lang: Lang, init?: () => void, path = '/') {
  const context = await micContext(browser, base, { viewport: v.viewport, isMobile: v.touch, hasTouch: v.touch, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript((blob) => {
    if (sessionStorage.getItem('__seeded')) return;
    localStorage.setItem('music-theory-app', blob);
    sessionStorage.setItem('__seeded', '1');
  }, JSON.stringify({ state: { themeMode: theme, language: lang, ...state }, version: 6 }));
  await context.addInitScript(RECORD_STREAMS);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  await page.goto(path);
  await expect(page.locator('#root')).not.toBeEmpty();
  await page.waitForTimeout(800);
  return { context, page };
}

function expectClean(r: AuditResult, where: string) {
  const fmt = (xs: unknown[]) => JSON.stringify(xs.slice(0, 5), null, 1);
  expect.soft(r.textNodes, `${where}: audited no text — the sweep did not run`).toBeGreaterThan(5);
  expect.soft(r.fontViolations, `${where}: text below 12 px ${fmt(r.fontViolations)}`).toEqual([]);
  expect.soft(r.tapViolations, `${where}: small tap targets ${fmt(r.tapViolations)}`).toEqual([]);
  expect.soft(r.contrastViolations, `${where}: low contrast ${fmt(r.contrastViolations)}`).toEqual([]);
  expect.soft(r.hScroll.scrollWidth, `${where}: horizontal page scroll`).toBeLessThanOrEqual(r.hScroll.clientWidth + 1);
  expect.soft(r.clipViolations, `${where}: text cut off ${fmt(r.clipViolations)}`).toEqual([]);
}

async function settle(page: Page) {
  const snapshot = () => page.evaluate(() => {
    const running = document.getAnimations().filter((a) => a.playState === 'running' || a.pending).length;
    let sig = '';
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      if (el.closest('.tuner-meter')) continue; // the needle follows the sound
      const cs = getComputedStyle(el);
      if (cs.opacity !== '1' || cs.transform !== 'none') sig += `${cs.opacity}|${cs.transform};`;
    }
    return { running, sig };
  });
  const start = Date.now();
  let prev = await snapshot();
  let quietSince = Date.now();
  while (Date.now() - start < 5000) {
    await page.waitForTimeout(60);
    const now = await snapshot();
    if (now.running > 0 || now.sig !== prev.sig) quietSince = Date.now();
    prev = now;
    if (Date.now() - quietSince >= 300) return;
  }
  throw new Error('the page never stopped moving (5 s)');
}

/** The switch as it must read in every state: a toggle named in the learner's language, its state in words, on not by colour alone, nothing moving. */
async function expectSwitch(page: Page, place: Place, lang: Lang, on: boolean, where: string) {
  const w = WORDS[lang];
  const sw = page.locator(`[data-testid="mic-switch"][data-place="${place}"]`);
  await expect(sw, where).toHaveCount(1);
  await expect(sw).toHaveAttribute('aria-pressed', on ? 'true' : 'false');
  await expect(sw).toHaveAccessibleName(w.mic);
  const look = await sw.evaluate((el) => {
    const icon = el.querySelector('.mic-switch-icon')!;
    const text = el.querySelector('.mic-switch-text') as HTMLElement;
    const dot = el.querySelector('.mic-switch-dot');
    const anim = [el, ...Array.from(el.querySelectorAll('*'))].map((e) => getComputedStyle(e).animationName).filter((n) => n !== 'none');
    return {
      mask: getComputedStyle(icon).maskImage || getComputedStyle(icon).webkitMaskImage,
      words: getComputedStyle(text).display === 'none' ? null : text.textContent,
      dot: dot !== null,
      // An animation (a pulse), not the colour's short transition as the state changes.
      moving: el.getAnimations({ subtree: true }).filter((x) => x instanceof CSSAnimation).length + anim.length,
      box: el.getBoundingClientRect().toJSON() as DOMRect,
    };
  });
  // The words: wherever they are drawn (inline always; the top bar from 1400 px).
  const wordy = place !== 'bar' || page.viewportSize()!.width >= 1400;
  expect.soft(look.words, `${where}: the switch's words`).toBe(wordy ? `${w.mic} ${on ? w.on : w.off}` : null);
  expect.soft(look.dot, `${where}: the dot (on only)`).toBe(on);
  expect.soft(look.mask, `${where}: the icon`).toContain(on ? "rx='3' fill='black'" : 'M4 4l16 16');
  expect.soft(look.moving, `${where}: nothing pulses (reduced motion)`).toBe(0);
  return look;
}

async function check(page: Page, v: Viewport, combo: string, screen: string) {
  await settle(page);
  await smallScreenAssertions(page, screen);
  await dialogButtonsFit(page);
  const r = await auditPage(page, { minFontPx: 12, minTapPx: v.touch ? 44 : 36 });
  if (OUT && SHOT_SIZES.has(`${v.viewport.width}x${v.viewport.height}`)) {
    fs.mkdirSync(OUT, { recursive: true });
    await page.screenshot({ path: `${OUT}/mic-${combo}--${screen}.png` });
  }
  expectClean(r, `${combo} ${screen}`);
}

/** Where the switch is, opened: Explore (its top bar), a chord_build check, the tuner over Explore. */
async function reach(browser: Browser, v: Viewport, theme: string, lang: Lang, place: Place, init?: () => void) {
  const w = WORDS[lang];
  if (place === 'check') {
    const { context, page } = await open(browser, v, theme, { instrument: 'piano', lastView: 'learn' }, lang, init, '/?lesson=l1u3m4');
    const start = page.getByRole('button', { name: w.checkStart });
    await expect(start).toBeAttached({ timeout: 15_000 });
    await start.scrollIntoViewIfNeeded();
    await start.click();
    await expect(page.getByTestId('check-mic')).toBeVisible();
    await page.getByTestId('check-mic').scrollIntoViewIfNeeded();
    return { context, page, scope: page.getByTestId('check-mic') };
  }
  const { context, page } = await open(browser, v, theme, { instrument: 'guitar', lastView: 'explore' }, lang, init, '/?chord=C');
  await expect(page.getByTestId('studio-title')).toBeVisible({ timeout: 15_000 });
  if (place === 'bar') return { context, page, scope: page.getByTestId('mic-bar-note') };
  await page.getByRole('button', { name: w.more, exact: true }).click();
  await page.getByRole('menuitem', { name: w.tuner }).click();
  const sheet = page.getByTestId('tuner-sheet');
  await expect(sheet).toBeVisible();
  return { context, page, scope: sheet };
}

/** Off, the sentence before asking, on (and off again); then, each on its own page, the browser asking and refused. */
async function screens(browser: Browser, v: Viewport, theme: string, combo: string, lang: Lang, place: Place) {
  const w = WORDS[lang];
  const sw = (page: Page) => page.locator(`[data-testid="mic-switch"][data-place="${place}"]`);
  // An upright phone's bar shows it only while it listens or asks: until then it is in "⋯".
  const inMenu = place === 'bar' && v.viewport.width < 640;
  const tap = async (page: Page) => {
    if (!inMenu) return sw(page).click();
    await expect(sw(page)).toHaveCount(0);
    await page.getByRole('button', { name: w.more, exact: true }).click();
    await page.getByRole('menuitem', { name: w.mic }).click();
  };
  {
    const { context, page, scope } = await reach(browser, v, theme, lang, place);
    if (!inMenu) await expectSwitch(page, place, lang, false, `${combo} ${place}-off`);
    await check(page, v, combo, `${place}-off`);
    await tap(page);
    await expect(scope.getByRole('button', { name: w.allow })).toBeVisible();
    await expect(sw(page)).toHaveAttribute('data-state', 'asking');
    await expectSwitch(page, place, lang, false, `${combo} ${place}-asking-why`);
    await check(page, v, combo, `${place}-asking-why`);
    await scope.getByRole('button', { name: w.allow }).click();
    await expect(sw(page)).toHaveAttribute('data-state', 'on', { timeout: 10_000 });
    await expectSwitch(page, place, lang, true, `${combo} ${place}-on`);
    await check(page, v, combo, `${place}-on`);
    await sw(page).click();
    if (inMenu) await expect(sw(page)).toHaveCount(0);
    else await expect(sw(page)).toHaveAttribute('data-state', 'off');
    await context.close();
  }
  for (const [state, init] of [['asking-browser', ASKING], ['problem', REFUSED]] as const) {
    const { context, page, scope } = await reach(browser, v, theme, lang, place, init);
    await tap(page);
    await scope.getByRole('button', { name: w.allow }).click();
    await expect(sw(page)).toHaveAttribute('data-state', state === 'problem' ? 'problem' : 'asking', { timeout: 10_000 });
    if (state === 'problem') await expect(page.getByTestId(place === 'tuner' ? 'tuner-message' : 'mic-problem')).toBeVisible();
    await expectSwitch(page, place, lang, false, `${combo} ${place}-${state}`);
    await check(page, v, combo, `${place}-${state}`);
    await context.close();
  }
}

test.describe('the microphone switch: off, asking, on, a problem — in the top bar, in a check, in the tuner', () => {
  let browser: Browser;
  test.beforeAll(async () => {
    browser = await launchWithFakeMic(micFixture('design-mic-e2', [{ midi: 40, cents: -20, seconds: 2.4 }, { silence: 0.1 }]));
  });
  test.afterAll(async () => {
    await browser.close();
  });

  for (const v of VIEWPORTS) {
    for (const th of THEMES) {
      for (const place of ['bar', 'check', 'tuner'] as const) {
        const combo = `${v.name}-${th.name}`;
        test(`${combo}: ${place}`, async ({ baseURL }) => {
          base = baseURL!;
          test.setTimeout(180_000);
          await screens(browser, v, th.mode, combo, 'en', place);
        });
      }
    }
  }

  for (const lang of ['pt', 'es'] as const) {
    for (const v of [
      { name: 'phone320', viewport: { width: 320, height: 568 }, touch: true },
      { name: 'phone360', viewport: { width: 360, height: 740 }, touch: true },
    ]) {
      test(`${v.name}-${lang}: the switch's words fit and read in all three places`, async ({ baseURL }) => {
        base = baseURL!;
        test.setTimeout(300_000);
        for (const place of ['bar', 'check', 'tuner'] as const) await screens(browser, v, 'fermata', `${v.name}-day-${lang}`, lang, place);
      });
    }
  }
});


/**
 * The top bar in every view: the switch is offered only where a played note
 * can be used (Explore, and a check answered on the instrument, l1u3m4), and
 * from 640 px up it is in the bar there; below, in "⋯". The three names —
 * Home, Lessons, Explore — are what a learner steers by: they hold their
 * place from one view to the next. Measured at each width (the window resized
 * in place), on a touch screen up to 1024 px and with a mouse from 640 px.
 */
const WIDTHS = [320, 344, 360, 390, 393, 412, 430, 639, 640, 667, 744, 768, 820, 1023, 1024, 1200, 1440];
type Where = 'home' | 'explore' | 'learn' | 'drill' | 'check';
// The check last: a check left unfinished is restored by the next load.
const WHERE: Where[] = ['home', 'explore', 'learn', 'drill', 'check'];
const ADDRESS = { home: '/', explore: '/?chord=C', learn: '/?view=learn', drill: '/?view=drill', check: '/?lesson=l1u3m4' };
const SHOWN = { home: '.ft-lesson[data-step="home"]', explore: '.ft-board [data-midi]', learn: '#learn-panel', drill: '#drill-panel', check: '#learn-panel' };
const MORE_WORDS = {
  en: { search: 'Search', searchButton: 'Quick search, Command+K' },
  pt: { search: 'Pesquisar', searchButton: 'Pesquisa rápida, Command+K' },
  es: { search: 'Buscar', searchButton: 'Búsqueda rápida, Command+K' },
} as const;
const NO_MIC = () => {
  if (navigator.mediaDevices) Object.defineProperty(MediaDevices.prototype, 'getUserMedia', { configurable: true, value: undefined });
};

/** The top bar's three names and its controls, measured. */
const topBar = (page: Page) => page.evaluate(() => {
  const bar = document.querySelector('.app-topbar')!;
  const names = Array.from(bar.querySelectorAll<HTMLElement>('.ft-paths button'));
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const controls = Array.from(bar.querySelectorAll<HTMLElement>('button')).filter((b) => b.offsetParent !== null).map((b) => {
    const r = b.getBoundingClientRect();
    return { name: (b.getAttribute('aria-label') ?? b.textContent ?? '').trim().slice(0, 24), w: r1(r.width), h: r1(r.height) };
  });
  return {
    names: names.map((b) => r1(b.getBoundingClientRect().left)),
    whole: names.every((b) => b.scrollWidth <= b.clientWidth + 0.5),
    controls,
    pageScroll: document.documentElement.scrollWidth - innerWidth,
    barScroll: bar.scrollWidth - bar.clientWidth,
  };
});
type Bar = Awaited<ReturnType<typeof topBar>>;

async function barSession(browser: Browser, lang: Lang, touch: boolean, noMic = false) {
  const context = await browser.newContext({ baseURL: base, viewport: { width: touch ? 390 : 1440, height: 800 }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript((l) => {
    if (sessionStorage.getItem('__seeded')) return;
    localStorage.setItem('music-theory-app', JSON.stringify({ state: { themeMode: 'fermata', language: l, lastView: 'explore', instrument: 'piano' }, version: 6 }));
    sessionStorage.setItem('__seeded', '1');
  }, lang);
  if (noMic) await context.addInitScript(NO_MIC);
  return { context, page: await context.newPage() };
}

/** Into a view, from a fresh load. */
async function goTo(page: Page, lang: Lang, where: Where) {
  await page.goto(ADDRESS[where]);
  await expect(page.locator(SHOWN[where]).first()).toBeVisible({ timeout: 15_000 });
  if (where === 'check') {
    const start = page.getByRole('button', { name: WORDS[lang].checkStart });
    await expect(start).toBeAttached({ timeout: 15_000 });
    await start.scrollIntoViewIfNeeded();
    await start.click();
    await expect(page.getByTestId('focused-check')).toBeVisible();
  }
  await page.evaluate(() => document.fonts.ready);
}

/**
 * The window at a new width, and the bar settled there. Under reduced motion
 * every property is a 0.01 ms transition (index.css), so the padding and gap a
 * media query changes land a frame late, and later while the page is busy:
 * GitHub's build shard read the bar two frames and 150 ms after a check opened
 * at 1024 px was shrunk to 320 px and found its wide-screen padding and gap
 * still in force (the strip at 20 + 188 px), on the first attempt of every run
 * of pull request #71; the next read and the retry were right. Measured here
 * with the page's CPU slowed 20 times: that state lasts about 180 ms after
 * the new width arrives, then rights itself. So the wait is for the width to
 * have arrived and no transition to be running (5 s at most: then the read
 * goes ahead and says what it finds), and then the pause.
 */
async function resize(page: Page, width: number) {
  await page.setViewportSize({ width, height: 800 });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForFunction((w) => window.innerWidth === w && !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running'), width, { timeout: 5_000 }).catch(() => undefined);
  // Another width can ask for another weight, and until that font has come the
  // words are measured in the fallback, up to 33 px off (GitHub, pull request
  // #78: in every wrong pair one of the two reads said "fonts loading").
  await page.waitForFunction(() => document.fonts.status === 'loaded', undefined, { timeout: 15_000 }).catch(() => undefined);
  await page.waitForTimeout(150);
}

/** The bar measured in every view at every width. */
async function everywhere(browser: Browser, lang: Lang, touch: boolean, widths: number[]) {
  const { context, page } = await barSession(browser, lang, touch);
  const seen = {} as Record<Where, Record<number, Bar>>;
  for (const where of WHERE) {
    await goTo(page, lang, where);
    seen[where] = {};
    for (const width of widths) {
      await resize(page, width);
      seen[where][width] = await topBar(page);
    }
  }
  await context.close();
  return seen;
}
/** The three names stand where they stand in Explore. (In a check up to 380 px the sign beside "Home" gives its room to the switch: studio.css.) */
function expectStill(seen: Record<Where, Record<number, Bar>>, widths: number[], what: string) {
  for (const width of widths)
    for (const where of WHERE.filter((x) => x !== 'check' || width > 380))
      for (const [i, left] of seen[where][width].names.entries())
        expect.soft(Math.abs(left - seen.explore[width].names[i]), `${what} ${width}px: name ${i + 1} in ${where} (${left}) where it is in Explore (${seen.explore[width].names[i]})`).toBeLessThanOrEqual(3);
}

test.describe('the top bar in every view', () => {
  for (const lang of ['en', 'pt', 'es'] as const) {
    for (const touch of [true, false]) {
      test(`${lang}, ${touch ? 'touch up to 1024' : 'mouse from 640'} px: the switch where a played note can be used; the names whole, every control a full --tap, no sideways scroll; on a phone the names hold their place`, async ({ browser, baseURL }) => {
        base = baseURL!;
        test.setTimeout(240_000);
        const tap = touch ? 44 : 36;
        const widths = WIDTHS.filter((w) => (touch ? w <= 1024 : w >= 640));
        const seen = await everywhere(browser, lang, touch, widths);
        for (const where of WHERE)
          for (const width of widths) {
            const m = seen[where][width];
            const at = `${lang} ${width}px ${touch ? 'touch' : 'mouse'} ${where}`;
            const offered = where === 'check' || (where !== 'learn' && where !== 'drill' && width >= 640);
            expect.soft(m.controls.filter((c) => c.name === WORDS[lang].mic).length, `${at}: the switch`).toBe(offered ? 1 : 0);
            expect.soft(m.whole, `${at}: the names whole`).toBe(true);
            for (const c of m.controls) expect.soft(Math.min(c.w, c.h), `${at}: ${c.name} a full --tap (${tap} px)`).toBeGreaterThanOrEqual(tap);
            expect.soft(m.pageScroll, `${at}: no sideways scroll`).toBeLessThanOrEqual(0);
            expect.soft(m.barScroll, `${at}: the bar does not scroll`).toBeLessThanOrEqual(0);
          }
        if (touch) expectStill(seen, widths.filter((w) => w < 640), `${lang} touch`);
      });
    }
  }

  test('from 640 px up too, the three names hold their place from one view to the next', async ({ browser, baseURL }) => {
    base = baseURL!;
    test.setTimeout(240_000);
    for (const [lang, touch, widths] of [['en', true, [640, 768, 820, 1024]], ['es', false, [1024, 1200, 1440]]] as const)
      expectStill(await everywhere(browser, lang, touch, [...widths]), [...widths], `${lang} ${touch ? 'touch' : 'mouse'}`);
  });

  test('where no microphone can work there is no switch, in the bar or in "⋯"', async ({ browser, baseURL }) => {
    base = baseURL!;
    for (const touch of [true, false]) {
      const { context, page } = await barSession(browser, 'en', touch, true);
      await goTo(page, 'en', 'explore');
      await expect(page.getByTestId('mic-switch')).toHaveCount(0);
      await page.getByRole('button', { name: WORDS.en.more, exact: true }).click();
      await expect(page.getByRole('menuitem', { name: WORDS.en.tuner })).toBeVisible();
      await expect(page.getByRole('menuitem', { name: WORDS.en.mic })).toHaveCount(0);
      await context.close();
    }
  });

  for (const lang of ['en', 'pt', 'es'] as const) {
    test(`${lang}: "Search" is reachable in every view at 320, 390, 768 and 1440 px — by the magnifier or first in "⋯", never both, never neither — and it opens Quick Search`, async ({ browser, baseURL }) => {
      base = baseURL!;
      test.setTimeout(240_000);
      const w = MORE_WORDS[lang];
      for (const touch of [true, false]) {
        const { context, page } = await barSession(browser, lang, touch);
        for (const where of WHERE) {
          await goTo(page, lang, where);
          for (const width of touch ? [320, 390, 768] : [1440]) {
            await resize(page, width);
            const at = `${lang} ${width}px ${where}`;
            const magnifier = page.locator('.app-topbar').getByRole('button', { name: w.searchButton });
            const inBar = await magnifier.isVisible();
            await page.getByRole('button', { name: WORDS[lang].more, exact: true }).click();
            const items = await page.getByRole('menuitem').allTextContents();
            const inMenu = items.filter((i) => i === w.search).length;
            expect.soft(Number(inBar) + inMenu, `${at}: Search once (bar ${inBar}, menu ${JSON.stringify(items)})`).toBe(1);
            if (inMenu) expect.soft(items[0], `${at}: Search first in "⋯"`).toBe(w.search);
            if (!inBar && !inMenu) {
              // Neither (already failed above): nothing to open here.
              await page.keyboard.press('Escape');
              continue;
            }
            if (inMenu) await page.getByRole('menuitem', { name: w.search }).click();
            else {
              await page.keyboard.press('Escape');
              await magnifier.click();
            }
            // Named in the learner's language since the 2026-11-18 audit (A13 / A14).
            const dialog = page.getByRole('dialog', { name: { en: 'Quick search', pt: 'Pesquisa rápida', es: 'Búsqueda rápida' }[lang] });
            await expect(dialog, `${at}: Quick Search opens`).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(dialog).toHaveCount(0);
          }
        }
        await context.close();
      }
    });
  }
});
