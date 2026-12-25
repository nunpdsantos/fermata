/**
 * Exercises for the ear and for the voice, made fresh each time, pure: notes to
 * name, lines to tell apart, to play back and to sing. Drawn as in make.ts, and
 * held to the rules written here by makeHeard.test.ts. Notes are half steps
 * from the lesson's C.
 */
import type { Place } from '../lesson/chords';
import { sizeOf, type Pair } from '../lesson/intervals';
import { chordOf, KINDS, turned, type Kind, type Position } from '../lesson/minors';
import { chordOf as four, KINDS as FOUR, type Kind as Four } from '../lesson/sounds';
import { stepOf } from '../lesson/staff';
import {
  dress,
  EASY,
  flatsOf,
  FULL,
  key,
  leads,
  major,
  NOTES,
  OCTAVE,
  one,
  pc,
  raised,
  several,
  shuffled,
  sings,
  until,
  voices,
  walk,
  type Notes,
  type Random,
} from './make';
import type { Cadence } from '../lesson/pieces';
import type { Tune } from '../lesson/staff';
import type { SingStep } from './skills';

/** Where the notes of a step are. */
type Pool =
  | 'one'
  | 'three'
  | 'five'
  | 'chord'
  | 'octave'
  | 'wide'
  | 'minor'
  | 'harmonic'
  | 'sixths'
  | 'sharps'
  | 'flats'
  | 'melodic'
  | 'melodicD'
  | 'sharps3'
  | 'flats3'
  | 'minor3'
  | 'jumps'
  | 'bass'
  | 'tenor'
  | 'alto';
export const POOLS: Record<Pool, Notes> = {
  one: { pool: [0, 2, 4, 5, 7], fresh: [], home: 0, leap: 4 },
  three: { pool: [0, 2, 4], fresh: [], home: 0, leap: 2 },
  five: { pool: [0, 2, 4, 5, 7], fresh: [], home: 0, leap: 2 },
  chord: { pool: [0, 4, 7], fresh: [], home: 0, leap: 2 },
  octave: { pool: OCTAVE, fresh: [9, 11, 12], home: 0, leap: 2 },
  wide: { pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 4 },
  minor: { pool: major(0, -3, 9), fresh: [-3, -1], span: { under: 3, over: 9 }, home: -3, leap: 2 },
  harmonic: { pool: [-4, -3, -1, 0, 2, 4, 5], fresh: [-4], span: { under: 5, over: 7 }, home: -3, leap: 2 },
  sixths: { pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 5 },
  sharps: key(2, 2, 2),
  flats: key(-2, -2, -2),
  // The natural notes: on the way up to the home note the sixth and the seventh are raised (`raised`).
  melodic: { pool: major(0, -3, 9), fresh: [], span: { under: 3, over: 9 }, home: -3, leap: 2, dark: 'melodic' },
  melodicD: { pool: major(5, 2, 14), fresh: [], span: { under: -2, over: 14 }, signature: -1, home: 2, leap: 2, dark: 'melodic' },
  sharps3: key(3, -3, -3),
  flats3: key(-3, 3, -2),
  minor3: { pool: major(3, 0, 12), fresh: [], signature: -3, home: 0, leap: 2, dark: true },
  jumps: { pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 2 },
  bass: { pool: OCTAVE, fresh: OCTAVE, clef: 'bass', home: 0, leap: 2 },
  tenor: { pool: OCTAVE, fresh: OCTAVE, clef: 'tenor', home: 0, leap: 2 },
  alto: { pool: major(0, 5, 17), fresh: [], span: { under: -5, over: 17 }, clef: 'alto', home: 12, leap: 2 },
}; // prettier-ignore
const inMinor = ({ pool, home }: Notes) => pool.some((n) => pc(n - home) === 3);
/** In minor, the raised seventh goes on to the note it leads to. */
const resolves = (notes: readonly number[], kind: Notes) =>
  !inMinor(kind) || notes.every((n, i) => pc(n - kind.home) !== 11 || notes[i + 1] === n + 1);
const steps = (notes: readonly number[]) => notes.slice(1).map((n, i) => n - notes[i]);
const WIDE: Partial<Record<Pool, readonly number[]>> = { wide: [5, 7], sixths: [8, 9] };

