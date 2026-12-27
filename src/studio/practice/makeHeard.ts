/**
 * Exercises for the ear and for the voice, made fresh each time, pure: notes to
 * name, lines to tell apart, to play back and to sing. Drawn as in make.ts, and
 * held to the rules written here by makeHeard.test.ts. Notes are half steps
 * from the lesson's C.
 */
import { FLATTED, type Place } from '../lesson/chords';
import { sizeOf, type Pair } from '../lesson/intervals';
import { chordOf, HARMONIC, KINDS, turned, type Kind, type Position } from '../lesson/minors';
import { DOMINANT, FAR, MODE, type Cadence, type Far, type Mode } from '../lesson/pieces';
import {
  chordOf as four,
  KINDS as FOUR,
  MELODIC,
  STRANGE,
  WHOLES,
  type Kind as Four,
} from '../lesson/sounds';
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
  WHITE,
  type Notes,
  type Random,
} from './make';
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
  | 'alto'
  | 'sharps4'
  | 'flats4'
  | 'minor4'
  | 'dorian'
  | 'mixolydian'
  | 'free';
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
  sharps4: key(4, 4, -1),
  flats4: key(-4, -4, -4),
  minor4: { pool: major(8, 0, 12), fresh: [], signature: -4, home: 5, leap: 2, dark: true },
  // On the white keys: what is fresh is the one note that is not in minor, or in major.
  dorian: { pool: major(0, 2, 14), fresh: [11], span: { over: 14 }, home: 2, leap: 2 },
  mixolydian: { pool: major(0, -5, 7), fresh: [5, -7], span: { under: 5, over: 7 }, home: -5, leap: 2 },
  free: { pool: Array.from({ length: 13 }, (_, i) => i), fresh: [], home: 0, leap: 5 },
}; // prettier-ignore
const MODAL: readonly Pool[] = ['dorian', 'mixolydian'];
/** In a mode, the note that says which one it is has to be heard. */
const tells = (notes: readonly number[], { fresh }: Notes) => notes.some((n) => fresh.includes(n));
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

/** Do they all belong to some major scale? */
const inOneScale = (notes: readonly number[]) =>
  Array.from({ length: 12 }, (_, home) => home).some((home) =>
    notes.every((n) => WHITE.includes(pc(n - home))),
  );
/**
 * Notes without a key: none comes twice, no scale has them all once there are
 * five of them, and three in a row make no chord. Each is written so that its
 * distance from the one before can be read off the staff.
 */
export const freely = (count: number, rnd: Random): number[] =>
  until(
    () => shuffled(POOLS.free.pool, rnd).slice(0, count),
    (all) => {
      const by = steps(all);
      return (
        new Set(all.map(pc)).size === count &&
        by.every((d) => Math.abs(d) <= 6) &&
        // After a wide leap it turns back; a tritone goes on by a step.
        by.every((d, i) => Math.abs(d) < 5 || i + 1 === by.length || by[i + 1] * d < 0) &&
        by.every((d, i) => Math.abs(d) !== 6 || i + 1 === by.length || Math.abs(by[i + 1]) < 3) &&
        by.every(
          (d, i) => !by[i + 1] || d * by[i + 1] < 0 || !TRIADS.includes([d, by[i + 1]].map(Math.abs).join()),
        ) &&
        (count < 4 || !inOneScale(all)) &&
        flatsFor(all) !== undefined
      );
    },
  );
/** Major, minor and diminished chords, note by note in one direction, in every position. */
const TRIADS = ['4,3', '3,4', '3,3', '3,5', '5,4', '4,5', '5,3'];
/** Which of the black keys in such a line are written as flats, so that a third looks like a third; if there is no way, nothing. */
export const flatsFor = (notes: readonly number[]): readonly number[] | undefined => {
  const black = [...new Set(notes.map(pc).filter((n) => !WHITE.includes(n)))];
  const ways = Array.from({ length: 2 ** black.length }, (_, k) => black.filter((_, i) => (k >> i) & 1));
  return ways.find((flats) => {
    const at = notes.map((n) => stepOf(n, flats.includes(pc(n))));
    return steps(notes).every((d, i) => LETTERS[Math.abs(d)].includes(Math.abs(at[i + 1] - at[i]) + 1));
  });
};

/**
 * A few notes to hear and give back: never the same one twice running, nor two
 * in turns; what the step is about is in it, and one of five or more comes home.
 */
