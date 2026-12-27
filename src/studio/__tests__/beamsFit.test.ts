import { describe, expect, it } from 'vitest';
import { ELISE } from '../lesson/sounds';
import { layOut, type Written } from '../lesson/layOut';
import { THIRD } from '../lesson/staff';
import { seeded } from '../practice/make';

type Under = Parameters<typeof layOut>[1];
type More = Parameters<typeof layOut>[3];
/** Beams past the top or the bottom of the drawing, in its own units. */
function past(notes: readonly Written[], under: Under, more?: More) {
  const { y, height, placed } = layOut(notes, under, 'line', more);
  return placed.flatMap((n) => {
    const ends = 'beams' in n && n.beams ? n.beams.flatMap(({ from, to }) => [y(from[1]), y(to[1])]) : [];
    const three = 'three' in n && n.three ? [y(n.three[1]) + (n.up ? -14 : 14)] : [];
    return [...ends, ...three].filter((at) => at < 1 || at > height * 10 - 1);
  });
}

describe('every beam is inside the drawing', () => {
  it('Für Elise, whose low E hangs from the beam of two high notes', () => {
    for (const { notes, beats, bar, unit } of ELISE) {
      const line = notes.map((n, i) => ({ n, beats: beats[i] }));
      expect(past(line, 'plain', { bar, unit })).toEqual([]);
    }
  });
  it.each(['plain', 'eight', 'named'] as const)('any eighths, sixteenths and triplets, %s', (under) => {
    const rnd = seeded(7);
    const wrong: string[] = [];
    for (let round = 0; round < 400; round++) {
      const each = [0.5, 0.25, THIRD][round % 3];
      const clef = (['treble', 'bass', 'alto', 'grand'] as const)[round % 4];
      const low = clef === 'bass' ? -17 : -5;
      const notes = Array.from({ length: Math.round(2 / each) }, () => ({
        n: low + Math.floor(rnd() * 25),
        beats: each,
      }));
      const out = past(notes, under, { clef: clef === 'treble' ? undefined : clef });
      if (out.length) wrong.push(`${clef} ${each}: ${notes.map((x) => x.n).join(' ')} → ${out.join(' ')}`);
    }
    expect(wrong.slice(0, 5), String(wrong.length)).toEqual([]);
  });
});

it('a triplet has a beam and a 3 of its own, also where a beat holds two of them', () => {
  const notes = [-1, 4, 7, -1, 4, 7, 0, 4].map((n, i) => ({ n, beats: i < 6 ? THIRD : 0.5 }));
  const { placed } = layOut(notes, 'plain', 'line', { bar: 4, unit: 2 });
  expect(placed.map((n) => ('three' in n && n.three ? 3 : 0))).toEqual([3, 0, 0, 3, 0, 0, 0, 0]);
  expect(placed.map((n) => ('beams' in n && n.beams ? n.beams.length : 0))).toEqual([1, 0, 0, 1, 0, 0, 1, 0]);
});
