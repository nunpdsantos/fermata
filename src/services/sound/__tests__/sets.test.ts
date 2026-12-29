/** The recordings the app is shipped with: every file is there, every note has one, and what comes first is small. */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import guitar from '../sets/guitar';
import guitarDeep from '../sets/guitar-deep';
import guitarWarm from '../sets/guitar-warm';
import piano from '../sets/piano';
import pianoUpright from '../sets/piano-upright';
import { closest, unpacked } from '../recordings';
import { STANDARD } from '../strings';

const publicDir = join(process.cwd(), 'public');
const size = (base: string, file: string) => statSync(join(publicDir, base, file)).size;

it('one hall for both, and no other', () => {
  for (const set of [guitar, guitarWarm, guitarDeep, pianoUpright]) expect(set.room).toBe(piano.room);
  expect(readdirSync(join(publicDir, 'samples/hall')).filter((f) => f.endsWith('.mp3')).map((f) => `/samples/hall/${f}`)).toEqual([piano.room]);
  expect(existsSync(join(publicDir, 'samples/hall/LICENSE.txt'))).toBe(true);
  expect(size('/samples/hall/', piano.room!.split('/').at(-1)!)).toBeLessThan(60_000);
}); // prettier-ignore

const ALL = [['piano', piano], ['upright piano', pianoUpright], ['guitar', guitar], ['warm guitar', guitarWarm], ['deep guitar', guitarDeep]] as const; // prettier-ignore
describe.each(ALL)('the %s', (_, set) => {
  const files = [...set.rows.map(([f]) => f), ...(set.releases ?? []).map(([f]) => f)];
  it('has exactly the files it speaks of, and says whose they are', () => {
    const there = readdirSync(join(publicDir, set.base));
    expect(there.filter((f) => f.endsWith('.mp3')).sort()).toEqual([...new Set(files)].sort());
    expect(existsSync(join(publicDir, set.base, 'LICENSE.txt'))).toBe(true);
  });
  it('begins with files it has, no more than two megabytes and a half of them', () => {
    expect(set.first.length).toBeGreaterThan(0);
    for (const f of set.first) expect(files).toContain(f);
    expect(set.first.reduce((sum, f) => sum + size(set.base, f), 0)).toBeLessThan(2.5e6);
    // The first one alone is what a first note waits for.
    expect(size(set.base, set.first[0])).toBeLessThan(120_000);
  });
  it('goes from soft to strong in order, each recording of a strength that is described', () => {
    set.strengths.forEach((s, i) => {
      if (i) expect(s).toBeGreaterThan(set.strengths[i - 1]);
    });
    for (const row of set.rows) expect(row[3]).toBeLessThan(set.strengths.length);
  });
}); // prettier-ignore

it.each([piano, pianoUpright])('a piano has a recording within two keys of every key', (set) => {
  const { recordings } = unpacked(set);
  for (let midi = 21; midi <= 108; midi++)
    expect(Math.abs(closest({ midi, strength: 0 }, recordings)!.midi - midi)).toBeLessThanOrEqual(2);
});
it.each([guitar, guitarWarm, guitarDeep])('a guitar has, on every string, a recording within a fret or two of every fret up to the twelfth', (set) => {
  const { recordings } = unpacked(set);
  STANDARD.forEach((open, string) => {
    for (let fret = 0; fret <= 12; fret++) {
      const r = closest({ midi: open + fret, string, strength: 0 }, recordings)!;
      expect(Math.abs(r.midi - open - fret), `string ${string}, fret ${fret}`).toBeLessThanOrEqual(2);
    }
  });
});
