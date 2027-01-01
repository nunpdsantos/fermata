import { test, expect, type Browser, type Locator, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import {
  PHONE, LAPTOP, type View, type Lang, LOCALE,
  freshBrowser, seededBrowser, savedState, neckDrawn,
} from './helpers/wave1';
import { L1_UNITS } from '../src/core/constants/curriculumL1';
import { EMPTY_BROWSER } from './helpers/welcome';
import { goTo, openPractice } from './helpers/places';
import { allTools } from './helpers/studioLessons';
import { sinceClassic } from '../src/state/__tests__/fixtures/sinceClassic';

/**
 * The seams between wave 2's four branches (integration, 2026-11-10), each
 * proved in a real browser; the branches' own specs prove each part alone.
 *   1. a lesson opens the progression         6. the Quiz's table ↔ the real lessons
 *   2. one name for it                        7. (saved fields: unit, wave2Fields.test)
 *   3. the capo, panel ↔ neck ↔ link          8. a first visit by ?prog=
 *   4. tunings: capo ideas in another one    10. the owner
 *   5. the word "capo" ↔ the glossary
 * (9 was Classic's start screen and tour, which left the app in December 2026.)
 * The sound of the loop with a capo is proved in src/__tests__/wave2CapoLoop.test.ts
 * (what is handed to the audio clock), the panel ↔ neck naming for every
 * chord of every preset in wave2Seams.test.ts, tunings in wave2Tunings.test.tsx.
 * Nothing here imports the app's modules in the page, so it runs on the dev
 * server and on the production build alike.
 */

const chipNames = (page: Page) => page.locator('[data-testid="progression-chips"] .prog-chip-name').allTextContents();
/** The chords in a row on Explore's progression page, and the way into their editor. */
const song = (page: Page) => page.locator('.ft-song button');
const inARow = (names: readonly string[]) => [...names, '＋'];
async function editChords(page: Page) {
  await page.getByRole('button', { name: 'Edit progression', exact: true }).click();
  await expect(page.getByTestId('progression-panel')).toBeVisible();
}
// Read lazily: the owner's test also runs (to record) on wave2/base, which has no tracks.
const unit = (id: string) => L1_UNITS.find((u) => u.id === id)!;
const CHORDS = { get modules() { return unit('u35').modules; } };

/** The Try This of a lesson whose query is this chord list. */
const tryThisWith = (page: Page, names: string[]) =>
  page.getByTestId('inline-try-this').filter({ has: page.getByTestId('try-this-chords').filter({ hasText: names.join('') }) }).first();
/** It stands under the card, beside "Read more". */
const openInExplore = (tryThis: Locator) => tryThis.locator('..').getByRole('button', { name: 'Open in Explore' });

const allStorage = (page: Page) => page.evaluate(() => {
  const out: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; out[k] = localStorage.getItem(k)!; }
  return out;
});

