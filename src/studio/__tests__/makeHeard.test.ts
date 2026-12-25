import { describe, expect, it } from 'vitest';
import { layOut } from '../lesson/layOut';
import { sizeOf } from '../lesson/intervals';
import { starts } from '../lesson/pulse';
import { write } from '../lesson/spelling';
import { lengthOf } from '../lesson/staff';
import { seeded } from '../practice/make';
import {
  after,
  apart,
  changed,
  colours,
  endings,
  heard,
  keysOf,
  melody,
  moods,
  phrases,
  POOLS,
  shapes,
  sides,
  SUNG,
  thirds,
  type Pool,
} from '../practice/makeHeard';
import type { SingStep } from '../practice/skills';

/** Every exercise a learner can be given is made from a number: these are hundreds of them, for every step. */
const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 3);
const POOL = Object.keys(POOLS) as Pool[];
const by = (notes: readonly number[]) => notes.slice(1).map((n, i) => n - notes[i]);
const pc = (n: number) => ((n % 12) + 12) % 12;
const singable = (notes: readonly number[], pool: Pool) => {
  for (const n of notes) expect(POOLS[pool].pool).toContain(n);
  for (const d of by(notes)) {
    expect(d, notes.join()).not.toBe(0);
    expect(Math.abs(d), notes.join()).not.toBe(6);
    expect(Math.abs(d), notes.join()).toBeLessThanOrEqual(7);
  }
};

describe('a few notes to give back', () => {
  it.each(Object.keys(SUNG) as SingStep[])('%s: singable, different, and home at the end', (step) => {
    const { pool, back, read } = SUNG[step];
    for (const seed of SEEDS)
      for (const how of [back, read]) {
        const all = phrases(pool, how, seeded(seed));
        expect(all.map((x) => x.length)).toEqual(how);
        expect(new Set(all.map(String)).size, all.join(' / ')).toBe(all.length);
        for (const notes of all) {
          singable(notes, pool);
          if (notes.length > 4) expect(pc(notes.at(-1)! - POOLS[pool].home)).toBe(0);
          if (pool === 'wide') expect(by(notes).some((d) => [5, 7].includes(Math.abs(d)))).toBe(true);
          if (pool === 'octave' && notes.length > 4)
            expect(Math.max(...notes) - Math.min(...notes)).toBeGreaterThanOrEqual(9);
          if (pool === 'minor' && notes.length > 4) expect(notes.some((n) => n < 0)).toBe(true);
        }
      }
  });
  it.each(['minor', 'octave', 'three', 'five'] as const)(
    '%s: tunes that fill their bars and come home',
    (pool) => {
      for (const seed of SEEDS)
        for (const kind of pool === 'octave' ? keysOf('sight') : [POOLS[pool]])
          for (const bars of [2, 4]) {
            const tune = melody(kind, seeded(seed), { bars, full: pool === 'octave' });
            expect(lengthOf(tune)).toBe(bars * tune.bar!);
            for (const [i, from] of starts(tune.beats).entries())
              expect(Math.floor(from / tune.bar!)).toBe(
                Math.floor((from + tune.beats[i] - 0.01) / tune.bar!),
              );
            for (const n of tune.notes) expect(kind.pool).toContain(n);
            expect(pc(tune.notes.at(-1)! - kind.home)).toBe(0);
            expect(() => layOut(write(tune), 'plain', undefined, { bar: tune.bar })).not.toThrow();
          }
    },
  );
});

describe('what the ear is asked', () => {
  it('names: each note before any comes again, its own name among the answers once', () => {
    for (const pool of ['three', 'five', 'octave'] as const)
      for (const seed of SEEDS) {
        const all = heard(pool, seeded(seed));
        expect(all).toHaveLength(6);
        const others = POOLS[pool].pool.length - 1;
        expect(new Set(all.slice(0, others).map((x) => x.note)).size).toBe(Math.min(6, others));
        for (const [i, { note, from }] of all.entries()) {
          expect(note).not.toBe(0);
          expect(note).not.toBe(all[i + 1]?.note);
          expect(from.filter((n) => pc(n) === pc(note))).toEqual([note]);
          expect(new Set(from.map(pc)).size).toBe(from.length);
          expect(from.length).toBe(pool === 'three' ? 3 : 4);
        }
      }
  });
  it('one note changed: one, not the first, and both can be sung', () => {
    for (const pool of ['three', 'five', 'octave'] as const)
      for (const seed of SEEDS)
        for (const { line, other, at } of changed(pool, 5, seeded(seed))) {
          expect(at).toBeGreaterThan(0);
          expect(line.map((n, i) => n === other[i])).toEqual(line.map((_, i) => i !== at));
          expect(by(other).every((d) => d !== 0 && Math.abs(d) !== 6)).toBe(true);
        }
  });
  it('shapes: the two do not go the same way', () => {
    for (const seed of SEEDS)
      for (const [a, b] of shapes(seeded(seed)))
        expect(by(a).map(Math.sign)).not.toEqual(by(b).map(Math.sign));
  });
  it('major or minor: some of each, and the third is in the tune more than once', () => {
    for (const seed of SEEDS) {
      const chords = moods(seeded(seed));
      expect(chords).toHaveLength(5);
      expect(new Set(chords.map((c) => c.minor)).size).toBe(2);
      const tunes = colours(seeded(seed));
      expect(tunes.filter((t) => t.minor)).toHaveLength(2);
      for (const { notes, minor } of tunes) {
        expect(notes.filter((n) => n === (minor ? 3 : 4)).length).toBeGreaterThan(1);
        expect(notes).not.toContain(minor ? 4 : 3);
        expect(notes[0]).toBe(0);
        expect(notes.at(-1)).toBe(0);
      }
    }
  });
  it('intervals: as far apart as asked, the right way, each size before any again', () => {
    const sizes = [2, 3, 4, 5, 8];
    for (const seed of SEEDS)
      for (const way of [1, -1] as const) {
        const all = apart(sizes, way, seeded(seed));
        expect(all.map(sizeOf).sort()).toEqual(sizes);
        for (const [a, b] of all) {
          expect(Math.sign(b - a)).toBe(way);
          expect(Math.abs(a - b)).not.toBe(6);
        }
      }
  });
  it('chords: half come home, none is there twice running, and each is asked for', () => {
    for (const seed of SEEDS) {
      const ends = endings(seeded(seed));
      expect(ends.filter((e) => e.at(-1) === 1)).toHaveLength(2);
      const asked = thirds(seeded(seed));
      expect(new Set(asked.map((t) => t[2])).size).toBe(3);
      for (const line of [...ends, ...asked]) {
        expect(line[0]).toBe(1);
        expect(line.every((c, i) => c !== line[i + 1])).toBe(true);
      }
      expect([...after(seeded(seed))].sort()).toEqual([4, 4, 5, 5]);
      expect(sides(4, seeded(seed)).sort()).toEqual([0, 0, 1, 1]);
    }
  });
  it.each(POOL)('%s has its home note', (pool) => expect(POOLS[pool].pool).toContain(POOLS[pool].home));
});
