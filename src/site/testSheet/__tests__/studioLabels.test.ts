import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STUDIO_LABELS } from '../studioLabels';
import { allTemplates, labelFor, placeholdersOf } from '../resolve';
import { SHEET_LANGS } from '../model';

const STUDIO = join(__dirname, '../../../studio');
const source = (readdirSync(STUDIO, { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f) && !f.includes('__tests__'))
  // The bar's three places are the shell's.
  .concat('../components/layout/TopBar.tsx')
  .map((f) => readFileSync(join(STUDIO, f), 'utf8'))
  .join('\n')
  .replace(/\s+/g, ' ')
  .replace(/','/g, "', '");
/** The three words side by side, as `w(…)` and the course's names are written. */
const written = (words: readonly string[]) => source.includes(words.map((x) => `'${x}'`).join(', '));

describe('the Studio labels the sheet quotes', () => {
  it.each(Object.entries(STUDIO_LABELS))('%s is on a button of Studio, word for word, in the three languages', (_id, { en, pt, es }) => {
    expect(written([en, pt, es]), `${en} / ${pt} / ${es}`).toBe(true);
  });
  it('known positive: a label Studio does not have is not found', () => {
    expect(source.length).toBeGreaterThan(100_000);
    expect(written(['Next', 'Próxima', 'Siguiente'])).toBe(false);
  });
  it('each is used by the sheet, and one that is not listed fails the build', () => {
    const used = new Set(allTemplates().flatMap((t) => placeholdersOf(t.text)).filter((r) => r.kind === 'studio').map((r) => r.key));
    expect([...used].sort()).toEqual(Object.keys(STUDIO_LABELS).sort());
    for (const lang of SHEET_LANGS)
      expect(() => labelFor(lang, { kind: 'studio', key: 'gone', vars: {} })).toThrow(/no Studio label "gone"/);
  });
});