// ─── 1 + 2. A lesson opens the progression; one name for it ────────────────
test.describe('1. a lesson opens the progression', () => {
  const firstList = () => CHORDS.modules[0].concepts.find((c) => c.tryThisQuery.startsWith('chords:'))!.tryThisQuery.slice('chords:'.length).trim().split(/\s+/);

  for (const v of [PHONE, LAPTOP]) {
    test(`${v.name}: "Open in Explore" on a chord list in lesson 1 opens Explore on exactly those chords (the learner has none)`, async ({ browser }) => {
      const { context, page } = await seededBrowser(browser, v, { language: 'en', instrument: 'piano' });
      await page.goto('/?lesson=l1u35m1');
      await expect(page.getByRole('heading', { level: 1, name: CHORDS.modules[0].title })).toBeVisible({ timeout: 15_000 });
      const first = firstList();
      expect(first).toEqual(['G', 'C', 'D', 'Em']);
      const block = tryThisWith(page, first);
      await block.scrollIntoViewIfNeeded();
      await openInExplore(block).click();
      await expect(song(page)).toHaveText(inARow(first), { timeout: 15_000 });
      await expect(page.getByTestId('progression-offer')).toHaveCount(0);
      expect((await savedState(page)).progression).toEqual({ chords: first, bpm: 90, beats: 4 });
      await context.close();
    });
  }

  test('laptop: a learner with chords of their own is OFFERED the lesson\'s, never replaced; "Keep mine" keeps them', async ({ browser }) => {
    const mine = { chords: ['A', 'E'], bpm: 70, beats: 2 };
    const { context, page } = await seededBrowser(browser, LAPTOP, { language: 'en', instrument: 'piano', progression: mine });
    await page.goto('/?lesson=l1u35m1');
    await expect(page.getByRole('heading', { level: 1, name: CHORDS.modules[0].title })).toBeVisible({ timeout: 15_000 });
    await openInExplore(tryThisWith(page, firstList())).click();
    const offer = page.getByTestId('progression-offer');
    await expect(offer).toBeVisible({ timeout: 15_000 });
    await expect(offer).toContainText('These chords are ready to use: G, C, D, Em.');
    expect(await chipNames(page)).toEqual(['A', 'E']);
    expect((await savedState(page)).progression).toEqual(mine);
    await offer.getByRole('button', { name: 'Keep mine' }).click();
    await expect(offer).toHaveCount(0);
    expect(await chipNames(page)).toEqual(['A', 'E']);
    expect((await savedState(page)).progression).toEqual(mine);
    await context.close();
  });

  for (const lang of ['en', 'pt', 'es'] as const) {
    test(`${lang}: the chords track's closing card opens what the learner has, and both name it the same way (seam 2)`, async ({ browser }) => {
      const NAME = { en: 'Progressions', pt: 'Progressões', es: 'Progresiones' }[lang];
      const mine = { chords: ['D', 'A', 'Bm', 'G'], bpm: 90, beats: 4 };
      const { context, page } = await seededBrowser(browser, LAPTOP, { language: lang, instrument: 'piano', progression: mine }, {}, { lang });
      await page.goto('/?lesson=l1u35m10');
      const ending = page.getByTestId('track-ending');
      await expect(ending).toBeAttached({ timeout: 15_000 });
      await ending.scrollIntoViewIfNeeded();
      const go = ending.getByRole('button').first();
      await expect(go).toContainText(NAME);
      await go.click();
      await expect(song(page)).toHaveText(inARow(mine.chords), { timeout: 15_000 });
      await expect(page.locator('.ft-topics button[aria-pressed="true"]')).toHaveText(NAME);
      await expect(page.getByTestId('progression-offer')).toHaveCount(0);
      expect((await savedState(page)).progression).toEqual(mine);
      await context.close();
    });
  }

  test('the closing card with nothing saved: Explore opens on its example, kept as the app\'s own and not as theirs', async ({ browser }) => {
    const { context, page } = await seededBrowser(browser, LAPTOP, { language: 'en', instrument: 'piano' });
    await page.goto('/?lesson=l1u35m10');
    const ending = page.getByTestId('track-ending');
    await expect(ending).toBeAttached({ timeout: 15_000 });
    await ending.scrollIntoViewIfNeeded();
    await ending.getByRole('button', { name: 'Loop your own songs in Progressions' }).click();
    await expect(song(page)).toHaveText(inARow(['C', 'G', 'Am', 'F']), { timeout: 15_000 });
    // "made" is what gives way, without a question, to the next chords that a lesson or a link brings.
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fermatina.studio.navigation.v1')!).made)).toBe('C G Am F');
    await context.close();
  });
});

// ─── 3. The capo, end to end ───────────────────────────────────────────────
test.describe('3. the capo: panel ↔ neck ↔ link', () => {
  const KEY_BB = { selectedKey: { natural: 'B', accidental: 'b' }, selectedScale: 'major' };
  const nut = (page: Page) => page.locator('.ft-guitar .ft-open').first();

  for (const v of [PHONE, LAPTOP]) {
    test(`${v.name}: a capo idea sets the capo; the neck begins at it; "No capo" clears both`, async ({ browser }) => {
      test.setTimeout(90_000);
      const { context, page } = await seededBrowser(browser, v, { language: 'en', instrument: 'guitar', ...KEY_BB, progression: { chords: ['Bb', 'Eb', 'F'], bpm: 200, beats: 2 } });
      await page.goto('/');
      await allTools(page, 'progressions');
      await expect(page.locator('.ft-guitar')).toBeVisible();
      await expect(page.locator('.ft-guitar')).not.toContainText('Capo');
      await editChords(page);
      await page.getByRole('radio', { name: 'Fret 3: G, C, D' }).click();
      await expect(page.getByTestId('progression-capo-now')).toHaveText('Capo on fret 3: play G, C, D.');
      expect((await savedState(page)).capoFret).toBe(3);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('progression-panel')).toHaveCount(0);
      // The neck: the capo where the nut would be.
      await expect(nut(page)).toHaveText('Capo 3');
      // "No capo": gone from the panel, the neck and the save.
      await editChords(page);
      await page.getByRole('radio', { name: 'No capo' }).click();
      await expect(page.getByTestId('progression-capo-now')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('progression-panel')).toHaveCount(0);
      await expect(page.locator('.ft-guitar')).not.toContainText('Capo');
      expect(await savedState(page)).not.toHaveProperty('capoFret');
      await context.close();
    });
  }

  test('laptop: a link with ?prog=…&capo=3 shows the same: the capo on the neck, the panel\'s line', async ({ browser }) => {
    const { context, page } = await seededBrowser(browser, LAPTOP, { language: 'en', instrument: 'piano' });
    await page.goto('/?key=Bb&scale=major&inst=guitar&prog=Bb,Eb,F&capo=3');
    await expect(song(page)).toHaveText(inARow(['B♭', 'E♭', 'F']), { timeout: 15_000 });
    await expect(nut(page)).toHaveText('Capo 3');
    await editChords(page);
    await expect(page.getByTestId('progression-capo-now')).toHaveText('Capo on fret 3: play G, C, D.');
    expect(new URL(page.url()).search).toBe('');
    await context.close();
  });
});

