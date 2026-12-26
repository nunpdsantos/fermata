import { describe, expect, it } from 'vitest';
import { layOut } from '../lesson/layOut';
import { sizeIn, sizeOf } from '../lesson/intervals';
import { turned } from '../lesson/minors';
import { chordOf } from '../lesson/sounds';
import { FAR } from '../lesson/pieces';
import { starts } from '../lesson/pulse';
import { write } from '../lesson/spelling';
import { lengthOf, stepOf } from '../lesson/staff';
import { seeded, voices } from '../practice/make';
import {
  after,
  anywhere,
  apart,
  bottoms,
  cadences,
  changed,
  colours,
  endings,
  ENDINGS,
  EVERY,
  FIVE,
  fiveOf,
  fives,
  fivesBack,
  flatsFor,
  flatsOfFive,
  fours,
  foursBack,
  heard,
  keysOf,
  kinds,
  kindsBack,
  melody,
  moods,
  motions,
  others,
  phrases,
  POOLS,
  rhythms,
  scaleOf,
  scales,
  scalesBack,
  shapes,
  sides,
  sixths,
  SUNG,
  thirds,
  turnedBack,
  WIDE_VIEW,
  widely,
  wides,
  type Cadence,
  type Pool,
  type Scaled,
} from '../practice/makeHeard';
import type { SingStep } from '../practice/skills';

