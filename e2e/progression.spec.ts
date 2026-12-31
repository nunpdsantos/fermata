import { test, expect, type Browser, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { allTools } from './helpers/studioLessons';

/**
 * The Progression panel (wave 2, stream S), end to end on a phone and a
 * laptop, in English and Portuguese: a player enters G D Em C, reads that
 * all four fit G major with I V vi IV under the chips, loops it at a chosen
 * tempo and sees each chord on the instrument, moves it by half steps with
 * true names, reads which shapes a capo gives, reloads and finds it again,
 * and sends it as a link that opens the same thing. Plus: with eight chords
 * the panel is whole on small screens. PROGRESSION_SHOTS=<dir> saves screenshots.
 */

const SHOTS = process.env.PROGRESSION_SHOTS;
type Lang = 'en' | 'pt' | 'es';
const W = {
  en: { edit: 'Edit progression', add: 'Add', all: 'All four chords fit G major.', loop: 'Loop', stop: 'Stop', faster: 'Faster', beats: 'Beats per chord', share: 'Share', capo: 'Capo on fret 1: play G, D, Em, C.', idea: 'Fret 1: G, D, Em, C', abKey: 'A♭ major', fsKey: 'F♯ major' },
  pt: { edit: 'Editar progressão', add: 'Adicionar', all: 'Os quatro acordes encaixam em G maior.', loop: 'Repetir', stop: 'Parar', faster: 'Mais rápido', beats: 'Pulsações por acorde', share: 'Partilhar', capo: 'Capo no traste 1: toca G, D, Em, C.', idea: 'Traste 1: G, D, Em, C', abKey: 'A♭ maior', fsKey: 'F♯ maior' },
  es: { edit: 'Editar progresión', add: 'Añadir', all: 'Los cuatro acordes encajan en G mayor.', loop: 'Repetir', stop: 'Parar', faster: 'Más rápido', beats: 'Pulsos por acorde', share: 'Compartir', capo: '', idea: '', abKey: 'A♭ mayor', fsKey: 'F♯ mayor' },
} as const;
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  laptop: { viewport: { width: 1440, height: 900 } },
} as const;

async function newPage(browser: Browser, device: keyof typeof DEVICES, state: object | null, extra: { permissions?: string[]; share?: boolean } = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block', ...DEVICES[device], permissions: extra.permissions });
  if (state) {
    await context.addInitScript((blob) => {
      if (sessionStorage.getItem('__seeded')) return;
      localStorage.setItem('music-theory-app', blob);
      sessionStorage.setItem('__seeded', '1');
    }, JSON.stringify({ state, version: 6 }));
  }
  if (extra.share) {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: (data: ShareData) => {
          (window as unknown as { __shared: ShareData[] }).__shared = [...((window as unknown as { __shared?: ShareData[] }).__shared ?? []), data];
          return Promise.resolve();
        },
      });
    });
  }
  const page = await context.newPage();
  return { context, page };
}

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

const chips = (page: Page) => page.getByTestId('progression-chips').getByRole('button');
const chipTexts = (page: Page) => chips(page).allTextContents();

const editChords = async (page: Page, lang: Lang) => {
  await page.getByRole('button', { name: W[lang].edit, exact: true }).click();
  await expect(page.getByTestId('progression-panel')).toBeVisible();
};
async function openPanel(page: Page, lang: Lang) {
  await allTools(page, 'progressions');
  await editChords(page, lang);
}

async function addAll(page: Page, lang: Lang, names: string[]) {
  for (const c of names) await page.getByRole('button', { name: `${W[lang].add} ${c}`, exact: true }).click();
}