// ─── 4. Tunings ────────────────────────────────────────────────────────────
test('4. Drop D: the panel says capo ideas need standard tuning, and offers none', async ({ browser }) => {
  const { context, page } = await seededBrowser(browser, LAPTOP, {
    language: 'en', instrument: 'guitar', guitarTuningId: 'drop-d', capoFret: 3,
    selectedKey: { natural: 'B', accidental: 'b' }, selectedScale: 'major', progression: { chords: ['Bb', 'Eb', 'F'], bpm: 90, beats: 4 },
  });
  await page.goto('/');
  await allTools(page, 'progressions');
  await editChords(page);
  await expect(page.getByTestId('progression-capo-standard')).toHaveText("Capo ideas need standard tuning: Fermatina's chord shapes are for standard tuning only.");
  await expect(page.getByRole('radiogroup', { name: 'Capo ideas, for shapes with open strings' })).toHaveCount(0);
  await expect(page.getByTestId('progression-capo-now')).toHaveCount(0);
  await context.close();
});

// ─── 5. The word "capo" ────────────────────────────────────────────────────
test.describe('5. the word "capo": listed in Settings and on the practice note; its entry opens', () => {
  for (const v of [PHONE, LAPTOP]) {
    test(`${v.name}`, async ({ browser }) => {
      test.setTimeout(90_000);
      const { context, page } = await seededBrowser(browser, v, {
        language: 'en', instrument: 'guitar', capoFret: 3, selectedKey: { natural: 'B', accidental: 'b' }, selectedScale: 'major',
      });
      await page.goto('/');
      const words = async (scope: Locator) => {
        await scope.getByTestId('words-open').first().click();
        const sheet = page.getByTestId('glossary-sheet');
        await expect(sheet).toBeVisible();
        return sheet;
      };
      // Settings → Guitar neck (the sheet's own list).
      await page.getByRole('button', { name: /^More/ }).click();
      await page.getByRole('menuitem', { name: 'Settings' }).click();
      const settings = page.getByRole('dialog', { name: 'Settings' });
      await settings.getByTestId('capo-setting').scrollIntoViewIfNeeded();
      let sheet = await words(settings.getByTestId('capo-setting'));
      await expect(sheet.locator('[data-word]')).toHaveCount(1);
      await expect(sheet.locator('[data-word="capo"]')).toHaveCount(1);
      await sheet.locator('[data-word="capo"] button').click();
      await expect(sheet.locator('[data-word="capo"]')).toContainText('G shapes with a capo on fret 2 sound in A');
      await expect(sheet.locator('[data-word="capo"]')).toContainText('A clamp across all the strings at one fret.');
      await page.keyboard.press('Escape');
      await expect(sheet).toBeHidden();
      await settings.getByRole('button', { name: 'Close', exact: true }).click();
      await expect(settings).toBeHidden();
      // The practice sheet's note.
      await openPractice(page);
      const practice = page.getByRole('dialog').filter({ has: page.getByTestId('practice-capo-note') });
      await expect(practice.getByTestId('practice-capo-note')).toBeVisible({ timeout: 15_000 });
      sheet = await words(practice);
      await expect(sheet.locator('[data-word="capo"]')).toHaveCount(1);
      await context.close();
    });
  }
});

