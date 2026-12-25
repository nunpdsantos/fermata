/**
 * Exercises for the ear and for the voice, made fresh each time, pure: notes to
 * name, lines to tell apart, to play back and to sing. Drawn as in make.ts, and
 * held to the rules written here by makeHeard.test.ts. Notes are half steps
 * from the lesson's C.
 */
import type { Place } from '../lesson/chords';
import { sizeOf, type Pair } from '../lesson/intervals';
import {
  dress,
  EASY,
  flatsOf,
  FULL,
  major,
  NOTES,
  OCTAVE,
  one,
  pc,
  several,
  shuffled,
  sings,
  until,
  walk,
  type Notes,
  type Random,
} from './make';
import type { Tune } from '../lesson/staff';
import type { EarStep, SingStep } from './skills';

/** Where the notes of a step are. */
type Pool = 'one' | 'three' | 'five' | 'chord' | 'octave' | 'wide' | 'minor';
export const POOLS: Record<Pool, Notes> = {
  one: { pool: [0, 2, 4, 5, 7], fresh: [], home: 0, leap: 4 },
  three: { pool: [0, 2, 4], fresh: [], home: 0, leap: 2 },
  five: { pool: [0, 2, 4, 5, 7], fresh: [], home: 0, leap: 2 },
  chord: { pool: [0, 4, 7], fresh: [], home: 0, leap: 2 },
  octave: { pool: OCTAVE, fresh: [9, 11, 12], home: 0, leap: 2 },
  wide: { pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 4 },
  minor: { pool: major(0, -3, 9), fresh: [-3, -1], span: { under: 3, over: 9 }, home: -3, leap: 2 },
};
const steps = (notes: readonly number[]) => notes.slice(1).map((n, i) => n - notes[i]);
const WIDE = [5, 7];

/**
 * A few notes to hear and give back: never the same one twice running, nor two
 * in turns; what the step is about is in it, and one of five or more comes home.
 */
export function phrase(pool: Pool, count: number, rnd: Random): number[] {
  const kind = POOLS[pool];
  const skips = pool === 'wide' ? 0.75 : pool === 'chord' ? 0.4 : pool === 'five' ? 0.15 : 0.2;
  return until(
    () => walk(count, kind, skips, rnd),
    (all) => {
      const by = steps(all);
      const wide = by.filter((d) => WIDE.includes(Math.abs(d))).length;
      return (
        by.every((d) => d !== 0 && Math.abs(d) !== 6 && Math.abs(d) <= 7) &&
        all.every((n, i) => n !== all[i + 2] || all[i + 1] !== all[i + 3]) &&
        // Two wide leaps the same way are more than a voice wants.
        by.every((d, i) => Math.abs(d) < 5 || Math.abs(by[i + 1] ?? 0) < 5 || d * by[i + 1] < 0) &&
        new Set(all).size >= Math.min(kind.pool.length, 3, count) &&
        (count < 5 || pc(all.at(-1)! - kind.home) === 0) &&
        (pool !== 'wide' || wide >= (count > 4 ? 2 : 1)) &&
        (pool !== 'octave' || count < 5 || Math.max(...all) - Math.min(...all) >= 9) &&
        (pool !== 'minor' || count < 5 || all.some((n) => kind.fresh.includes(n)))
      );
    },
  );
}
/** So many of them, no two alike. */
export const phrases = (pool: Pool, how: readonly number[], rnd: Random) =>
  several(how.length, (i) => phrase(pool, how[i], rnd));

/** Notes to name after the home note: every one of the pool before any comes again, and what to choose from. */
export function heard(pool: Pool, rnd: Random, count = 6) {
  const { pool: all, home } = POOLS[pool];
  const from = all.filter((n) => n !== home);
  const notes: number[] = [];
  while (notes.length < count)
    notes.push(
      ...until(
        () => shuffled(from, rnd),
        (x) => x[0] !== notes.at(-1),
      ),
    );
  return notes.slice(0, count).map((note) => {
    // Of a whole octave, the four nearest; the two Cs have one name.
    const near = [...all]
      .filter((n) => n === note || pc(n) !== pc(note))
      .sort((a, b) => Math.abs(a - note) - Math.abs(b - note));
    const kept: number[] = [];
    for (const n of near) if (kept.length < 4 && !kept.some((k) => pc(k) === pc(n))) kept.push(n);
    return { home, note, from: kept.sort((a, b) => a - b) };
  });
}

/** One line, and the same with one note another: which of the two was heard, or which note it was that changed. */
export interface Changed {
  line: readonly number[];
  other: readonly number[];
  /** The place of the note that is not the same. */
  at: number;
}
export function changed(pool: Pool, count: number, rnd: Random, times = 4): Changed[] {
  return several(times, () =>
    until(
      () => {
        const line = phrase(pool, count, rnd);
        // Not the first one: it is what the ear holds on to.
        const at = 1 + Math.floor(rnd() * (count - 1));
        const { pool: all } = POOLS[pool];
        const near = all.filter(
          (n) => n !== line[at] && Math.abs(all.indexOf(n) - all.indexOf(line[at])) <= 2,
        );
        const n = one(near, rnd);
        return { line, at, other: line.map((x, i) => (i === at ? n : x)) };
      },
      ({ other }) => steps(other).every((d) => d !== 0 && Math.abs(d) !== 6),
    ),
  );
}
/** Which of two was it, as often the first as the second. */
export const sides = (count: number, rnd: Random) =>
  shuffled(
    Array.from({ length: count }, (_, i) => i % 2),
    rnd,
  );

