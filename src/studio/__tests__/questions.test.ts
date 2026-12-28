import { describe, expect, it } from 'vitest';
import { exact, starts } from '../lesson/pulse';
import { lengthOf, type Sound, type Tune } from '../lesson/staff';
import { seeded } from '../practice/make';
import { GROUNDS, isHome, joined, pair, writtenDown } from '../practice/questions';
import { ANSWERS } from '../practice/skills';

const WRITABLE = [0.5, 1, 1.5, 2, 3, 4];
/** No note goes over a bar line, and every length has a sign of its own. */
const inBars = (t: Tune<Sound>) => {
  const from = starts(t.beats);
  t.beats.forEach((b, i) => {
    expect(WRITABLE, String(b)).toContain(b);
    expect(Math.floor(from[i] / t.bar!)).toBe(Math.floor(exact(from[i] + b - 0.25) / t.bar!));
  });
};

describe.each(ANSWERS)('%s: a question and its answer', (step) => {
  const { pool, home, open, bar } = GROUNDS[step];
  it('keeps to the keys that are on the screen', () => {
    expect(Math.min(...pool)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...pool)).toBeLessThanOrEqual(12);
    expect([...pool].sort((a, b) => a - b)).toEqual(pool);
  });
  it('two bars that stay open, two that begin the same and come home, all of notes to be had', () => {
    for (let seed = 0; seed < 200; seed++) {
      const { question, answer, both } = pair(step, seeded(seed));
      for (const t of [question, answer]) {
        expect(lengthOf(t)).toBe(2 * bar);
        inBars(t);
        expect(t.notes).toHaveLength(t.beats.length);
        for (const n of t.notes) expect(pool).toContain(n);
        // By step, or over one: nothing to catch a beginner out.
        t.notes.forEach((n, i) => {
          if (i) expect(Math.abs(pool.indexOf(n) - pool.indexOf(t.notes[i - 1]))).toBeLessThanOrEqual(2);
        });
      }
      expect(open).toContain(question.notes.at(-1));
      expect(open).not.toContain(home);
      expect(answer.notes.at(-1)).toBe(home);
      const first = starts(question.beats).filter((b) => b < bar).length;
      expect(answer.notes.slice(0, first)).toEqual(question.notes.slice(0, first));
      expect(lengthOf(both)).toBe(4 * bar);
    }
  });
  it('is not the same twice', () => {
    const all = Array.from({ length: 40 }, (_, seed) => pair(step, seeded(seed)).both.notes.join());
    expect(new Set(all).size).toBeGreaterThan(30);
  });
});

describe('an answer, written down', () => {
  const four = { bar: 4 };
  const at = (...all: [t: number, n: number][]) => all.map(([t, n]) => ({ t, n }));
  it('has each note at the nearest half beat, going on until the next', () => {
    const t = writtenDown(at([0.04, 0], [1.02, 2], [1.46, 4], [2.1, 5], [3.9, 0]), 1, four);
    expect(t.notes).toEqual([0, 2, 4, 5, 0]);
    expect(t.beats).toEqual([1, 0.5, 0.5, 2, 4]);
    expect(t.ties).toBeUndefined();
  });
  it('waits before a late beginning, and ties what goes over the bar line', () => {
    const t = writtenDown(at([1, 0], [3, 2], [5.5, 4]), 1, four);
    expect(t.notes).toEqual([null, 0, 2, 2, 4, 4]);
    expect(t.beats).toEqual([1, 2, 1, 1.5, 0.5, 2]);
    expect(t.ties).toEqual([3, 5]);
  });
  it('is whole bars whatever was played, at any pace, and keeps every note but one of two at once', () => {
    const rnd = seeded(7);
    for (let k = 0; k < 400; k++) {
      const bar = k % 2 ? 3 : 4;
      const gap = 0.6 + rnd();
      const played = Array.from({ length: 1 + Math.floor(rnd() * 14) }, () => ({
        t: (rnd() * 2 * bar - 0.2) * gap,
        n: Math.floor(rnd() * 12),
      })).sort((a, b) => a.t - b.t);
      const t = writtenDown(played, gap, { bar });
      expect(lengthOf(t)).toBe(2 * bar);
      inBars(t);
      const struck = t.notes.filter((n, i) => n !== null && !t.ties?.includes(i));
      expect(struck.length).toBeGreaterThan(0);
      t.ties?.forEach((i) => expect(t.notes[i]).toBe(t.notes[i - 1]));
    }
  });
  it('comes home in any octave, or stays open', () => {
    expect(isHome({ notes: [4, 12, null], beats: [1, 1, 2] }, 0)).toBe(true);
    expect(isHome({ notes: [0, 2], beats: [1, 1] }, 0)).toBe(false);
    const all = joined({ notes: [0, 2], beats: [1, 3] }, { notes: [4, 4], beats: [1, 3], ties: [1] });
    expect(all.ties).toEqual([3]);
  });
});