// ─── 6. The Quiz's table meets the real lessons ────────────────────────────
test.describe('6. the Quiz: "Open it now" opens the lesson it names; so do the mastery map\'s captions', () => {
  const TITLES: Record<Lang, { lesson: string; first: string; follows: string; open: string }> = {
    en: { lesson: 'The major scale', first: 'Go up a whole step', follows: 'It follows your lessons', open: 'Open it now' },
    pt: { lesson: 'A escala maior', first: 'Sobe um tom', follows: 'Segue as tuas aulas', open: 'Abri-la já' },
    es: { lesson: 'La escala mayor', first: 'Sube un tono', follows: 'Sigue tus lecciones', open: 'Abrirla ya' },
  };
  const QUOTE: Record<Lang, (s: string) => string> = { en: (s) => `“${s}”`, pt: (s) => `«${s}»`, es: (s) => `«${s}»` };

  for (const lang of ['en', 'pt', 'es'] as const) {
    test(`${lang}: the intro names the lesson that opens the first questions, and opens it`, async ({ browser }) => {
      const w = TITLES[lang];
      const { context, page } = await seededBrowser(browser, PHONE, { lastView: 'drill', language: lang, learnerProfile: 'new' }, {}, { lang });
      await page.goto('/');
      const intro = page.locator('#drill-panel').getByTestId('drill-intro');
      await expect(intro).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId('drill-follow-lead')).toContainText(w.follows);
      await expect(page.getByTestId('drill-follow-empty')).toContainText(QUOTE[lang](w.lesson));
      await page.getByRole('button', { name: w.open }).click();
      await expect(page.locator('.ft-lesson').getByRole('heading', { level: 1, name: w.first })).toBeVisible({ timeout: 15_000 });
      await context.close();
    });
  }

  test('en laptop: a locked topic on the mastery map opens its theory lesson', async ({ browser }) => {
    const { context, page } = await seededBrowser(browser, LAPTOP, { lastView: 'drill', language: 'en', learnerProfile: 'new' });
    await page.goto('/');
    const panel = page.locator('#drill-panel');
    await expect(panel.getByTestId('drill-intro')).toBeVisible({ timeout: 15_000 });
    await panel.getByRole('button', { name: 'Choose topics myself' }).click();
    await panel.getByRole('button', { name: /^Choose topics$/ }).click();
    await panel.getByTestId('drill-follow-switch').click();
    await panel.getByRole('button', { name: /Mastery map/ }).click();
    await panel.getByRole('button', { name: 'Unlocks with “Scale Degree Names and Functions”' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Scale Degree Names and Functions' })).toBeVisible({ timeout: 15_000 });
    await context.close();
  });
});

// ─── 8. A first visit by link ──────────────────────────────────────────────
test('8. ?prog=G,D,Em,C in a new browser: the welcome steps aside, Explore opens on the chords, no profile is saved; the next visit opens where it was left', async ({ browser }) => {
  const { context, page } = await freshBrowser(browser, PHONE);
  await page.goto('/?prog=G,D,Em,C');
  await expect(song(page)).toHaveText(inARow(['G', 'D', 'Em', 'C']), { timeout: 15_000 });
  expect(new URL(page.url()).search).toBe('');
  expect(Object.keys(await allStorage(page)).sort()).toEqual(['fermata-welcome-v1', 'fermatina.studio.navigation.v1', 'music-theory-app']);
  expect((await allStorage(page))['fermata-welcome-v1']).toBe('pending');
  const s = await savedState(page);
  for (const k of ['learnerProfile', 'showSolfege']) expect(s).not.toHaveProperty(k);
  await page.goto('/');
  await expect(song(page)).toHaveText(inARow(['G', 'D', 'Em', 'C']), { timeout: 15_000 });
  await context.close();
});

// ─── 10. The owner ─────────────────────────────────────────────────────────
/**
 * His save as production holds it (the frozen v6 fixture: B♭ Dorian, guitar
 * in Drop D, Portuguese, Learn last, no profile, no neck fields, no welcome
 * flag) and months of progress, a Drill history with a session under way,
 * fingerings and Learn's empty session record. What he SEES in the theory
 * lessons and in the Quiz is compared with what wave2/base (main + three
 * contract files) showed the same save: `e2e/fixtures/wave2-owner-main.json`,
 * recorded there (visible text per screen). It may differ only by what is
 * named below. (Its pixel positions and its Explore were Classic's, gone from
 * the app in December 2026.)
 */
const OWNER_FIXTURE = 'e2e/fixtures/wave2-owner-main.json';
/** A store as the app writes it (compact JSON): the fixtures on disk are pretty-printed. */
const asSaved = (path: string) => JSON.stringify(JSON.parse(fs.readFileSync(path, 'utf8')));
const ownerSave = () => asSaved('src/state/__tests__/fixtures/settings-v6-before-start.json');
function ownerStores(): Record<string, string> {
  const done = [
    'l1u1m1', 'l1u1m2', 'l1u1m3', 'l1u2m1', 'l1u2m2', 'l1u3m1', 'l1u3m2', 'l1u3m3', 'l1u4m1', 'l1u4m2',
    'l2u4m1', 'l2u4m2', 'l2u5m1',
  ];
  const FAR = 4102444800000; // 2100-01-01: no review falls due while the test runs
  return {
    'music-theory-app': ownerSave(),
    'music-theory-progress': JSON.stringify({ state: { progress: {
      completedModules: done,
      moduleProgress: { l2u5m2: ['t1'] },
      exerciseResults: Object.fromEntries(done.map((id) => [id, { scores: {}, totalAttempts: 2, lastAttemptAt: 1793500000000, passed: true }])),
      reviewSchedules: Object.fromEntries(done.map((id, i) => [id, { completedAt: 1790000000000 + i, nextReviewAt: FAR, intervalLevel: 3, reviewCount: 3, lastReviewedAt: 1793000000000 }])),
    } }, version: 7 }),
    'fermata-drill-v1': asSaved('src/state/__tests__/fixtures/drill-v3-before-reading.json'),
    'fermata-fingering-v1': JSON.stringify({ state: { overrides: {}, labelMode: 'degree' }, version: 1 }),
    'fermata-learn-session-v1': JSON.stringify({ state: { screen: null, check: null }, version: 1 }),
  };
}

async function ownerBrowser(browser: Browser, v: View) {
  const context = await browser.newContext({
    viewport: v.viewport, isMobile: v.touch, hasTouch: v.touch, reducedMotion: 'reduce',
    serviceWorkers: 'block', locale: LOCALE.pt, storageState: EMPTY_BROWSER,
  });
  await context.addInitScript((stores) => {
    if (sessionStorage.getItem('__owner')) return;
    localStorage.clear();
    for (const [k, val] of Object.entries(stores)) localStorage.setItem(k, val);
    sessionStorage.setItem('__owner', '1');
  }, ownerStores());
  return { context, page: await context.newPage() };
}

/** Visible text under `root`, in document order, leaving out `exclude` and the live clock. */
const visibleText = (page: Page, root: string, exclude: string[] = []) => page.evaluate(([root, exclude]) => {
  const r = document.querySelector(root);
  if (!r) return null;
  const out: string[] = [];
  const walker = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement!;
    const t = (n.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!t || exclude.some((s) => el.closest(s))) continue;
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    out.push(t.replace(/\b\d+(\.\d)?\s?s\b/g, '#s'));
  }
  return out;
}, [root, exclude] as const);

