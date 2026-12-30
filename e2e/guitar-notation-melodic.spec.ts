import { test, expect, type Page } from '@playwright/test';
import { auditPage } from './helpers/designAudit';
import { allTools } from './helpers/studioLessons';

const labels = {
  en: { modules: ['Guitar Notation: Clef and Strings', 'Guitar Notation: The Two Hands', 'Guitar Notation: Positions and Barres'], check: 'Start the check' },
  pt: { modules: ['Notação de guitarra: clave e cordas', 'Notação de guitarra: as duas mãos', 'Notação de guitarra: posições e pestanas'], check: 'Começar a verificação' },
  es: { modules: ['Notación de guitarra: clave y cuerdas', 'Notación de guitarra: las dos manos', 'Notación de guitarra: posiciones y cejillas'], check: 'Empezar la comprobación' },
} as const;

// TopBar's nav.quickSearchLabel in each language, including its spoken hint.
const searchLabels = {
  en: 'Quick search, Command+K',
  pt: 'Pesquisa rápida, Command+K',
  es: 'Búsqueda rápida, Command+K',
} as const;

async function audit(page: Page, touch: boolean) {
  await page.evaluate(() => document.fonts.ready);
  // Reduced motion is requested; wait for delayed entrances too, as in Learn's sweep.
  await page.waitForTimeout(1000);
  const r = await auditPage(page, { minFontPx: 12, minTapPx: touch ? 44 : 36 });
  expect(r.textNodes).toBeGreaterThan(5);
  expect(r.fontViolations).toEqual([]);
  expect(r.tapViolations).toEqual([]);
  expect(r.contrastViolations).toEqual([]);
  expect(r.clipViolations).toEqual([]);
  expect(r.hScroll.scrollWidth).toBeLessThanOrEqual(r.hScroll.clientWidth + 1);
}

for (const lang of ['en', 'pt', 'es'] as const) {
  test(`${lang}: optional guitar lessons and their checks are searchable on a phone`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.addInitScript((language) => {
      localStorage.setItem('music-theory-app', JSON.stringify({ state: { language, lastView: 'learn', instrument: 'guitar', themeMode: 'fermata' }, version: 6 }));
    }, lang);
    const page = await context.newPage();
    await page.goto('/');
    for (const title of labels[lang].modules) {
      // Learn's reading pages offer no microphone switch: the magnifier stays in a phone's bar in every language (brief U2).
      await page.getByTestId('app-topbar').getByRole('button', { name: searchLabels[lang], exact: true }).click();
      const dialog = page.getByRole('dialog').filter({ has: page.locator('input') });
      await expect(dialog).toBeVisible();
      await dialog.locator('input').fill(title);
      await dialog.getByRole('option', { name: new RegExp(`^${title}\\s+(Theory|Teoria|Teoría)$`) }).click();
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await audit(page, true);
      await page.getByRole('button', { name: labels[lang].check }).click();
      await expect(page.locator('[data-testid="focused-check"]')).toBeVisible();
      await audit(page, true);
      // Leave the run using the actual exit control before searching another lesson.
      await page.getByRole('button', { name: /^(Exit the check|Sair da verificação|Salir de la comprobación)$/ }).click();
    }
    await context.close();
  });
}

// Up with F♯ and G♯, down without them, as the course and the practice sheet play it.
for (const instrument of ['piano', 'guitar'] as const) {
  test(`${instrument}: Explore plays the melodic minor down with the notes of the natural minor`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.addInitScript((state) => {
      localStorage.setItem('music-theory-app', JSON.stringify({ state, version: 6 }));
    }, { themeMode: 'fermata', language: 'en', lastView: 'explore', instrument, selectedKey: { natural: 'A', accidental: '' }, selectedScale: 'melodic_minor', guitarScalePosition: 0 });
    const page = await context.newPage();
    await page.goto('/');
    await allTools(page, 'scales');
    await expect(page.getByTestId('studio-title')).toHaveText(/^A melodic minor/);
    // The notes in the order in which they light on the instrument.
    await page.evaluate(() => {
      const w = window as unknown as { __lit: number[] };
      w.__lit = [];
      new MutationObserver((changes) => {
        for (const c of changes) {
          const el = c.target as HTMLElement;
          if (el.dataset.midi && el.hasAttribute('data-on')) w.__lit.push(Number(el.dataset.midi));
        }
      }).observe(document.querySelector('.ft-board')!, { subtree: true, attributes: true, attributeFilter: ['data-on'] });
    });
    const heard = async (name: string) => {
      await page.evaluate(() => { (window as unknown as { __lit: number[] }).__lit = []; });
      await page.locator('.ft-actions').getByRole('button', { name }).click();
      const lit = () => page.evaluate(() => (window as unknown as { __lit: number[] }).__lit.filter((n, i, all) => n !== all[i - 1]).map((n) => n % 12));
      await expect.poll(async () => (await lit()).length, { timeout: 15_000 }).toBe(8);
      return lit();
    };
    expect(await heard('Ascend')).toEqual([9, 11, 0, 2, 4, 6, 8, 9]);
    await expect(page.locator('.ft-board [data-on]')).toHaveCount(0);
    expect(await heard('Descend')).toEqual([9, 7, 5, 4, 2, 0, 11, 9]);
    await context.close();
  });
}
