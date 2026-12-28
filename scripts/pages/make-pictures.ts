/**
 * Remakes the pictures of the app that the public pages show
 * (public/pictures/, named in src/site/pictures.ts): the BUILT app, served on
 * this machine, opened as a learner would have it, photographed in the three
 * languages by day and by night, the notes named as a newcomer has them (in
 * Portuguese and in Spanish Dó Ré Mi). Nothing is drawn or retouched. Take them
 * again when the look of a lesson or of a song changes.
 *
 * Run: npm run build && npm run pages:pictures   (then look at them, and commit them)
 * One of them alone: npm run pages:pictures -- beat
 */
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from '@playwright/test';
import { preview } from 'vite';
import { DENSITY, PICTURE_DIR, PICTURE_LANGS, PICTURES, pictureSrc, SCHEMES, type PictureId } from '../../src/site/pictures';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** What the learner has open, as the app saves it (src/studio/front/frontProgress.ts), or the lesson's own address. */
interface Scene {
  instrument?: 'guitar';
  song?: { id: string; note: number };
  lesson?: string;
  act?: (page: Page) => Promise<void>;
}
/** The white keys, from the lowest: a press each. */
const press = async (page: Page, keys: readonly number[]) => {
  for (const key of keys) {
    await page.locator('.ft-white').nth(key).click();
    await page.waitForTimeout(450);
  }
};
const STAR = { song: { id: 'hands-star', note: 5 } };
const MINUET = { song: { id: 'hands-minuet', note: 4 } };
const SCENES: Record<PictureId, Scene> = {
  hero: STAR,
  wide: MINUET,
  one: { lesson: 'skip' },
  // "Hänschen klein": G E E F D, and then a wrong key.
  answer: { lesson: 'page', act: (page) => press(page, [4, 2, 2, 3, 1, 3]) },
  beat: {
    lesson: 'beat',
    act: async (page) => {
      const drum = page.locator('.ft-drum');
      // The fifth comes late, and is shown late.
      for (const wait of [600, 600, 600, 860, 0]) {
        await drum.click();
        await page.waitForTimeout(wait);
      }
    },
  },
  piano: MINUET,
  guitar: { instrument: 'guitar', song: { id: 'thumb-minuet', note: 4 } },
};

const server = await preview({ root, preview: { port: 0, open: false }, logLevel: 'warn' });
const base = server.resolvedUrls!.local[0];
const browser = await chromium.launch();
/** Chromium writes the WebP too: no other program is needed. */
const encoder = await browser.newPage();
const webp = async (png: Buffer) =>
  Buffer.from(
    await encoder.evaluate(async (data) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = new OffscreenCanvas(image.width, image.height);
      canvas.getContext('2d')!.drawImage(image, 0, 0);
      const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/webp', quality: 0.82 })).arrayBuffer());
      let text = '';
      for (const b of bytes) text += String.fromCharCode(b);
      return btoa(text);
    }, png.toString('base64')),
    'base64',
  );

const only = process.argv.slice(2);
const ids = (Object.keys(PICTURES) as PictureId[]).filter((id) => !only.length || only.includes(id));
let bytes = 0;
try {
  mkdirSync(path.join(root, 'public', PICTURE_DIR), { recursive: true });
  for (const id of ids) {
    const { width, height } = PICTURES[id];
    const { instrument = 'piano', song, lesson, act } = SCENES[id];
    for (const lang of PICTURE_LANGS) {
      for (const scheme of SCHEMES) {
        const context = await browser.newContext({
          viewport: { width, height }, deviceScaleFactor: DENSITY, hasTouch: width < 900, serviceWorkers: 'block', reducedMotion: 'reduce', locale: { en: 'en-GB', pt: 'pt-PT', es: 'es-ES' }[lang],
        });
        const page = await context.newPage();
        await page.addInitScript(([settings, front]) => {
          localStorage.setItem('fermata-welcome-v1', 'seen');
          localStorage.setItem('music-theory-app', settings);
          localStorage.setItem('fermatina.studio.front.v1', front);
        }, [
          JSON.stringify({ state: { instrument, lastView: 'explore', themeMode: scheme === 'day' ? 'fermata' : 'fermata-night', language: lang, showSolfege: lang !== 'en' }, version: 6 }),
          JSON.stringify({ played: true, ...(song && { song: song.id, songs: { [song.id]: { step: 2, note: song.note } } }) }),
        ] as const);
        await page.goto(lesson ? `${base}?try=${lesson}` : base);
        await page.locator('.ft-frame h1').waitFor();
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await page.waitForTimeout(1200);
        await act?.(page);
        const file = path.join(root, 'public', pictureSrc(id, lang, scheme));
        writeFileSync(file, await webp(await page.screenshot({ type: 'png' })));
        bytes += statSync(file).size;
        await context.close();
      }
    }
    console.log(`pages:pictures: ${id} (${width}×${height})`);
  }
} finally {
  await browser.close();
  await new Promise((done) => server.httpServer.close(done));
}
console.log(`pages:pictures: wrote ${ids.length * PICTURE_LANGS.length * SCHEMES.length} pictures, ${bytes} B in all`);
process.exit(0);