const rectsOf = (page: Page, selector: string, exclude: string) => page.locator(selector).evaluateAll((els, ex) =>
  els.filter((e) => !e.closest(ex)).map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.height), (e.textContent ?? '').slice(0, 40)]; }), exclude);

type Rect = [number, number, string];
interface OwnerView { learn: string[]; learnButtons: Rect[]; level1: string[]; drill: string[] }

async function ownerSession(page: Page): Promise<OwnerView> {
  await page.goto('/');
  // The theory lessons (his last view): the overview.
  const learn = page.locator('#learn-panel');
  await expect(learn.locator('button').filter({ hasText: 'Fundamentos' }).first()).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(800);
  const view: Partial<OwnerView> = {};
  view.learn = (await visibleText(page, '#learn-panel', ['[data-testid="tracks-other"]']))!;
  view.learnButtons = await rectsOf(page, '#learn-panel button', '[data-testid="tracks-other"]') as Rect[];
  // Level 1.
  await learn.locator('button').filter({ hasText: 'Fundamentos' }).first().click();
  await page.waitForTimeout(800);
  view.level1 = (await visibleText(page, '#learn-panel'))!;
  // Home, the lessons, and his scale in Explore.
  await goTo(page, 'home');
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'home');
  await goTo(page, 'lessons');
  await expect(page.locator('.ft-front')).toHaveAttribute('data-step', 'path');
  await allTools(page, 'scales');
  await expect(page.getByTestId('studio-title')).toContainText('B♭ dórico');
  await expect(page.locator('.ft-guitar')).toBeVisible();
  await page.waitForTimeout(500);
  // Drill.
  await goTo(page, 'drill');
  await expect(page.locator('#drill-panel')).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1000);
  view.drill = (await visibleText(page, '#drill-panel'))!;
  // Back to where he was.
  await goTo(page, 'learn');
  await expect(learn).toBeVisible();
  await page.waitForTimeout(500);
  return view as OwnerView;
}