for (const device of ['phone', 'laptop'] as const) {
  for (const lang of ['en', 'pt'] as const) {
    test(`${device} ${lang}: G D Em C — fits G major, loops, moves, capo, survives a reload, opens from its link`, async ({ browser, baseURL }) => {
      test.setTimeout(90_000);
      const w = W[lang];
      const { context, page } = await newPage(browser, device, { language: lang, instrument: 'guitar', selectedKey: { natural: 'G', accidental: '' }, selectedScale: 'major' },
        device === 'laptop' ? { permissions: ['clipboard-read', 'clipboard-write'] } : { share: true });
      await page.goto('/');
      await openPanel(page, lang);
      await page.getByTestId('progression-clear').click(); // the example that was there
      await shot(page, `progression-journey-${device}-${lang}-empty`);

      // Enter G D Em C: the numbers under the chips, the line.
      await addAll(page, lang, ['G', 'D', 'Em', 'C']);
      expect(await chipTexts(page)).toEqual(['GI', 'DV', 'Emvi', 'CIV']);
      await expect(page.getByTestId('progression-fit')).toHaveText(w.all);

      // Loop at a chosen tempo (the fastest, two beats a chord).
      for (let i = 0; i < 22; i++) await page.getByRole('button', { name: w.faster }).click();
      await expect(page.getByTestId('progression-bpm')).toHaveText('200');
      await page.getByRole('radiogroup', { name: w.beats }).getByRole('radio', { name: '2' }).click();
      const play = page.getByTestId('progression-play');
      await play.scrollIntoViewIfNeeded();
      const chipBoxes = () => page.locator('.prog-chip').evaluateAll((els) => els.map((e) => {
        const r = e.getBoundingClientRect();
        return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(',');
      }));
      const still = await chipBoxes();
      await play.click();
      await expect(play).toContainText(w.stop);
      const seen = new Set<string>();
      await expect.poll(async () => {
        const now = await page.locator('.prog-chip[data-playing] .prog-chip-name').allTextContents();
        now.forEach((n) => seen.add(n));
        // The sounding chip is marked without moving any chip (final review of wave 2).
        if (now.length > 0) expect(await chipBoxes()).toEqual(still);
        return [...seen].sort().join(' ');
      }, { timeout: 15_000, intervals: [100] }).toBe('C D Em G');
      await shot(page, `progression-journey-${device}-${lang}-playing`);
      await play.click();
      await expect(play).toContainText(w.loop);
      await expect(page.locator('.prog-chip[data-playing]')).toHaveCount(0);

      // Move by half steps: true names.
      await page.getByTestId('progression-up').click();
      expect(await chipTexts(page)).toEqual(['A♭I', 'E♭V', 'Fmvi', 'D♭IV']);
      await expect(page.getByTestId('progression-key')).toHaveText(w.abKey);
      await page.getByTestId('progression-down').click();
      await page.getByTestId('progression-down').click();
      expect(await chipTexts(page)).toEqual(['F♯I', 'C♯V', 'D♯mvi', 'BIV']);
      await expect(page.getByTestId('progression-key')).toHaveText(w.fsKey);
      await page.getByTestId('progression-up').click();
      await page.getByTestId('progression-up').click();
      await expect(page.getByTestId('progression-key')).toHaveText(w.abKey);

      // The capo: in A♭ the engine's best idea is fret 1 with the shapes of G.
      await page.getByRole('radio', { name: w.idea }).click();
      await expect(page.getByTestId('progression-capo-now')).toHaveText(w.capo);
      await shot(page, `progression-journey-${device}-${lang}-capo`);

      // The link: copied on a laptop, handed to the phone's own sharing on a phone.
      await page.getByRole('dialog').getByRole('button', { name: new RegExp(`^${w.share}`) }).click();
      await expect(page.getByTestId('progression-panel')).toHaveCount(0);
      const expected = `${baseURL}/?key=Ab&scale=major&inst=guitar&prog=Ab,Eb,Fm,Db&bpm=200&beats=2&capo=1`;
      const url = device === 'laptop'
        ? await page.evaluate(() => navigator.clipboard.readText())
        : await page.evaluate(() => (window as unknown as { __shared: ShareData[] }).__shared.at(-1)!.url!);
      expect(url).toBe(expected);

      // Reload: the chords, tempo and beats still there.
      await page.reload();
      await expect(page.locator('.ft-song button')).toHaveText(['A♭', 'E♭', 'Fm', 'D♭', '＋']);
      await editChords(page, lang);
      expect(await chipTexts(page)).toEqual(['A♭I', 'E♭V', 'Fmvi', 'D♭IV']);
      await expect(page.getByTestId('progression-bpm')).toHaveText('200');

      // The link in a browser that has never seen Fermata's progression: the same thing.
      const other = await newPage(browser, device, { language: lang, instrument: 'piano' });
      await other.page.goto(url.replace(baseURL!, ''));
      await expect(other.page.locator('.ft-song button')).toHaveText(['A♭', 'E♭', 'Fm', 'D♭', '＋'], { timeout: 15_000 });
      await editChords(other.page, lang);
      expect(await chipTexts(other.page)).toEqual(['A♭I', 'E♭V', 'Fmvi', 'D♭IV']);
      await expect(other.page.getByTestId('progression-bpm')).toHaveText('200');
      await expect(other.page.getByRole('radiogroup', { name: w.beats }).getByRole('radio', { name: '2' })).toBeChecked();
      await expect(other.page.getByTestId('progression-capo-now')).toHaveText(w.capo);
      expect(new URL(other.page.url()).search).toBe('');
      await other.context.close();
      await context.close();
    });
  }
}

