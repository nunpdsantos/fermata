/**
 * The search pages (2026-11-14), written into dist/ after `vite build`
 * (`npm run build` = tsc -b && vite build && this): per language a landing
 * page, the course, its grades and its songs, the theory library, one page
 * per lesson and the glossary, plain HTML that reads without JavaScript;
 * /pages.css; the first bars of every song (/notation/<id>.svg);
 * dist/sitemap.xml; and (2026-11-18) /404.html, the page the host answers an
 * unknown address with.
 * Every page is generated from the app's own data (src/site/content.ts) — no
 * lesson text lives here. Then every page is read back and checked
 * (scripts/pages/verify.ts); a finding fails the build. No network.
 *
 * The service worker neither precaches these files nor answers their
 * addresses (vite.config.ts globIgnores / navigateFallbackDenylist;
 * `npm run check:sw` fails if it does).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite, notFoundPage, STYLESHEET } from '../../src/site/render';
import { DRAWN, NOTATION_DIR, notationSrc } from '../../src/site/coursePages';
import { inked } from '../../src/site/notation';
import { SITE_LANGS } from '../../src/site/content';
import { NOT_FOUND_FILE } from '../../src/site/notFound';
import { pageStylesheet, readInks } from '../../src/site/style';
import { printReport, verifyDist, verifyNotFoundPage, verifyTestPage } from './verify';
import { writeTestSheet } from './test-sheet';

const started = performance.now();
const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = path.join(root, 'dist');
if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('pages: no dist/index.html — run `vite build` first (npm run build does both).');
  process.exit(2);
}

const slugs = JSON.parse(readFileSync(path.join(root, 'scripts/pages/slugs.json'), 'utf8'));
let site;
try {
  site = buildSite(slugs);
} catch (e) {
  console.error(`pages: ${(e as Error).message}`);
  process.exit(1);
}

for (const dir of [...SITE_LANGS, NOTATION_DIR.slice(1)]) rmSync(path.join(dist, dir), { recursive: true, force: true });
let bytes = 0;
const write = (rel: string, content: string) => {
  const file = path.join(dist, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
  bytes += Buffer.byteLength(content);
};
for (const page of site.pages) write(`${page.path.slice(1)}index.html`, page.html);
write('sitemap.xml', site.sitemap);
const [indexCss, studioCss, rules] = ['src/index.css', 'src/studio/studio.css', 'scripts/pages/pages.css'].map((file) => readFileSync(path.join(root, file), 'utf8'));
write(STYLESHEET.slice(1), pageStylesheet(indexCss, studioCss, rules));
const inks = readInks(indexCss, studioCss);
for (const [id, { svg }] of DRAWN) write(notationSrc(id).slice(1), inked(svg, inks));
// The not-found page (2026-11-18, audits A21 / Q12): Vercel answers every
// address that is no file with it, status 404 (src/site/notFound.ts).
write(NOT_FOUND_FILE, notFoundPage());
const written = performance.now();

const report = verifyDist(dist, slugs);
printReport(report, 'pages');
const notFoundProblems = verifyNotFoundPage(dist);
for (const p of notFoundProblems) console.error(`  PROBLEM ${p}`);
console.log(`pages: wrote ${site.pages.length} pages + ${DRAWN.size} drawings + sitemap.xml + ${STYLESHEET.slice(1)} + ${NOT_FOUND_FILE} (${bytes} B) in ${Math.round(written - started)} ms; checked in ${Math.round(performance.now() - written)} ms; ${NOT_FOUND_FILE}: ${notFoundProblems.length} problem(s)`);

// The tester's sheet, /test/ (2026-11-14): its own page, script and stylesheet, and its own checks.
let sheetSizes: Record<string, number>;
try {
  sheetSizes = await writeTestSheet(root, dist);
} catch (e) {
  console.error(`test sheet: ${(e as Error).message}`);
  process.exit(1);
}
const sheetProblems = verifyTestPage(dist);
console.log(`test sheet: wrote ${Object.entries(sheetSizes).map(([f, b]) => `${f} (${b} B)`).join(', ')}; ${sheetProblems.length} problem(s)`);
for (const p of sheetProblems) console.error(`  PROBLEM ${p}`);
process.exit(report.problems.length || notFoundProblems.length || sheetProblems.length ? 1 : 0);