for (const v of [PHONE, LAPTOP]) {
  test(`10. the owner (${v.name}): the theory lessons and the Quiz as they were, plus only the named additions; his whole save byte for byte`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { context, page } = await ownerBrowser(browser, v);
    const before = ownerStores();
    const seen = await ownerSession(page);
    const after = await allStorage(page);
    const main = JSON.parse(fs.readFileSync(OWNER_FIXTURE, 'utf8'))[v.name] as OwnerView;

    // The overview, below its new heading: the same words. (The review queue counts months from
    // today, so the number falls as they pass: the words are compared, not the count.)
    const undated = (words: string[]) => words.map((x) => x.replace(/daqui a \d+ meses/, 'daqui a N meses'));
    // (Since release 53 the card that goes on is there at once, from the static index: it no longer names the unit.)
    const renamed = (words: string[]) => words.map((x) => (x === 'Continuar' ? 'Continuar a teoria' : x === 'Aprender' ? 'Teoria' : x.replace('Nível 2 · Escalas menores e relações entre tonalidades · ', 'Nível 2 · ')));
    expect(undated(seen.learn)).toEqual([
      '‹', 'Voltar', 'Biblioteca de teoria', 'Lições para ler a par do curso, por qualquer ordem. Contam-se à parte.', '13 de 118 lições principais de teoria',
      ...undated(renamed(main.learn.slice(3))),
    ]);
    // Every button, in the same order, after "Voltar" and the card that goes on.
    expect(seen.learnButtons.map((b) => b[2]).slice(2)).toEqual(main.learnButtons.map((b) => b[2]).slice(1));
    // Level 1: as on main (its counts included).
    expect(seen.level1).toEqual(renamed(main.level1));
    // The Quiz: as on main, no "follows" wording, below the way back and its heading (on a phone the way back
    // stands on the counter's line, after the heading).
    expect(seen.drill).toEqual([...(v === PHONE ? ['Quiz', '‹', 'Voltar'] : ['‹', 'Voltar', 'Quiz']), ...main.drill.map((x) => x.replace(/^— (?!é )/, '— é '))]);
    expect(seen.drill.join(' ')).not.toMatch(/segue as tuas aulas|Seguir as minhas aulas|Follow my lessons/);
    // Not greeted as somebody new; his neck; no capo.
    await expect(page.locator('.ft-front')).toHaveCount(0);
    expect(await neckDrawn(page)).toEqual({ strings: [6, 5, 4, 3, 2, 1], nut: 'right' });

    // The two track cards stand below the level grid and move nothing above them: every button
    // of the overview is exactly where it is with the cards taken out of the page.
    await page.goto('/?view=learn');
    const other = page.getByTestId('tracks-other');
    await expect(other).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('tracks-start-here')).toHaveCount(0);
    await expect(other.getByTestId('track-card-sound')).toBeVisible();
    await expect(other.getByTestId('track-card-chords')).toBeVisible();
    await page.waitForTimeout(300);
    const buttons = async () => await rectsOf(page, '#learn-panel button', '[data-testid="tracks-other"]') as Rect[];
    const withCards = await buttons();
    await other.evaluate((el) => { (el as HTMLElement).style.display = 'none'; });
    const withoutCards = await buttons();
    await other.evaluate((el) => { (el as HTMLElement).style.display = ''; });
    expect(withCards.length).toBe(main.learnButtons.length + 1);
    expect(withCards).toEqual(withoutCards);
    const lastLevel = withCards.reduce((m, [top, h]) => Math.max(m, top + h), 0);
    expect((await other.boundingBox())!.y).toBeGreaterThanOrEqual(lastLevel);

    // His whole save, every store, byte for byte, after a session through every view — but for the
    // choices that belonged to Classic's screens; beside it, only the course's own stores.
    expect(Object.fromEntries(Object.entries(after).filter(([k]) => !k.startsWith('fermatina.studio.')))).toEqual({ ...before, 'music-theory-app': sinceClassic(before['music-theory-app']) });
    await context.close();
  });
}