/** The top of a melodic scale: up with its sixth and seventh raised, or down with both as they are. */
const topped = (notes: readonly number[], { home }: Notes) => {
  const at = notes.map((n) => pc(n - home)).join(' ');
  return at.includes('9 11 0') || at.includes('0 10 8');
};
/** Leaps as wide as a seventh, or of a tritone, and where each wants to go: B up to C, F down to E, and after a minor seventh back the way it came. */
const HUGE = [
  [5, 11, 12],
  [11, 5, 4],
  [0, 11, 12],
  [2, 12, 11],
  [12, 2, 4],
] as const;
/** One such leap, no more; the rest goes by steps and skips, and home. */
const jumps = (count: number, rnd: Random) =>
  until(
    () => {
      const leap = one(HUGE, rnd);
      const before = Math.floor(rnd() * (count - 2));
      const go = (n: number, from: number) =>
        walk(n + 1, POOLS.octave, 0.35, rnd, OCTAVE.indexOf(from)).slice(1);
      return [...go(before, leap[0]).reverse(), ...leap, ...go(count - 3 - before, leap[2])];
    },
    (all) =>
      steps(all).every((d, i) => d !== 0 && (Math.abs(d) !== 6 || Math.abs(all[i + 2] - all[i + 1]) === 1)) &&
      steps(all).filter((d) => Math.abs(d) > 4).length === 1 &&
      all.every((n, i) => n !== all[i + 2] || all[i + 1] !== all[i + 3]) &&
      (count < 4 || pc(all.at(-1)!) === 0),
  );

/**
 * A few notes to hear and give back: never the same one twice running, nor two
 * in turns; what the step is about is in it, and one of five or more comes home.
 */
