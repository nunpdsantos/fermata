import { test, expect, type Browser, type Locator, type Page } from '@playwright/test';
import { allTools } from './helpers/studioLessons';
import { openPractice } from './helpers/places';

/**
 * Plain words (wave 1, brief C), in a real browser, on a phone (390×844,
 * touch) and a laptop (1440×900), in English and Portuguese:
 *  - tap a word → its explanation (laptop: a popover beside the word; phone:
 *    a bottom sheet), ▶ Hear it plays through the instrument (its keys
 *    light), Escape closes it, and only it, and focus is back on the word,
 *    nothing under it moved;
 *  - "Words on this screen", in the practice sheet, lists that sheet's words,
 *    those of the tab that is open, and each opens its meaning in place.
 */

const VIEWS = {
  phone: { w: 390, h: 844, touch: true },
  laptop: { w: 1440, h: 900, touch: false },
} as const;

const TEXT = {
  en: { words: 'Words on this screen', build: /Identify a chord from notes/, major: 'Major chord', example: 'C Major is C E G', hear: 'Hear it', key: 'Key' },
  pt: { words: 'Palavras neste ecrã', build: /Identificar pelas notas/, major: 'Acorde maior', example: 'C Maior é C E G', hear: 'Ouvir', key: 'Tonalidade' },
} as const;

async function open(browser: Browser, view: keyof typeof VIEWS, state: Record<string, unknown> = {}) {
  const v = VIEWS[view];
  const context = await browser.newContext({
    viewport: { width: v.w, height: v.h }, isMobile: v.touch, hasTouch: v.touch, reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  await context.addInitScript((blob) => {
    if (sessionStorage.getItem('__seeded')) return;
    localStorage.setItem('music-theory-app', blob);
    sessionStorage.setItem('__seeded', '1');
  }, JSON.stringify({
    state: { themeMode: 'fermata', language: 'en', lastView: 'explore', instrument: 'piano', baseOctave: 4, selectedKey: { natural: 'C', accidental: '' }, selectedScale: 'major', ...state },
    version: 6,
  }));
  const page = await context.newPage();
  await page.goto('/');
  return { context, page };
}

/** Where a sheet's parts sit (to prove nothing moved). */
const layout = (sheet: Locator) => sheet.evaluate((root) => [root, ...Array.from(root.querySelectorAll('button, .builder-readout, [data-chord-scroll-row]'))]
  .map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }));

/** The dev server serves the app's modules (a production build does not). */
async function hasDevModules(page: Page) {
  const res = await page.request.get('/src/state/store.ts');
  return res.ok() && (res.headers()['content-type'] ?? '').includes('javascript');
}

for (const view of ['phone', 'laptop'] as const) {
  for (const lang of ['en', 'pt'] as const) {
    test.describe(`${view} ${lang}`, () => {
      test('tap a word: its explanation, ▶ Hear it plays, Escape closes it alone and focus returns; nothing moves', async ({ browser }) => {
        const { context, page } = await open(browser, view, { language: lang });
        await allTools(page, 'chords');
        await page.getByTestId('studio-title').click();
        const sheet = page.getByTestId('studio-sheet');
        await sheet.getByRole('button', { name: TEXT[lang].build }).click();
        const strip = sheet.locator('[aria-pressed]');
        await expect(sheet.getByTestId('builder-readout')).toBeVisible();
        for (const step of [4, 7]) await strip.nth(step).click();
        const word = sheet.locator('.term[data-term="majorChord"]');
        await expect(word).toHaveCSS('text-decoration-style', 'dotted');
        await word.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        const before = await layout(sheet);
        await word.focus();
        await page.keyboard.press('Enter');
        const dialog = page.getByRole('dialog', { name: TEXT[lang].major, exact: true });
        await expect(dialog).toBeVisible();
        await expect(dialog.getByTestId('glossary-example')).toContainText(TEXT[lang].example);
        expect(await layout(sheet), 'opening an explanation moves nothing').toEqual(before);
        if (view === 'laptop') {
          // Beside the word, not over it.
          const w = (await word.boundingBox())!;
          const d = (await dialog.boundingBox())!;
          expect(d.y >= w.y + w.height - 1 || d.y + d.height <= w.y + 1, 'the popover does not cover the word').toBe(true);
          expect(d.y + d.height).toBeLessThanOrEqual(900);
        }
        const hear = dialog.getByRole('button', { name: TEXT[lang].hear });
        await hear.click();
        // It plays: the button says so while the notes sound, and they light on the piano.
        await expect(hear).toHaveAttribute('data-playing', 'true');
        if (await hasDevModules(page)) {
          await expect.poll(() => page.evaluate(`(async () => (await import('/src/state/store.ts')).useAppStore.getState().activeNotes.size)()`), { timeout: 4000 }).toBeGreaterThan(0);
        }
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expect(sheet, 'what was under it stays').toBeVisible();
        await expect(word).toBeFocused();
        await context.close();
      });

      test('"Words on this screen" lists the words of the practice sheet, tab by tab', async ({ browser }) => {
        const { context, page } = await open(browser, view, { language: lang, instrument: 'guitar' });
        await openPractice(page);
        const practice = page.getByTestId('practice-sheet');
        const listed = async () => {
          await practice.getByTestId('words-open').click();
          const list = page.getByTestId('glossary-sheet');
          await expect(list.getByRole('heading', { name: TEXT[lang].words })).toBeVisible();
          return { list, ids: await list.locator('[data-word]').evaluateAll((els) => els.map((e) => e.getAttribute('data-word'))) };
        };
        const { list, ids } = await listed();
        // What the sheet shows, and nothing of the page under it.
        const marked = await practice.locator('[data-term]:visible').evaluateAll((els) => [...new Set(els.flatMap((e) => e.getAttribute('data-term')!.split(' ')))]);
        expect(ids.length).toBeGreaterThan(2);
        expect([...ids].sort()).toEqual([...marked].sort());
        expect(ids).toContain('key');
        // One word, explained in its place.
        const key = list.locator('[data-word="key"]');
        await key.getByRole('button').first().click();
        await expect(key.locator('.glossary-plain')).not.toBeEmpty();
        await expect(key).toContainText(TEXT[lang].key);
        await page.keyboard.press('Escape');
        await expect(list).toBeHidden();
        await expect(practice).toBeVisible();
        await context.close();
      });
    });
  }
}
