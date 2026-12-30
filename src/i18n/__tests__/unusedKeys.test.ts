import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../locales/en.json';

/** Every file of the app's own code, tests left out: a text only a test names is not shown to anyone. */
const code = (dir: string): string =>
  readdirSync(dir, { withFileTypes: true })
    .map((f) => {
      const path = join(dir, f.name);
      if (f.isDirectory()) return f.name === '__tests__' ? '' : code(path);
      return /\.tsx?$/.test(f.name) ? readFileSync(path, 'utf8') : '';
    })
    .join('\n');

const keys = (o: object, before = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${before}${k}.`) : [`${before}${k}`]));

describe('texts of the app', () => {
  // Release 46 took out 153 of these, left from screens long gone: all three
  // languages are in the first file a learner loads.
  it('are all used somewhere', () => {
    const src = code(join(process.cwd(), 'src'));
    // `drill.why.${reason}`, or 'explore.fn.' put before a name: any key under it may be meant.
    const open = [...new Set([...src.matchAll(/`([\w.]+\.)\w*\$\{|'((?:\w+\.)+)'/g)].map((m) => m[1] ?? m[2]))];
    const unused = keys(en).filter((key) => {
      const name = key.replace(/_(one|other|many|zero|two|few)$/, '');
      // Its whole name: "capo.setting" is not used where only "capo.settingHint" is.
      return !new RegExp(`${name.replaceAll('.', '\\.')}(?![\\w.])`).test(src) && !open.some((o) => name.startsWith(o));
    });
    expect(unused).toEqual([]);
  });
});
