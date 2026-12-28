/**
 * The search pages' one small stylesheet (/pages.css, not the app's bundle):
 * the app's own design tokens — read out of src/index.css at build time, so
 * the pages can never drift from the app's colours, type steps and tap size —
 * then the app's @font-face rules (Source Serif 4 and the accidentals face
 * from /fonts/), then the pages' own rules (scripts/pages/pages.css). Day
 * and night follow `prefers-color-scheme` (a page has no saved theme).
 */

/** The tokens the pages use: every one must be found in index.css, or the build fails. */
export const THEME_TOKENS = [
  '--font-serif', '--bg', '--card', '--card-hover', '--border', '--border-subtle',
  '--text', '--text-muted', '--text-dim', '--accent', '--accent-hover', '--on-accent', '--accent-text', '--focus-outline',
] as const;
export const TYPE_TOKENS = ['--text-caption', '--text-ui', '--text-body', '--text-title', '--text-display'] as const;

/** Studio's own colours and faces (src/studio/studio.css), under the names the pages use. */
export const STUDIO_TOKENS = ['--ft-green', '--ft-fire', '--ft-dim', '--ft-rule'] as const;

/** The body of the block that opens at `open` (the index of its `{`). */
function blockAt(css: string, open: number): string {
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}' && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error('site: index.css has an unclosed block');
}

/** The top-level blocks with this exact selector, in order. */
function blocks(css: string, selector: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`(^|\\n)${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{`, 'g');
  for (const m of css.matchAll(re)) out.push(blockAt(css, (m.index ?? 0) + m[0].length - 1));
  return out;
}

function declaration(body: string, name: string): string | null {
  const m = body.match(new RegExp(`(?:^|[;{\\s])${name}\\s*:\\s*([^;]+);`));
  return m ? m[1].trim() : null;
}

export interface PageTokens {
  day: Record<string, string>;
  night: Record<string, string>;
  type: Record<string, string>;
  tap: string;
  tapCoarse: string;
  fontFaces: string[];
}
export interface StudioTokens {
  day: Record<string, string>;
  night: Record<string, string>;
  sans: string;
}

const pick = (body: string, names: readonly string[], where: string) =>
  Object.fromEntries(names.map((n) => {
    const v = declaration(body, n);
    if (v === null) throw new Error(`site: ${where} has no ${n}`);
    return [n, v];
  }));

/** The tokens and @font-face rules, read from the app's index.css. Throws when one is missing. */
export function readTokens(indexCss: string): PageTokens {
  const dayBlock = blocks(indexCss, ':root').find((b) => /--bg\s*:/.test(b));
  const nightBlock = blocks(indexCss, ':root.fermata-night').find((b) => /--bg\s*:/.test(b));
  const typeBlock = blocks(indexCss, '@theme static')[0];
  const tapBlock = blocks(indexCss, ':root').find((b) => /--tap\s*:/.test(b));
  const coarse = indexCss.match(/@media \(pointer: coarse\)\s*\{\s*:root\s*\{\s*--tap:\s*([^;]+);\s*\}\s*\}/);
  if (!dayBlock || !nightBlock || !typeBlock || !tapBlock || !coarse) throw new Error('site: index.css no longer has the token blocks the pages read (:root, :root.fermata-night, @theme static, --tap, the coarse --tap)');
  const fontFaces = [...indexCss.matchAll(/@font-face\s*\{/g)].map((m) => `@font-face {${blockAt(indexCss, (m.index ?? 0) + m[0].length - 1)}}`);
  if (fontFaces.length === 0) throw new Error('site: index.css has no @font-face');
  return {
    day: pick(dayBlock, THEME_TOKENS, 'index.css :root'),
    night: pick(nightBlock, THEME_TOKENS, 'index.css :root.fermata-night'),
    type: pick(typeBlock, TYPE_TOKENS, 'index.css @theme static'),
    tap: declaration(tapBlock, '--tap')!,
    tapCoarse: coarse[1].trim(),
    fontFaces,
  };
}

/**
 * Studio's look, which is what the site opens on: its paper and ink by day,
 * its green, its fire and its rules by day and by night, its plain face
 * (studio.css; by night the paper and the ink are index.css's). Throws when
 * one is missing.
 */
export function readStudioTokens(studioCss: string): StudioTokens {
  const [both, day, night] = [':root.ft-studio', ':root.ft-studio:not(.fermata-night)', ':root.ft-studio.fermata-night'].map((selector) => {
    // Its first rule opens the file, after a comment.
    const [body] = blocks(`\n${studioCss}`, selector);
    if (!body) throw new Error(`site: studio.css has no ${selector}`);
    return body;
  });
  return {
    day: { ...pick(both, STUDIO_TOKENS, 'studio.css :root.ft-studio'), ...pick(day, ['--bg', '--text'], 'studio.css :root.ft-studio:not(.fermata-night)') },
    night: pick(night, STUDIO_TOKENS, 'studio.css :root.ft-studio.fermata-night'),
    sans: pick(both, ['--ft-sans'], 'studio.css :root.ft-studio')['--ft-sans'],
  };
}

/** The ink of the drawings, which see nothing of the page they stand on (notation.tsx). */
export function readInks(indexCss: string, studioCss: string): { day: string; night: string } {
  return { day: readStudioTokens(studioCss).day['--text'], night: readTokens(indexCss).night['--text'] };
}

/** /pages.css: tokens (day, night by prefers-color-scheme, coarse pointer), the app's fonts, the pages' rules. */
export function pageStylesheet(indexCss: string, studioCss: string, rules: string): string {
  const tk = readTokens(indexCss);
  const studio = readStudioTokens(studioCss);
  const decls = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `  ${k}: ${v};`).join('\n');
  return `/* Fermatina's search pages. GENERATED by scripts/pages/build.ts: the tokens
   and fonts are the app's (src/index.css, src/studio/studio.css), the rules
   scripts/pages/pages.css. */
:root {
  color-scheme: light;
${decls({ ...tk.day, ...studio.day })}
  --ft-sans: ${studio.sans};
${decls(tk.type)}
  --tap: ${tk.tap};
}
@media screen and (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
${decls({ ...tk.night, ...studio.night }).replace(/^/gm, '  ')}
  }
}
@media (pointer: coarse) {
  :root { --tap: ${tk.tapCoarse}; }
}
${tk.fontFaces.join('\n')}
${rules.trim()}
`;
}
