// npm run brand:icons regenerates the installed, pinned and browser icons.
// Run npm run pages:og as well when changing the shared outlines.
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { large, markShapes, small } from '../src/fermatinaMark';

const save = (name: string, data: Buffer | string) => writeFileSync(new URL('../public/' + name, import.meta.url), data);

// The dot and the tips are at the mark's foot, so equal gaps above and below look
// low: it stands 0.3 above the middle.
function icon(kind: 'browser' | 'app' | 'apple' | 'maskable') {
  const tab = kind === 'browser';
  const rounded = tab || kind === 'app';
  // Keep the maskable artwork within a circle whose radius is 40% of the tile.
  // Apple and Android apply their own corner masks to an opaque square; Android
  // also crops the maskable one to about 86% of its width. At these sizes the
  // mark is drawn about 70% as wide as the icon on every home screen.
  const scale = tab ? 0.91 : kind === 'maskable' ? 0.73 : 0.85;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="512" height="512">
  <linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0763a"/><stop offset="1" stop-color="#c2561f"/></linearGradient>
  <rect width="24" height="24" rx="${rounded ? 5 : 0}" fill="url(#o)"/>
  <g fill="#fffaf1" transform="translate(12 11.7) scale(${scale}) translate(-12 -12)">
    ${markShapes(tab ? small : large)}
  </g>
</svg>\n`;
}

// ICO directory with one native-resolution PNG for each common browser size.
function ico(entries: { size: number; png: Buffer }[]) {
  const directory = Buffer.alloc(6 + 16 * entries.length);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(entries.length, 4);
  let offset = directory.length;
  entries.forEach(({ size, png }, i) => {
    const start = 6 + i * 16;
    directory[start] = directory[start + 1] = size;
    directory.writeUInt16LE(1, start + 4);
    directory.writeUInt16LE(32, start + 6);
    directory.writeUInt32LE(png.length, start + 8);
    directory.writeUInt32LE(offset, start + 12);
    offset += png.length;
  });
  return Buffer.concat([directory, ...entries.map(e => e.png)]);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const png = async (svg: string, size: number) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent('<style>body{margin:0}svg{display:block;width:100%;height:auto}</style>' + svg);
    return page.screenshot({ type: 'png', omitBackground: true });
  };
  const tab = icon('browser');
  const app = icon('app');
  save('fermatina.svg', tab);
  save('icon.svg', app);
  const entries = [];
  for (const size of [16, 32, 48]) entries.push({ size, png: await png(tab, size) });
  save('favicon.ico', ico(entries));
  for (const size of [192, 512]) save(`icon-${size}.png`, await png(app, size));
  save('apple-touch-icon.png', await png(icon('apple'), 180));
  save('icon-maskable-512.png', await png(icon('maskable'), 512));
} finally {
  await browser.close();
}