export function phrase(pool: Pool, count: number, rnd: Random): number[] {
  if (pool === 'jumps') return jumps(count, rnd);
  if (pool === 'free') return freely(count, rnd);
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
        (!MODAL.includes(pool) || tells(all, kind)) &&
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
const LETTERS: Record<number, readonly number[]> = {
  1: [2], 2: [2], 3: [3], 4: [3], 5: [4], 6: [4, 5], 7: [5], 8: [6], 9: [6], 10: [7], 11: [7], 12: [8],
}; // prettier-ignore
export const WIDE_VIEW = 14;
/** From which notes there is one of so many half steps, with at most one black key. */
export const wides = (half: number): Wide[] =>
  Array.from({ length: WIDE_VIEW - half + 1 }, (_, i) => i).flatMap((low) => {
    const black = [low, low + half].filter((n) => !WHITE.includes(pc(n)));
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

/** Sizes that lie next to each other, four of them, with this one among them. */
export const around = (size: number, rnd: Random): number[] => {
  const from = Math.max(1, Math.min(9, size - Math.floor(rnd() * 4)));
  return [from, from + 1, from + 2, from + 3];
};
/** Any size there is, up or down, each once before any comes again, and what to choose from. */
export const anywhere = (rnd: Random, count = 6, way?: 1 | -1) =>
  widely(
    Array.from({ length: 12 }, (_, i) => i + 1),
    rnd,
    count,
    way,
  ).map((wide) => ({ ...wide, from: around(Math.abs(wide.pair[1] - wide.pair[0]), rnd) }));

/** Chords of five kinds: the four, and the dominant with its seventh. */
export type Five = Four | 'dominant';
export const FIVE: readonly Five[] = [...FOUR, 'dominant'];
export const fiveOf = (root: number, kind: Five) =>
  kind === 'dominant' ? DOMINANT.map((n) => n + root) : four(root, kind);
const ROOTS_OF: Record<Five, readonly number[]> = { ...FROM, dominant: [0, 2, 4, 5] };
/** How its black keys are written: an augmented chord has a sharp, and so has the third of E7. */
export const flatsOfFive = (root: number, kind: Five): readonly number[] =>
  kind === 'aug' || (kind === 'dominant' && root === 4) ? [] : FLATTED;
/** Each kind once, and the seventh a second time; with three others to choose from. */
export function fives(rnd: Random, count = 6) {
  const asked = shuffled([...FIVE, 'dominant'] as Five[], rnd);
  return several(count, (i) => {
    const kind = asked[i];
    const others = shuffled(
      FIVE.filter((k) => k !== kind),
      rnd,
    ).slice(0, 3);
    return {
      kind,
      root: one(ROOTS_OF[kind], rnd),
      from: FIVE.filter((k) => k === kind || others.includes(k)),
    };
  });
}
/** Four to play back, note by note: two of them with a seventh. */
export const fivesBack = (rnd: Random) => {
  const [a, b] = shuffled([0, 2], rnd);
  return shuffled(
    [
      { kind: 'dominant' as Five, root: a },
      { kind: 'dominant' as Five, root: b },
      { kind: one(['major', 'minor'] as const, rnd) as Five, root: 2 },
      // From D the first, whose top note is then A flat; from C the other, up to G sharp.
      one(
        [
          { kind: 'dim' as Five, root: 2 },
          { kind: 'aug' as Five, root: 0 },
        ],
        rnd,
      ),
    ],
    rnd,
  );
};

/** Every scale of the course, from C or D. */
export type Scaled = Mode | 'harmonic' | 'melodic' | Far | 'chromatic' | 'whole';
export const EVERY: Record<Scaled, readonly number[]> = {
  ...MODE,
  harmonic: HARMONIC,
  melodic: MELODIC,
  ...FAR,
  chromatic: STRANGE.chromatic,
  whole: WHOLES,
};
/** The flats of each, from C and from D; what else is black is a sharp. */
const FLAT_IN: Record<Scaled, readonly [fromC: readonly number[], fromD: readonly number[]]> = {
  major: [[], []],
  minor: [[3, 8, 10], [10]],
  dorian: [[3, 10], []],
  mixolydian: [[10], []],
  lydian: [[], []],
  phrygian: [[1, 3, 8, 10], [3, 10]],
  harmonic: [[3, 8], [10]],
  melodic: [[3], []],
  spanish: [[1, 8, 10], [3, 10]],
  hungarian: [[3, 8], [10]],
  chromatic: [[], []],
  whole: [[], [10]],
}; // prettier-ignore
export const scaleOf = (kind: Scaled, root: 0 | 2, down = false) => ({
  notes: (down ? [...EVERY[kind]].reverse() : EVERY[kind]).map((n) => n + root),
  flats: kind === 'chromatic' && down ? [1, 3, 6, 8, 10] : FLAT_IN[kind][root ? 1 : 0],
});
/** Scales to tell apart: every one of these before any comes again; with `down`, some of them the other way. */
export function scales(kinds: readonly Scaled[], rnd: Random, count: number, down = false) {
  const asked = [...shuffled(kinds, rnd), ...shuffled(kinds, rnd)];
  return several(count, (i) => {
    const kind = asked[i];
    const others = shuffled(
      kinds.filter((k) => k !== kind),
      rnd,
    ).slice(0, 3);
    return {
      kind,
      ...scaleOf(kind, one([0, 2] as const, rnd), down && rnd() < 0.5),
      from: kinds.filter((k) => k === kind || others.includes(k)),
    };
  });
}
/** One from each family to play back, on as few black keys as it has. */
export const scalesBack = (rnd: Random) => [
  { kind: 'dorian' as Scaled, ...scaleOf('dorian', 2) },
  ...shuffled(['harmonic', 'spanish', 'hungarian'] as const, rnd)
    .slice(0, 1)
    .map((kind) => ({ kind: kind as Scaled, ...scaleOf(kind, 0) })),
];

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
      (!MODAL.some((p) => POOLS[p] === kind) || tells(sung, kind)) &&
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
  four: { pools: ['flats4', 'sharps4', 'minor4'], back: [3, 4, 4], read: [5, 6, 6], say: true },
  modes: { pools: ['dorian', 'mixolydian'], back: [4, 4, 5], read: [5, 6], say: true },
  free: { pools: ['free'], back: [3, 3, 4], read: [4, 4, 5], say: false },
  // Whatever the course has been through; useSinging.tsx deals them out.
  all: {
    pools: ['sharps4', 'flats4', 'minor4', 'melodic', 'dorian', 'mixolydian', 'bass', 'alto', 'tenor'],
    back: [],
    read: [6, 6, 7],
    say: true,
  },
};
/** The tunes of grade 2's last step are in three keys. */
export const keysOf = (step: SingStep): readonly Notes[] =>
  step === 'sight' ? NOTES.sight : SUNG[step].pools.map((p) => POOLS[p]);

export type { Pool };