export function phrase(pool: Pool, count: number, rnd: Random): number[] {
  if (pool === 'jumps') return jumps(count, rnd);
  const kind = POOLS[pool];
  const [far, most] = [WIDE[pool], pool === 'sixths' ? 9 : 7];
  const skips = far ? 0.75 : pool === 'chord' ? 0.4 : pool === 'five' ? 0.15 : 0.2;
  return until(
    () => raised(walk(count, kind, kind.dark === 'melodic' ? 0.12 : skips, rnd), kind),
    (all) => {
      const by = steps(all);
      const wide = by.filter((d) => far?.includes(Math.abs(d))).length;
      return (
        by.every((d) => d !== 0 && Math.abs(d) !== 6 && Math.abs(d) <= most) &&
        all.every((n, i) => n !== all[i + 2] || all[i + 1] !== all[i + 3]) &&
        // Two wide leaps the same way are more than a voice wants.
        by.every((d, i) => Math.abs(d) < 5 || Math.abs(by[i + 1] ?? 0) < 5 || d * by[i + 1] < 0) &&
        new Set(all).size >= Math.min(kind.pool.length, 3, count) &&
        (count < 5 || pc(all.at(-1)! - kind.home) === 0) &&
        (!far || wide >= (count > 4 ? 2 : 1)) &&
        resolves(all, kind) &&
        (kind.dark !== 'melodic' || topped(all, kind)) &&
        (kind.dark !== true ||
          (count < 5 && all.every((n) => pc(n - kind.home) !== 11)) ||
          leads(all, kind)) &&
        (pool !== 'octave' || count < 5 || Math.max(...all) - Math.min(...all) >= 9) &&
        (!inMinor(kind) ||
          !kind.fresh.length ||
          count < (pool === 'minor' ? 5 : 3) ||
          all.some((n) => kind.fresh.includes(n)))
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
/** Chords of three kinds, each of them once before any comes again; the two that sound most alike most often. */
const ON: Record<Kind, readonly number[]> = { major: [0, 5, 7], minor: [2, 4, 9], dim: [-1, 2, 4] };
export function kinds(rnd: Random, count = 5) {
  const asked = [...shuffled(KINDS, rnd), ...shuffled(['minor', 'dim'] as const, rnd)];
  return several(count, (i) => ({ kind: asked[i], root: one(ON[asked[i]], rnd) }));
}
/** One of each kind, note by note, to play back; all of it within the octave. */
export const kindsBack = (rnd: Random) =>
  shuffled(KINDS, rnd).map((kind) =>
    chordOf(one({ major: [0, 5], minor: [2, 4], dim: [2, 4] }[kind], rnd), kind),
  );

/** Chords of four kinds, each of them once, and one of the two strange ones again. */
const FROM: Record<Four, readonly number[]> = { ...ON, aug: [0, 5, 7] };
export function fours(rnd: Random, count = 5) {
  const asked = [...shuffled(FOUR, rnd), one(['dim', 'aug'] as const, rnd)];
  return several(count, (i) => ({ kind: asked[i], root: one(FROM[asked[i]], rnd) }));
}
/** One of each, note by note, to play back; all of it within the octave. An augmented one has a sharp, the others flats. */
export const foursBack = (rnd: Random) =>
  shuffled(FOUR, rnd).map((kind) => ({
    kind,
    notes: four(one({ major: [0, 5], minor: [2, 4], dim: [2, 4], aug: [0] }[kind], rnd), kind),
  }));

/** Two notes by the half steps between them, spelt so that the staff counts the same: a seventh over seven letters. */
export interface Wide {
  pair: Pair;
  flats: readonly number[];
}
const LETTERS: Record<number, readonly number[]> = { 5: [4], 6: [4, 5], 7: [5], 10: [7], 11: [7], 12: [8] };
export const WIDE_VIEW = 14;
/** From which notes there is one of so many half steps, with at most one black key. */
export const wides = (half: number): Wide[] =>
  Array.from({ length: WIDE_VIEW - half + 1 }, (_, i) => i).flatMap((low) => {
    const black = [low, low + half].filter((n) => ![0, 2, 4, 5, 7, 9, 11].includes(pc(n)));
    if (black.length > 1) return [];
    const flats = [[], black.map(pc)].find((f) => {
      const [a, b] = [low, low + half].map((n) => stepOf(n, f.includes(pc(n))));
      return LETTERS[half].includes(b - a + 1);
    });
    return flats ? [{ pair: [low, low + half] as const, flats }] : [];
  });
/** So far apart, up or down: every size once before any comes again. */
export function widely(sizes: readonly number[], rnd: Random, count = 5, way: 1 | -1 = 1): Wide[] {
  const asked = [...shuffled(sizes, rnd), ...shuffled(sizes, rnd)];
  return several(count, (i) => {
    const { pair, flats } = one(wides(asked[i]), rnd);
    return { pair: way > 0 ? pair : ([pair[1], pair[0]] as const), flats };
  });
}

/** How a line of chords ends. */
export type { Cadence };
/** The last two chords of each. */
export const ENDINGS: Record<Cadence, readonly [Place, Place]> = {
  authentic: [5, 1],
  plagal: [4, 1],
  half: [1, 5],
  deceptive: [5, 6],
};
/** Two chords before the last two, so that no chord comes twice running. */
const BEFORE: Record<Cadence, readonly (readonly [Place, Place])[]> = {
  authentic: [[1, 4], [1, 6], [6, 4]],
  plagal: [[1, 5], [1, 6]],
  half: [[1, 4], [1, 6], [1, 5]],
  deceptive: [[1, 4], [1, 6], [6, 4]],
}; // prettier-ignore
export const cadences = (kinds: readonly Cadence[], rnd: Random, count = 4) => {
  const asked = [...shuffled(kinds, rnd), ...shuffled(kinds, rnd), ...shuffled(kinds, rnd)];
  return several(count, (i): { kind: Cadence; chords: readonly Place[] } => ({
    kind: asked[i],
    chords: [...one(BEFORE[asked[i]], rnd), ...ENDINGS[asked[i]]],
  }));
};

/** Two voices, note against note: do they go the same way, or opposite ways? */
export function motions(rnd: Random, count = 4) {
  const same = sides(count, rnd);
  return several(count, (i) => ({
    same: same[i] === 1,
    voices: voices(rnd, 1, same[i] ? 'same' : 'other'),
  }));
}

/** One chord with each of its notes at the bottom in turn, and then two of them again; none twice running. */
export const bottoms = (rnd: Random): Position[] =>
  until(
    () => [...shuffled([0, 1, 2] as const, rnd), ...shuffled([0, 1, 2] as const, rnd).slice(0, 2)],
    (all) => all.every((p, i) => p !== all[i + 1]),
  );
/** The chords of F and of G, turned so that they stay near the lesson's C. */
export function others(rnd: Random, count = 4) {
  const all = shuffled(
    [5, 7].flatMap((root) =>
      ([0, 1, 2] as const).map((position) => ({ root: position ? root - 12 : root, position })),
    ),
    rnd,
  );
  return all.slice(0, count);
}
/** Three chords, each with another note at the bottom, to play back from there; all within the octave. */
export const turnedBack = (rnd: Random) =>
  shuffled([turned(one([0, 5], rnd), 0), turned(0, 1), turned(one([-7, -5], rnd), 2)], rnd);
/** Sixths of both kinds, from these notes up. */
const SIXTHS = { major: [0, 2, 3, 5], minor: [2, 4] } as const;
export function sixths(rnd: Random, count = 4) {
  const small = sides(count, rnd);
  return several(count, (i) => {
    const from = one<number>(small[i] ? SIXTHS.minor : SIXTHS.major, rnd);
    return { minor: small[i] === 1, pair: [from, from + (small[i] ? 8 : 9)] as const };
  });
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
  const chord = [0, inMinor(kind) ? 3 : 4, 7].map((n) => pc(kind.home + n));
  const bar = full && bars > 2 && rnd() < 0.4 ? 3 : 4;
  const how = (full ? FULL : EASY)[bar];
  const drawn = until(
    () => {
      const all = [...Array.from({ length: bars - 1 }, () => one(how.bars, rnd)), one(how.ends, rnd)];
      const beats = all.flat();
      const notes = walk(beats.length, kind, kind.leap > 1 ? 0.2 : 0, rnd);
      return { beats, notes, sung: raised(notes, kind) };
    },
    ({ notes, beats, sung }) =>
      beats.length >= (bars > 2 ? 8 : 5) &&
      beats.length <= (bars > 2 ? 14 : 9) &&
      sings(notes, { ...kind, leap: Math.min(kind.leap, 3) }) &&
      resolves(sung, kind) &&
      (kind.dark !== 'melodic' || topped(sung, kind)) &&
      (kind.dark !== true || leads(sung, kind)) &&
      chord.includes(pc(notes[0])),
  );
  const { sung: notes, beats } = drawn;
  return {
    notes,
    beats,
    bar,
    ...dress(kind),
    ...(flatsOf(kind.signature) && { flats: flatsOf(kind.signature) }),
  };
}

/** A tune of two bars, and its notes with another rhythm: which of the two rhythms was it? */
export function rhythms(rnd: Random, count = 4) {
  const right = sides(count, rnd);
  return several(count, (i) => {
    const [tune, other] = until(
      () => [melody(POOLS.five, rnd, { bars: 2 }), melody(POOLS.five, rnd, { bars: 2 })] as const,
      ([a, b]) => a.notes.length === b.notes.length && a.beats.join() !== b.beats.join(),
    );
    const two = [tune, { ...tune, beats: other.beats }] as const;
    return { from: right[i] ? ([two[1], two[0]] as const) : two, right: right[i] as 0 | 1 };
  });
}

/** What is sung in each step of "Singing": by ear first, so many notes at a time, then from the staff. */
export const SUNG: Record<
  SingStep,
  { pools: readonly Pool[]; back: readonly number[]; read: readonly number[]; say: boolean }
> = {
  one: { pools: ['one'], back: [1, 1, 1, 1], read: [2, 2, 2], say: false },
  three: { pools: ['three'], back: [2, 3, 3], read: [4, 5], say: true },
  five: { pools: ['five'], back: [3, 3, 4], read: [5, 6], say: true },
  chord: { pools: ['chord'], back: [2, 3, 3], read: [4, 5], say: false },
  octave: { pools: ['octave'], back: [3, 4, 4], read: [6, 7], say: true },
  wide: { pools: ['wide'], back: [2, 2, 3], read: [4, 5], say: false },
  minor: { pools: ['minor'], back: [3, 4, 4], read: [5, 6], say: true },
  sight: { pools: ['octave'], back: [], read: [7], say: true },
  harmonic: { pools: ['harmonic'], back: [3, 4, 4], read: [5, 6], say: true },
  sixths: { pools: ['sixths'], back: [2, 3, 3], read: [4, 5], say: false },
  keys: { pools: ['sharps', 'flats'], back: [3, 4, 4], read: [5, 6], say: true },
  two: { pools: ['five'], back: [], read: [], say: false },
  melodic: { pools: ['melodic', 'melodicD'], back: [4, 4, 5], read: [5, 6], say: true },
  signs: { pools: ['sharps3', 'flats3', 'minor3'], back: [3, 4, 4], read: [5, 6, 6], say: true },
  jumps: { pools: ['jumps'], back: [3, 3, 3], read: [5, 6], say: false },
  clefs: { pools: ['bass', 'alto', 'tenor'], back: [], read: [5, 5, 6], say: true },
};
/** The tunes of grade 2's last step are in three keys. */
export const keysOf = (step: SingStep): readonly Notes[] =>
  step === 'sight' ? NOTES.sight : SUNG[step].pools.map((p) => POOLS[p]);

export type { Pool };
