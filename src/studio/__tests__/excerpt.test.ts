import { describe, expect, it } from 'vitest';
import { after, cut, lineOf, lineWith } from '../front/excerpt';
import { SONGS, whole } from '../front/tunes';
import { lengthOf } from '../lesson/staff';

const song = (id: string) => SONGS.find((s) => s.id === id)!;

describe('one line of a song by itself', () => {
  it.each(SONGS.map((s) => [s.id, s] as const))('%s: all its lines are the song', (_, s) => {
    const lines = s.lines.map((_, i) => whole(lineOf(s, i)));
    expect(lines.flatMap((l) => l.notes)).toEqual(whole(s).notes);
    expect(lines.flatMap((l) => l.beats)).toEqual(whole(s).beats);
    // What comes before the bar line is counted in: the bar lines stand where they stood.
    const { bar = 4, up = 0 } = s;
    let at = 0;
    s.lines.forEach((line, i) => {
      const own = lineOf(s, i).up ?? 0;
      expect((((at + own - up) % bar) + bar) % bar, `line ${i + 1}`).toBeCloseTo(0);
      expect(own).toBeLessThan(bar);
      at += line.beats.reduce((a, b) => a + b, 0);
    });
  });
  it('its bass goes with it, as long as it is', () => {
    for (const s of SONGS.filter((x) => x.bass)) {
      s.lines.forEach((line, i) => {
        const { bass } = lineOf(s, i);
        const mine = line.beats.reduce((a, b) => a + b, 0);
        expect(
          bass!.line.beats.reduce((a, b) => a + b, 0),
          `${s.id} ${i + 1}`,
        ).toBeLessThanOrEqual(mine + 1e-6);
      });
    }
  });
  it('a note that was sounding already begins with the part', () => {
    expect(cut({ notes: [0, 2, 4], beats: [2, 2, 4] }, 1, 5)).toEqual({ notes: [0, 2, 4], beats: [1, 2, 1] });
  });
  it('a miss leads to the line it is in', () => {
    const star = song('star');
    expect([0, 13, 14, 27, 28, 41].map((i) => lineWith(star, i))).toEqual([0, 0, 1, 1, 2, 2]);
    expect(lengthOf(whole(lineOf(star, 1)))).toBe(16);
  });
});

it('after a piece comes the next one not played, from the top again after the last, and nothing when all were', () => {
  const shelf = ['a', 'b', 'c', 'd'] as const;
  expect(after('a', shelf, [])).toBe('b');
  expect(after('a', shelf, ['b'])).toBe('c');
  expect(after('d', shelf, ['d'])).toBe('a');
  expect(after('c', shelf, ['a', 'b', 'c', 'd'])).toBeUndefined();
  // Never itself, though it was not played to the end.
  expect(after('c', shelf, ['a', 'b', 'd'])).toBeUndefined();
});
