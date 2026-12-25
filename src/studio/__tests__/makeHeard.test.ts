import { describe, expect, it } from 'vitest';
import { layOut } from '../lesson/layOut';
import { sizeOf } from '../lesson/intervals';
import { turned } from '../lesson/minors';
import { starts } from '../lesson/pulse';
import { write } from '../lesson/spelling';
import { lengthOf } from '../lesson/staff';
import { seeded } from '../practice/make';
import {
  after,
  apart,
  bottoms,
  changed,
  colours,
  endings,
  heard,
  keysOf,
  kinds,
  kindsBack,
  melody,
  moods,
  others,
  phrases,
  POOLS,
  rhythms,
  shapes,
  sides,
  sixths,
  SUNG,
  thirds,
  turnedBack,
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
    expect(Math.abs(d), notes.join()).toBeLessThanOrEqual(pool === 'sixths' ? 9 : 7);
  }
};

describe('a few notes to give back', () => {
  it.each(Object.keys(SUNG) as SingStep[])('%s: singable, different, and home at the end', (step) => {
    const { pools, back, read } = SUNG[step];
    for (const seed of SEEDS)
      for (const [pool, how] of pools.flatMap((p) => [[p, back] as const, [p, read] as const])) {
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
          if (pool === 'sixths') expect(by(notes).some((d) => [8, 9].includes(Math.abs(d)))).toBe(true);
          if (pool === 'harmonic') {
            // The raised seventh is there, and goes home by a half step.
            expect(notes).toContain(-4);
            notes.forEach((n, i) => n === -4 && expect(notes[i + 1], notes.join()).toBe(-3));
          }
        }
      }
  });
  it.each(['minor', 'octave', 'three', 'five', 'harmonic', 'sharps', 'flats'] as const)(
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
            if (pool === 'harmonic')
              tune.notes.forEach((n, i) => n === -4 && expect(tune.notes[i + 1]).toBe(-3));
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
  it('three kinds of chord: each of them at least once, none twice the same', () => {
    for (const seed of SEEDS) {
      const all = kinds(seeded(seed));
      expect(all).toHaveLength(5);
      expect(new Set(all.map((c) => c.kind)).size).toBe(3);
      expect(new Set(all.map((c) => `${c.root} ${c.kind}`)).size).toBe(5);
      const back = kindsBack(seeded(seed));
      expect(back.map((c) => by(c).join()).sort()).toEqual(['3,3', '3,4', '4,3']);
      for (const n of back.flat()) {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(12);
      }
    }
  });
  it('chords turned over: each note at the bottom in turn, near middle C', () => {
    for (const seed of SEEDS) {
      const all = bottoms(seeded(seed));
      expect(all).toHaveLength(5);
      expect(new Set(all).size).toBe(3);
      expect(all.every((p, i) => p !== all[i + 1])).toBe(true);
      const other = others(seeded(seed));
      expect(new Set(other.map((c) => `${pc(c.root)} ${c.position}`)).size).toBe(4);
      const back = turnedBack(seeded(seed));
      for (const chord of [...other.map((c) => turned(c.root, c.position)), ...back]) {
        // The same three notes, whichever is lowest, and none of them far away.
        expect([...chord].sort((a, b) => a - b)).toEqual(chord);
        expect(['4,3', '3,5', '5,4']).toContain(by(chord).join());
        // To play them back, one octave is enough.
        const [under, over] = back.includes(chord) ? [0, 12] : [3, 14];
        for (const n of chord) {
          expect(n).toBeGreaterThanOrEqual(-under);
          expect(n).toBeLessThanOrEqual(over);
        }
      }
      expect(new Set(back.map((c) => by(c).join())).size).toBe(3);
    }
  });
  it('sixths: as many major as minor, and none twice', () => {
    for (const seed of SEEDS) {
      const all = sixths(seeded(seed));
      expect(all.filter((s) => s.minor)).toHaveLength(2);
      expect(new Set(all.map((s) => s.pair.join())).size).toBe(4);
      for (const { minor, pair } of all) {
        expect(sizeOf(pair)).toBe(6);
        expect(pair[1] - pair[0]).toBe(minor ? 8 : 9);
      }
    }
  });
  it('the rhythm of a tune: two that sound the same notes at other times', () => {
    for (const seed of SEEDS)
      for (const { from } of rhythms(seeded(seed))) {
        expect(from[0].notes).toEqual(from[1].notes);
        expect(from[0].beats).not.toEqual(from[1].beats);
        expect(lengthOf(from[0])).toBe(lengthOf(from[1]));
      }
  });
  it.each(POOL)('%s has its home note', (pool) => expect(POOLS[pool].pool).toContain(POOLS[pool].home));
});