/** Two shapes to tell apart: one of them goes another way somewhere. */
export function shapes(rnd: Random, times = 4) {
  const way = (notes: readonly number[]) => steps(notes).map(Math.sign).join();
  return several(times, () =>
    until(
      () => [phrase('five', 4, rnd), phrase('five', 4, rnd)] as const,
      ([a, b]) => way(a) !== way(b),
    ),
  );
}

/** A chord on one of these roots, major or minor. */
const ROOTS = [0, 2, 4, 5, 7, 9];
export function moods(rnd: Random, count = 5) {
  const dark = sides(count + 1, rnd);
  return several(count, (i) => ({ root: one(ROOTS, rnd), minor: dark[i] === 1 }));
}
/** Five notes from the home note, bright or with the third a half step lower. */
export function colours(rnd: Random, count = 4) {
  const dark = sides(count, rnd);
  return several(count, (i) => {
    const line = until(
      () => phrase('five', 6, rnd),
      (all) => all[0] === 0 && all.filter((n) => n === 4).length > 1,
    );
    return { minor: dark[i] === 1, notes: dark[i] ? line.map((n) => (n === 4 ? 3 : n)) : line };
  });
}

/** Two notes so far apart, up or down: every size once before any comes again. */
export function apart(sizes: readonly number[], way: 1 | -1, rnd: Random, count = 5): Pair[] {
  const asked = [...shuffled(sizes, rnd), ...shuffled(sizes, rnd), ...shuffled(sizes, rnd)];
  return several(count, (i) =>
    until(
      () => {
        const two = [one(OCTAVE, rnd), one(OCTAVE, rnd)].sort((a, b) => (a - b) * way);
        return [two[0], two[1]] as const;
      },
      (pair) => pair[0] !== pair[1] && sizeOf(pair) === asked[i] && Math.abs(pair[0] - pair[1]) !== 6,
    ),
  );
}

const PLACES: readonly Place[] = [1, 4, 5];
/** Four chords, none twice running: they come home, or stop on the way. */
export function endings(rnd: Random, count = 4): Place[][] {
  const home = sides(count, rnd);
  return several(count, (i) =>
    until(
      () => [1, one(PLACES, rnd), one(PLACES, rnd), home[i] ? 1 : one([4, 5] as const, rnd)] as Place[],
      (all) => all.every((c, k) => c !== all[k + 1]),
    ),
  );
}
/** After the home chord, each of the others as often. */
export const after = (rnd: Random, count = 4): Place[] =>
  until(
    () => shuffled([4, 5, 4, 5] as Place[], rnd).slice(0, count),
    (all) => all.some((c, i) => c === all[i + 1]),
  );
/** Home, two chords, home: the third is asked for. */
export function thirds(rnd: Random, count = 4): Place[][] {
  const asked = shuffled([1, 4, 5, one([4, 5], rnd)] as Place[], rnd);
  return several(count, (i) =>
    until(
      () => [1, one([4, 5] as const, rnd), asked[i % asked.length], one([1, 5] as const, rnd)] as Place[],
      (all) => all.every((c, k) => c !== all[k + 1]),
    ),
  );
}

/** Four bars, or two, that ask and answer: to sing, or to write down. */
export function melody(kind: Notes, rnd: Random, { bars = 4, full = false } = {}): Tune {
  const chord = [0, kind === POOLS.minor ? 3 : 4, 7].map((n) => pc(kind.home + n));
  const bar = full && bars > 2 && rnd() < 0.4 ? 3 : 4;
  const how = (full ? FULL : EASY)[bar];
  const { notes, beats } = until(
    () => {
      const all = [...Array.from({ length: bars - 1 }, () => one(how.bars, rnd)), one(how.ends, rnd)];
      const beats = all.flat();
      return { beats, notes: walk(beats.length, kind, kind.leap > 1 ? 0.2 : 0, rnd) };
    },
    ({ notes, beats }) =>
      beats.length >= (bars > 2 ? 8 : 5) &&
      beats.length <= (bars > 2 ? 14 : 9) &&
      sings(notes, { ...kind, leap: Math.min(kind.leap, 3) }) &&
      chord.includes(pc(notes[0])),
  );
  return {
    notes,
    beats,
    bar,
    ...dress(kind),
    ...(flatsOf(kind.signature) && { flats: flatsOf(kind.signature) }),
  };
}

/** Which notes each step of "Ear" that asks for notes is made of. */
export const EARS: Partial<Record<EarStep, Pool>> = {
  three: 'three',
  steps: 'five',
  five: 'five',
  octave: 'octave',
};
/** What is sung in each step of "Singing": by ear first, so many notes at a time, then from the staff. */
export const SUNG: Record<
  SingStep,
  { pool: Pool; back: readonly number[]; read: readonly number[]; say: boolean }
> = {
  one: { pool: 'one', back: [1, 1, 1, 1], read: [2, 2, 2], say: false },
  three: { pool: 'three', back: [2, 3, 3], read: [4, 5], say: true },
  five: { pool: 'five', back: [3, 3, 4], read: [5, 6], say: true },
  chord: { pool: 'chord', back: [2, 3, 3], read: [4, 5], say: false },
  octave: { pool: 'octave', back: [3, 4, 4], read: [6, 7], say: true },
  wide: { pool: 'wide', back: [2, 2, 3], read: [4, 5], say: false },
  minor: { pool: 'minor', back: [3, 4, 4], read: [5, 6], say: true },
  sight: { pool: 'octave', back: [], read: [7], say: true },
};
/** The tunes of the last step are in three keys. */
export const keysOf = (step: SingStep): readonly Notes[] =>
  step === 'sight' ? NOTES.sight : [POOLS[SUNG[step].pool]];

export type { Pool };