test('a link never replaces the learner\'s own progression silently: it is offered', async ({ browser }) => {
  const { context, page } = await newPage(browser, 'laptop', { progression: { chords: ['A', 'E'], bpm: 70, beats: 2 } });
  await page.goto('/?key=G&scale=major&prog=G,D,Em,C&bpm=96');
  const offer = page.getByTestId('progression-offer');
  await expect(offer).toBeVisible({ timeout: 15_000 });
  // Their own chords, in the key they were in: the link's comes with its chords.
  expect(await chipTexts(page)).toEqual(['AVI', 'EIII']);
  await shot(page, 'progression-offer-laptop-en');
  await offer.getByRole('button', { name: 'Use these' }).click();
  expect(await chipTexts(page)).toEqual(['GI', 'DV', 'Emvi', 'CIV']);
  await expect(page.getByTestId('progression-bpm')).toHaveText('96');
  await context.close();
});

test('hostile links never break the app', async ({ browser }) => {
  const { context, page } = await newPage(browser, 'laptop', {});
  for (const q of [`?prog=${','.repeat(3000)}`, `?prog=${encodeURIComponent('<img src=x onerror=alert(1)>')}&bpm=9999&capo=99`, `?prog=${'('.repeat(390)}`, `?prog=${'Am7,'.repeat(40)}`]) {
    await page.goto(`/${q}`);
    await expect(page.locator('.ft-frame')).toBeVisible({ timeout: 15_000 });
    expect(await page.locator('#root').innerHTML()).not.toContain('onerror');
  }
  // The last one is valid: sixteen chords at most.
  await expect(page.locator('.ft-song button')).toHaveCount(17); // and ＋
  await context.close();
});

const EIGHT = ['G', 'D', 'Em', 'C', 'Am', 'Bm', 'D/F#', 'F'];
for (const [device, size] of Object.entries({ phone: { width: 320, height: 568 }, tablet: { width: 768, height: 1024 }, laptop: { width: 1280, height: 720 } })) {
  for (const lang of ['en', 'pt', 'es'] as const) {
    test(`${device} ${lang}: eight chords in the panel — every chip whole, all of it reached by scrolling the sheet alone`, async ({ browser }) => {
      const { context, page } = await newPage(browser, 'phone', { language: lang, instrument: 'guitar', selectedKey: { natural: 'G', accidental: '' }, selectedScale: 'major', progression: { chords: EIGHT, bpm: 90, beats: 4 } });
      await page.setViewportSize(size);
      await page.goto('/');
      await openPanel(page, lang);
      await expect(chips(page)).toHaveCount(8);
      expect(await page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight), 'the page').toBeLessThanOrEqual(0);
      const cut = await page.locator('.prog-chip').evaluateAll((all) => all.filter((chip) => {
        const r = chip.getBoundingClientRect();
        return r.left < -0.5 || r.right > innerWidth + 0.5 || chip.scrollWidth > chip.clientWidth + 1;
      }).length);
      expect(cut, 'chips cut off').toBe(0);
      for (const id of ['progression-play', 'progression-up', 'progression-capo', 'progression-clear']) {
        await page.getByTestId(id).scrollIntoViewIfNeeded();
        await expect(page.getByTestId(id), id).toBeInViewport();
      }
      await context.close();
    });
  }
}