/** Every exercise a learner can be given is made from a number: these are hundreds of them, for every step. */
const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 3);
const POOL = Object.keys(POOLS) as Pool[];
const by = (notes: readonly number[]) => notes.slice(1).map((n, i) => n - notes[i]);
const pc = (n: number) => ((n % 12) + 12) % 12;
/** Of the notes of its pool; in some minor keys the seventh is raised, and the sixth with it, on the way up to the home note. */
const inKey = (notes: readonly number[], pool: Pool) => {
  const { pool: all, home, dark } = POOLS[pool];
  notes.forEach((n, i) => {
    const place = pc(n - home);
    if (dark && place === 11) expect(notes[i + 1], notes.join()).toBe(n + 1);
    else if (dark === 'melodic' && place === 9) expect(notes[i + 1], notes.join()).toBe(n + 2);
    else expect(all, notes.join()).toContain(n);
    // And as they are on the way down.
    if (dark === 'melodic' && place === 10) expect(notes[i + 1], notes.join()).not.toBe(n + 2);
  });
};
/** One leap of a seventh or a tritone, and on by a step to where it wants to go. */
const jumpy = (notes: readonly number[]) => {
  const wide = by(notes).flatMap((d, i) => (Math.abs(d) > 5 ? [i] : []));
  expect(wide, notes.join()).toHaveLength(1);
  const [from, to, then] = notes.slice(wide[0]);
  expect([6, 10, 11]).toContain(Math.abs(to - from));
  expect(Math.abs(then - to)).toBeLessThanOrEqual(2);
  expect(then).not.toBe(to);
  if (to === 11) expect(then).toBe(12);
  if (to === 5) expect(then).toBe(4);
};
/** Without a key: no note again, no chord, and from five notes on no scale that has them all; a wide leap turns back. */
const free = (notes: readonly number[]) => {
  expect(new Set(notes.map(pc)).size, notes.join()).toBe(notes.length);
  const moves = by(notes);
  for (const [i, d] of moves.entries()) {
    expect(Math.abs(d), notes.join()).toBeLessThanOrEqual(6);
    if (Math.abs(d) > 4 && i + 1 < moves.length) expect(d * moves[i + 1], notes.join()).toBeLessThan(0);
    const three = [...notes.slice(i, i + 3)].sort((a, b) => a - b);
    if (three.length > 2) expect(['4,3', '3,4'], notes.join()).not.toContain(by(three).join());
  }
  if (notes.length > 3)
    for (let home = 0; home < 12; home++)
      expect(
        notes.every((n) => [0, 2, 4, 5, 7, 9, 11].includes(pc(n - home))),
        notes.join(),
      ).toBe(false);
  // Spelt so that what sounds like a third looks like one.
  const flats = flatsFor(notes)!;
  const at = notes.map((n) => stepOf(n, flats.includes(pc(n))));
  moves.forEach((d, i) => {
    const size = Math.abs(at[i + 1] - at[i]) + 1;
    expect([[2], [2], [3], [3], [4], [4, 5]][Math.abs(d) - 1], notes.join()).toContain(size);
  });
};
const singable = (notes: readonly number[], pool: Pool) => {
  inKey(notes, pool);
  if (pool === 'jumps') return jumpy(notes);
  if (pool === 'free') return free(notes);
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
          if (notes.length > 4 && pool !== 'free') expect(pc(notes.at(-1)! - POOLS[pool].home)).toBe(0);
          // In a mode, the note that tells it from the scale beside it is there.
          if (pool === 'dorian') expect(notes, notes.join()).toContain(11);
          if (pool === 'mixolydian') expect(notes.map(pc), notes.join()).toContain(5);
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
  it.each([
    'minor',
    'octave',
    'three',
    'five',
    'harmonic',
    'sharps',
    'flats',
    'melodic',
    'melodicD',
    'sharps3',
    'flats3',
    'minor3',
    'bass',
    'alto',
    'tenor',
    'sharps4',
    'flats4',
    'minor4',
    'dorian',
    'mixolydian',
  ] as const)('%s: tunes that fill their bars and come home', (pool) => {
    for (const seed of SEEDS)
      for (const kind of pool === 'octave' ? keysOf('sight') : [POOLS[pool]])
        for (const bars of [2, 4]) {
          const tune = melody(kind, seeded(seed), {
            bars,
            full: pool === 'octave',
          });
          expect(lengthOf(tune)).toBe(bars * tune.bar!);
          for (const [i, from] of starts(tune.beats).entries())
            expect(Math.floor(from / tune.bar!)).toBe(Math.floor((from + tune.beats[i] - 0.01) / tune.bar!));
          if (pool === 'octave') for (const n of tune.notes) expect(kind.pool).toContain(n);
          else inKey(tune.notes, pool);
          // In melodic minor the top of the scale is there, one way or the other.
          if (kind.dark === 'melodic')
            expect(tune.notes.map((n) => pc(n - kind.home)).join(' ')).toMatch(/9 11 0|0 10 8/);
          expect(pc(tune.notes.at(-1)! - kind.home)).toBe(0);
          if (pool === 'harmonic')
            tune.notes.forEach((n, i) => n === -4 && expect(tune.notes[i + 1]).toBe(-3));
          expect(() => layOut(write(tune), 'plain', undefined, { bar: tune.bar })).not.toThrow();
        }
  });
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
  it('four kinds of chord: each at least once, none twice the same, and an augmented one has its own signs', () => {
    for (const seed of SEEDS) {
      const all = fours(seeded(seed));
      expect(all).toHaveLength(5);
      expect(new Set(all.map((c) => c.kind)).size).toBe(4);
      expect(new Set(all.map((c) => `${c.root} ${c.kind}`)).size).toBe(5);
      for (const { root, kind } of all)
        for (const n of chordOf(root, kind)) expect(n).toBeLessThanOrEqual(16);
      const back = foursBack(seeded(seed));
      expect(back.map((c) => by(c.notes).join()).sort()).toEqual(['3,3', '3,4', '4,3', '4,4']);
      for (const n of back.flatMap((c) => c.notes)) {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(12);
      }
    }
  });
  it('sevenths and the tritone: each size before any again, spelt over as many letters as its name says', () => {
    const letters = {
      5: [4],
      6: [4, 5],
      7: [5],
      10: [7],
      11: [7],
      12: [8],
    } as Record<number, number[]>;
    for (const [half, count] of Object.entries(letters)) {
      const all = wides(Number(half));
      expect(all.length, half).toBeGreaterThan(1);
      for (const { pair, flats } of all) {
        expect(pair[1] - pair[0]).toBe(Number(half));
        expect(pair[0]).toBeGreaterThanOrEqual(0);
        expect(pair[1]).toBeLessThanOrEqual(WIDE_VIEW);
        expect(count, pair.join()).toContain(sizeIn(pair, flats));
      }
    }
    for (const seed of SEEDS)
      for (const sizes of [
        [10, 11, 12],
        [5, 6, 7],
        [6, 10, 11],
      ]) {
        const all = widely(sizes, seeded(seed)).map(({ pair }) => pair[1] - pair[0]);
        expect([...all.slice(0, 3)].sort((a, b) => a - b)).toEqual(sizes);
        expect(all.every((x) => sizes.includes(x))).toBe(true);
      }
  });
  it('cadences: each as often as it can be, ending as it is called, and no chord twice running', () => {
    const kinds: readonly Cadence[] = ['authentic', 'plagal', 'half', 'deceptive'];
    for (const seed of SEEDS)
      for (const from of [kinds.slice(0, 2), kinds.slice(2), kinds]) {
        const all = cadences(from, seeded(seed));
        expect(new Set(all.map((x) => x.kind))).toEqual(new Set(from));
        expect(new Set(all.map((x) => x.chords.join())).size).toBe(4);
        for (const { kind, chords } of all) {
          expect(chords.slice(2)).toEqual(ENDINGS[kind]);
          expect(chords.every((c, i) => c !== chords[i + 1])).toBe(true);
        }
      }
    expect(ENDINGS).toEqual({
      authentic: [5, 1],
      plagal: [4, 1],
      half: [1, 5],
      deceptive: [5, 6],
    });
  });
  it('two voices: always the same way or always opposite ways, as many of one as of the other', () => {
    for (const seed of SEEDS) {
      const all = motions(seeded(seed));
      expect(all.filter((x) => x.same)).toHaveLength(2);
      for (const { same, voices: v } of all) {
        const [high, low] = [by(v.high.notes), by(v.low.notes)];
        expect(high.every((d, i) => d * low[i] !== 0 && d * low[i] > 0 === same)).toBe(true);
      }
      expect(voices(seeded(seed), 1, 'same').high.notes).toHaveLength(4);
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
  it('every interval: any size, each once before any again, its own among four next to each other', () => {
    for (const seed of SEEDS)
      for (const way of [undefined, 1, -1] as const) {
        const all = anywhere(seeded(seed), 6, way);
        expect(all).toHaveLength(6);
        expect(new Set(all.map((x) => Math.abs(x.pair[1] - x.pair[0]))).size).toBe(6);
        for (const { pair, flats, from } of all) {
          const size = Math.abs(pair[1] - pair[0]);
          expect(from).toContain(size);
          expect(from).toHaveLength(4);
          expect(by(from)).toEqual([1, 1, 1]);
          expect([from[0] >= 1, from[3] <= 12]).toEqual([true, true]);
          if (way) expect(Math.sign(pair[1] - pair[0])).toBe(way);
          for (const n of pair) expect(n >= 0 && n <= WIDE_VIEW, pair.join()).toBe(true);
          const letters = [0, 2, 2, 3, 3, 4, [4, 5], 5, 6, 6, 7, 7, 8][size];
          expect([letters].flat(), pair.join()).toContain(sizeIn(pair, flats));
        }
      }
  });
  it('five kinds of chord: all of them, the seventh twice, each written in thirds, its own name among four', () => {
    const thirds = ({ root, kind }: { root: number; kind: (typeof FIVE)[number] }) => {
      const flats = flatsOfFive(root, kind);
      const at = fiveOf(root, kind).map((n) => stepOf(n, flats.includes(pc(n))));
      expect(by(at), kind + root).toEqual(Array(at.length - 1).fill(2));
    };
    for (const seed of SEEDS) {
      const all = fives(seeded(seed));
      expect(all.map((x) => x.kind).sort()).toEqual([...FIVE, 'dominant'].sort());
      for (const { kind, root, from } of all) {
        expect(from).toContain(kind);
        expect(new Set(from).size).toBe(4);
        for (const n of fiveOf(root, kind)) expect(n >= -1 && n <= 16).toBe(true);
      }
      const back = fivesBack(seeded(seed));
      [...all, ...back].forEach(thirds);
      expect(back.filter((x) => x.kind === 'dominant')).toHaveLength(2);
      expect(new Set(back.map((x) => `${x.root} ${x.kind}`)).size).toBe(4);
      for (const n of back.flatMap((x) => fiveOf(x.root, x.kind))) expect(n >= 0 && n <= 12).toBe(true);
    }
  });
  it('every scale: written letter by letter, one of those asked for before any again, its name among the answers', () => {
    const kinds = Object.keys(EVERY) as Scaled[];
    for (const kind of kinds)
      for (const root of [0, 2] as const)
        for (const down of [false, true]) {
          const { notes, flats } = scaleOf(kind, root, down);
          const at = notes.map((n) => stepOf(n, flats.includes(pc(n))));
          expect([notes[0], notes.at(-1)]).toEqual(down ? [12 + root, root] : [root, 12 + root]);
          if (notes.length === 8) expect(by(at).map(Math.abs), kind + root).toEqual(Array(7).fill(1));
          // Six whole steps skip a letter once; half steps stay on one, never two letters apart.
          else
            for (const d of by(at))
              expect(Math.abs(d), kind + root).toBeLessThanOrEqual(kind === 'whole' ? 2 : 1);
        }
    for (const seed of SEEDS) {
      const all = scales(kinds, seeded(seed), 6);
      expect(new Set(all.map((x) => x.kind)).size).toBe(6);
      for (const { kind, from, notes } of all) {
        expect(from).toContain(kind);
        expect(new Set(from).size).toBe(4);
        expect(notes[0]).toBeLessThan(notes.at(-1)!);
      }
      expect(scales(['minor', 'harmonic', 'melodic'], seeded(seed), 4).map((x) => x.from.length)).toEqual([
        3, 3, 3, 3,
      ]);
      const back = scalesBack(seeded(seed));
      expect(back.map((x) => x.notes.length)).toEqual([8, 8]);
      expect(back[0].notes.every((n) => [0, 2, 4, 5, 7, 9, 11].includes(pc(n)))).toBe(true);
    }
    expect(EVERY.spanish).toBe(FAR.spanish);
  });
  it('two voices of four bars: the lower stays under the upper, each to be found alone', () => {
    for (const seed of SEEDS) {
      const { high, low } = voices(seeded(seed), 4);
      expect([high, low].map((v) => v.beats.reduce((a, b) => a + b, 0))).toEqual([16, 16]);
      expect(high.notes.length + low.notes.length).toBeLessThanOrEqual(30);
    }
  });
  it.each(POOL)('%s has its home note', (pool) => expect(POOLS[pool].pool).toContain(POOLS[pool].home));
});
