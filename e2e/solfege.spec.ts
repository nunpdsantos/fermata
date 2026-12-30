import { test, expect, type Browser, type Locator, type Page } from '@playwright/test';
import fs from 'node:fs';
import { auditPage, type AuditResult } from './helpers/designAudit';
import { allTools } from './helpers/studioLessons';

/**
 * "Notes as Dó, Ré, Mi" (wave 1, stream E). With the setting on, in PT and
 * ES: a tool of Explore names its scale with the letter AND the fixed-do name,
 * and the instrument's keys say the fixed-do names; a theory lesson writes
 * both under its Try This. Each passes the design audit (no text under 12 px,
 * no small targets, contrast, no sideways scroll, nothing cut off) plus a
 * check that no name leaves its key or meets another. With it off there are
 * letters only. Screenshots: SOLFEGE_SHOTS=<dir>.
 */

const SHOTS = process.env.SOLFEGE_SHOTS;
type Lang = 'pt' | 'es';
const PHONES = [
  { name: '390', viewport: { width: 390, height: 844 }, touch: true, theme: 'fermata' },
  { name: '390', viewport: { width: 390, height: 844 }, touch: true, theme: 'fermata-night' },
  { name: '320', viewport: { width: 320, height: 640 }, touch: true, theme: 'fermata' },
] as const;
const WIDER = [
  { name: '1440x900', viewport: { width: 1440, height: 900 }, touch: false, theme: 'fermata' },
  { name: '1440x900', viewport: { width: 1440, height: 900 }, touch: false, theme: 'fermata-night' },
  { name: '844x390', viewport: { width: 844, height: 390 }, touch: true, theme: 'fermata' },
  { name: '820x1180', viewport: { width: 820, height: 1180 }, touch: true, theme: 'fermata' },
] as const;

function seed(lang: Lang, showSolfege: boolean | undefined, theme: 'fermata' | 'fermata-night' = 'fermata', instrument = 'piano') {
  const state: Record<string, unknown> = {
    themeMode: theme, language: lang, lastView: 'explore', instrument,
    selectedKey: { natural: 'D', accidental: '' }, selectedScale: 'major',
  };
  if (showSolfege !== undefined) state.showSolfege = showSolfege;
  return JSON.stringify({ state, version: 6 });
}

async function open(browser: Browser, viewport: { width: number; height: number }, blob: string, touch = true) {
  const context = await browser.newContext({ viewport, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
  await context.addInitScript((b) => {
    if (sessionStorage.getItem('__seeded')) return;
    localStorage.setItem('music-theory-app', b);
    sessionStorage.setItem('__seeded', '1');
  }, blob);
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.ft-frame')).toBeVisible({ timeout: 15_000 });
  return { context, page };
}

function expectClean(r: AuditResult, where: string) {
  const fmt = (xs: unknown[]) => JSON.stringify(xs.slice(0, 5), null, 1);
  expect.soft(r.textNodes, `${where}: audited no text`).toBeGreaterThan(5);
  expect.soft(r.fontViolations, `${where}: text below 12 px ${fmt(r.fontViolations)}`).toEqual([]);
  expect.soft(r.tapViolations, `${where}: small tap targets ${fmt(r.tapViolations)}`).toEqual([]);
  expect.soft(r.contrastViolations, `${where}: low contrast ${fmt(r.contrastViolations)}`).toEqual([]);
  expect.soft(r.hScroll.scrollWidth, `${where}: sideways page scroll`).toBeLessThanOrEqual(r.hScroll.clientWidth + 1);
  expect.soft(r.clipViolations, `${where}: text cut off ${fmt(r.clipViolations)}`).toEqual([]);
}

/** The names that leave their own key, fret or box, or meet another name. */
const misplaced = (names: Locator) => names.evaluateAll((els) => {
  const drawn = els.filter((e) => e.textContent?.trim() && e.checkVisibility({ checkOpacity: true })).map((e) => {
    const range = document.createRange();
    range.selectNodeContents(e);
    return { text: e.textContent!, box: range.getBoundingClientRect(), key: (e.closest('[data-midi]') ?? e).getBoundingClientRect() };
  });
  const out = drawn.filter((d) => d.box.left < d.key.left - 0.5 || d.box.right > d.key.right + 0.5).map((d) => `${d.text}: outside its key`);
  drawn.forEach((a, i) => drawn.slice(i + 1).forEach((b) => {
    if (a.box.left < b.box.right - 0.5 && b.box.left < a.box.right - 0.5 && a.box.top < b.box.bottom - 0.5 && b.box.top < a.box.bottom - 0.5) out.push(`${a.text} meets ${b.text}`);
  }));
  return out;
});

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

const EXPECT = {
  pt: { title: 'D (Ré) maior', plain: 'D maior', keys: ['Ré', 'Mi', 'Fá♯', 'Sol', 'Lá', 'Si', 'Dó♯', 'Ré'], lesson: 'As sete letras', names: 'A (Lá)B (Si)C (Dó)D (Ré)E (Mi)F (Fá)G (Sol)A (Lá)' },
  es: { title: 'D (Re) mayor', plain: 'D mayor', keys: ['Re', 'Mi', 'Fa♯', 'Sol', 'La', 'Si', 'Do♯', 'Re'], lesson: 'Las siete letras', names: 'A (La)B (Si)C (Do)D (Re)E (Mi)F (Fa)G (Sol)A (La)' },
} as const;
const LETTERS = ['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯', 'D'];

/** The names on the notes of the scale, from the lowest. */
const chosen = (page: Page) => page.locator('.ft-board [data-chosen]').evaluateAll((els) =>
  els.sort((a, b) => Number(a.getAttribute('data-midi')) - Number(b.getAttribute('data-midi'))).map((e) => e.textContent?.trim() ?? ''));

for (const lang of ['pt', 'es'] as const) {
  for (const v of lang === 'pt' ? [...PHONES, ...WIDER] : PHONES) {
    const tone = v.theme === 'fermata' ? 'day' : 'night';
    for (const instrument of ['piano', 'guitar'] as const) {
      test(`${lang} ${v.name} ${tone} ${instrument}: with the setting on, a scale in Explore shows both names and passes the design audit`, async ({ browser }) => {
        const { context, page } = await open(browser, v.viewport, seed(lang, true, v.theme, instrument), v.touch);
        await allTools(page, 'scales');
        await expect(page.getByTestId('studio-title')).toHaveText(`${EXPECT[lang].title}⌄`);
        await expect.poll(() => chosen(page)).toEqual(EXPECT[lang].keys);
        await page.waitForTimeout(500);
        // The eight notes on a phone's staff are tall and 38 px wide, with the
        // setting off too: they share its width, as the keys share the piano's.
        expectClean(await auditPage(page, { minFontPx: 12, minTapPx: v.touch ? 44 : 36, tapExempt: '[data-score]' }), `${lang} ${v.name} ${instrument}`);
        expect(await misplaced(page.locator('.ft-board [data-midi] span'))).toEqual([]);
        await shot(page, `solfege-on-${lang}-${v.name}-${instrument}-${tone}`);
        await context.close();
      });
    }
  }

  for (const v of PHONES) {
    const tone = v.theme === 'fermata' ? 'day' : 'night';
    test(`${lang} ${v.name} px ${tone}: with the setting on, a theory lesson writes both names under its Try This`, async ({ browser }) => {
      const { context, page } = await open(browser, v.viewport, seed(lang, true, v.theme));
      await page.goto('/?lesson=l1u34m2');
      await expect(page.getByRole('heading', { level: 1, name: EXPECT[lang].lesson })).toBeVisible({ timeout: 15_000 });
      const names = page.getByTestId('try-this-names').first();
      await expect(names).toHaveText(EXPECT[lang].names);
      await names.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      expectClean(await auditPage(page, { minFontPx: 12, minTapPx: 44 }), `${lang} ${v.name} lesson`);
      await shot(page, `solfege-on-${lang}-${v.name}-lesson-${tone}`);
      await context.close();
    });
  }

  test(`${lang}: off, as it is until asked for, there are letters only`, async ({ browser }) => {
    for (const setting of [undefined, false]) {
      const { context, page } = await open(browser, PHONES[0].viewport, seed(lang, setting));
      await allTools(page, 'scales');
      await expect(page.getByTestId('studio-title')).toHaveText(`${EXPECT[lang].plain}⌄`);
      await expect.poll(() => chosen(page)).toEqual(LETTERS);
      await page.goto('/?lesson=l1u34m2');
      await expect(page.getByTestId('try-this-names').first()).toHaveText('ABCDEFGA', { timeout: 15_000 });
      await context.close();
    }
  });
}

test('pt: the setting in Settings → Language (on, off), and not offered in English', async ({ browser }) => {
  const { context, page } = await open(browser, PHONES[0].viewport, seed('pt', undefined));
  await page.getByTestId('app-menu').getByRole('button').first().click();
  await page.getByRole('menuitem', { name: 'Definições' }).click();
  const chip = page.getByRole('button', { name: 'Notas em Dó, Ré, Mi' });
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByTestId('solfege-setting')).toContainText('(C = Dó)');
  await shot(page, 'solfege-settings-pt-390-day');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  expectClean(await auditPage(page, { minFontPx: 12, minTapPx: 44 }), 'pt settings');
  await shot(page, 'solfege-settings-pt-390-on-day');
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByTestId('solfege-setting')).toHaveCount(0);
  await context.close();
});
