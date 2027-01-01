/**
 * Exercises about scales, keys, intervals and chords, made fresh each time,
 * pure: what to build on the instrument, and what to tell by eye. Drawn as in
 * make.ts, and held to the rules written here by makeBuilt.test.ts. Notes are
 * half steps from the lesson's C.
 */
import { SEVENTH } from '../lesson/building';
import type { Changes, Place } from '../lesson/chords';
import type { Span } from '../lesson/highLow';
import { sizeIn, type Pair } from '../lesson/intervals';
import { HARMONIC, NATURAL } from '../lesson/minors';
import { MODE, type Cadence, type Mode } from '../lesson/pieces';
import { BLUES_SCALE, PENTA } from '../lesson/playing';
import { KIND, MELODIC, type Kind } from '../lesson/sounds';
import { signed } from '../lesson/spelling';
import { stepOf, type Tune } from '../lesson/staff';
import { NOTES, one, pc, several, shuffled, until, WHITE, type Notes, type Random } from './make';
import { cadences, ENDINGS, melody, POOLS } from './makeHeard';
import type { BuildStep } from './skills';

// ---- How it is written. ----

/**
 * Which black keys are named after the note above, so that from one note to the
 * next there are as many letters as `by` says: one in a scale, two in a chord.
 * All the lines have to agree. Nothing where that takes an E sharp or a double
 * flat, which the lessons do not write.
 */
export function flatsBy(
  lines: readonly { notes: readonly number[]; by: readonly number[] | number }[],
): readonly number[] | undefined {
  const dark = [...new Set(lines.flatMap((l) => l.notes.map(pc)))].filter((n) => !WHITE.includes(n));
  return Array.from({ length: 2 ** dark.length }, (_, k) => dark.filter((_, i) => k & (1 << i))).find(
    (flats) =>
      lines.every(({ notes, by }) => {
        const at = notes.map((n) => stepOf(n, flats.includes(pc(n))));
        return at.every((s, i) => !i || s - at[i - 1] === (typeof by === 'number' ? by : by[i - 1]));
      }),
  );
}
/** Home where all of what is built on it stays near the lesson's octave: A, B flat and B are the ones below C. */
const near = (root: number) => (pc(root) > 8 ? pc(root) - 12 : pc(root));

// ---- Scales. ----

export type ScaleKind =
  Mode | 'harmonic' | 'melodic' | 'penta' | 'pentaMinor' | 'blues' | 'fiveMajor' | 'fiveMinor';
/** Half steps from home, and how many letters from one note to the next where that is not always one. */
export const SCALE: Record<ScaleKind, { notes: readonly number[]; by: number | readonly number[] }> = {
  ...(Object.fromEntries(Object.entries(MODE).map(([k, notes]) => [k, { notes, by: 1 }])) as Record<
    Mode,
    { notes: readonly number[]; by: 1 }
  >),
  minor: { notes: NATURAL, by: 1 },
  harmonic: { notes: HARMONIC, by: 1 },
  melodic: { notes: MELODIC, by: 1 },
  penta: { notes: PENTA, by: [1, 1, 2, 1, 2] },
  pentaMinor: { notes: [0, 3, 5, 7, 10, 12], by: [2, 1, 1, 2, 1] },
  blues: { notes: BLUES_SCALE, by: [2, 1, 1, 0, 2, 1] },
  fiveMajor: { notes: [0, 2, 4, 5, 7], by: 1 },
  fiveMinor: { notes: [0, 2, 3, 5, 7], by: 1 },
};
export interface Scale {
  root: number;
  kind: ScaleKind;
  notes: readonly number[];
  flats: readonly number[];
  span: Span;
}
export function scaleOn(home: number, kind: ScaleKind): Scale {
  const root = near(home);
  const notes = SCALE[kind].notes.map((n) => n + root);
  const flats = flatsBy([{ notes, by: SCALE[kind].by }]);
  if (!flats) throw new Error(`No way to write ${kind} on ${home}`);
  return { root, kind, notes, flats, span: { under: -root, over: root + 12 } };
}
/** From the top down. */
export const down = (s: Scale): Scale => ({ ...s, notes: [...s.notes].reverse() });

// ---- Chords. ----

export type ChordKind = Kind | 'major7' | 'minor7' | 'dominant';
export const CHORD: Record<ChordKind, readonly number[]> = {
  ...KIND,
  major7: SEVENTH.major,
  minor7: SEVENTH.minor,
  dominant: SEVENTH.dominant,
};
export interface Chord {
  root: number;
  kind: ChordKind;
  /** From the lowest up; turned over, the root is not the first. */
  notes: readonly number[];
  flats: readonly number[];
  position: number;
}
/** What of the instrument is needed for any of them. */
export const THREES: Span = { under: 3, over: 17 };
export const FOURS: Span = { under: 5, over: 17 };
/** From C up to G sharp as they are, the others below; the four notes of a seventh chord begin no higher than F sharp. */
export function chordOn(home: number, kind: ChordKind, position = 0): Chord {
  const upright = CHORD[kind].map((n) => n + pc(home));
  const flats = flatsBy([{ notes: upright, by: 2 }]);
  if (!flats) throw new Error(`No way to write ${kind} on ${home}`);
  const turned = [...upright.slice(position), ...upright.slice(0, position).map((n) => n + 12)];
  const most = upright.length > 3 ? 6 : 8;
  const by = pc(turned[0]) > most ? pc(turned[0]) - 12 - turned[0] : pc(turned[0]) - turned[0];
  return { root: near(home), kind, notes: turned.map((n) => n + by), flats, position };
}
const same = (a: Chord, b: Chord) => pc(a.root) === pc(b.root) && a.kind === b.kind;

// ---- Keys. ----

/** Home of the major key with so many sharps, or below nought flats, and of its relative minor. */
export const majorHome = (signature: number) => pc(signature * 7);
export const minorHome = (signature: number) => pc(signature * 7 - 3);

// ---- What is asked. ----

export type Move = 'step' | 'size' | 'kind' | 'relative';
/** One screen of a step; `hint`: it says how it is done. */
export type Exercise =
  /** One note to find from another, each pair by itself. */
  | { is: 'moves'; ask: Move; asks: readonly Pair[]; flats: readonly number[]; hint?: boolean }
  /** A line to find by half and whole steps. */
  | { is: 'walk'; line: readonly number[]; flats: readonly number[] }
  /** A scale to play: with `told`, step by step. */
  | { is: 'climb'; scale: Scale; told?: boolean; hint?: boolean }
  /** Two notes: a half step or a whole one, how far apart, or which kind. */
  | { is: 'pairs';
      ask: 'step' | 'size' | 'kind';
      cards: readonly { pair: Pair; flats: readonly number[]; from: readonly number[] }[];
    }
  /** Five notes of a scale, one of them wrong; `whole`: as they should be. */
  | { is: 'wrong'; cards: readonly { scale: Scale; whole: readonly number[]; notes: readonly number[]; flats: readonly number[]; right: number }[] }
  /** Which scale is it? */
  | { is: 'scales'; from: readonly ScaleKind[]; cards: readonly Scale[] }
  /** Which note of a mode is not in the plain major or minor scale? */
  | { is: 'tells'; cards: readonly { scale: Scale; plain: 'major' | 'minor'; notes: readonly number[]; right: number }[] }
  /** The key a signature stands for; `round`: asked for by the major key, on the circle of fifths. */
  | { is: 'keys'; minor?: boolean; round?: boolean; cards: readonly { signature: number; from: readonly number[] }[] }
  /** Written without its sign: which note needs one? */
  | { is: 'needs'; cards: readonly { signature: number; notes: readonly number[]; right: number }[] }
  /** Which notes does a key change? */
  | { is: 'signs'; cards: readonly { signature: number; from: readonly number[] }[] }
  /** Chords to build; `given`: how many notes are there from the start. */
  | { is: 'stack'; rounds: readonly { chord: Chord; given?: number; degree?: number; home?: number }[]; hint?: boolean }
  /** Which chord is it? */
  | { is: 'chords'; cards: readonly { chord: Chord; from: readonly Chord[] }[] }
  | { is: 'kinds'; from: readonly Kind[]; cards: readonly Chord[] }
  | { is: 'positions'; cards: readonly Chord[] }
  /** The chord on one of the notes of a scale: which one, or on which. */
  | { is: 'degrees'; back?: boolean; cards: readonly { home: number; degree: number; chord: Chord; from: readonly Chord[]; degrees: readonly number[] }[] }
  /** The note that is missing on top. */
  | { is: 'tops'; cards: readonly { chord: Chord; from: readonly number[] }[] }
  | { is: 'cadences'; cards: readonly { kind: Cadence; chords: readonly Place[] }[] }
  | { is: 'endings'; cards: readonly { kind: Cadence; chords: readonly Place[]; hidden: number; from: readonly Place[] }[] }
  | { is: 'pads'; line: Changes; pads: readonly Place[]; timed?: boolean }
  | { is: 'time'; tunes: readonly Tune[]; scales?: readonly Scale[] }; // prettier-ignore
export type Exercises = Readonly<Record<string, Exercise>>;

/** How many questions in one go. */
const CARDS = 5;

/** So many pairs from white keys, half and whole steps, that can all be written together; `up`: 1, or -1. */
function byStep(up: 1 | -1, rnd: Random) {
  return until(
    () => {
      const asks = several(CARDS, () => {
        const from = one([0, 2, 4, 5, 7, 9, 11, 12], rnd);
        return [from, from + up * one([1, 2], rnd)] as const;
      });
      return { asks, flats: flatsBy(asks.map((notes) => ({ notes, by: up }))) };
    },
    ({ asks, flats }) =>
      !!flats &&
      asks.every(([a, b], i) => b >= 0 && b <= 12 && a !== asks[i + 1]?.[0]) &&
      // Both kinds, and at least two black keys.
      [1, 2].every((d) => asks.filter(([a, b]) => Math.abs(b - a) === d).length > 1) &&
      asks.filter(([, b]) => !WHITE.includes(pc(b))).length > 1,
  );
}
/** Six steps up and down, within the octave, that come back to where they began or end a step from it. */
function wander(rnd: Random) {
  return until(
    () => {
      const line = [one([2, 4, 5, 7], rnd)];
      while (line.length < 7) line.push(line.at(-1)! + one([1, 2, -1, -2], rnd));
      const by = line.slice(1).map((n, i) => Math.sign(n - line[i]));
      return { line, by, flats: flatsBy([{ notes: line, by }]) };
    },
    ({ line, by, flats }) =>
      !!flats &&
      Math.min(...line) >= 0 &&
      Math.max(...line) <= 12 &&
      new Set(line).size > 4 &&
      new Set(by).size === 2 &&
      line.some((n) => !WHITE.includes(pc(n))) &&
      Math.abs(line.at(-1)! - line[0]) < 3,
  );
}
/** Two notes a half or a whole step apart, one of them black, or the two places where the white ones are neighbours. */
const steps = (rnd: Random) => {
  const all = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].flatMap((n) =>
    ([1, 2] as const).map((d) => [n, n + d] as const),
  );
  const half = shuffled([true, false, true, false, rnd() < 0.5], rnd);
  return several(CARDS, (i) => {
    const pair = one(
      all.filter(([a, b]) => (b - a === 1) === half[i]),
      rnd,
    );
    return { pair, flats: flatsBy([{ notes: pair, by: 1 }])!, from: [1, 2] };
  });
};
/** Intervals on the white keys, up. */
const WHITES = Array.from({ length: 15 }, (_, i) => i).filter((n) => WHITE.includes(pc(n)));
const whites = (sizes: readonly number[], most: number): Pair[] =>
  WHITES.flatMap((a, i) => sizes.map((s) => [a, WHITES[i + s - 1]] as const)).filter(
    ([, b]) => b !== undefined && b <= most,
  );
/** Four sizes that go together, with this one among them. */
const around = (size: number, rnd: Random) => {
  const from = Math.min(5, Math.max(2, size - Math.floor(rnd() * 4)));
  return [from, from + 1, from + 2, from + 3];
};
/** By how many half steps, and how many letters that takes. */
const LETTERS: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 2,
  5: 3,
  7: 4,
  8: 5,
  9: 5,
  10: 6,
  11: 6,
  12: 7,
};
const wide = (half: number): { pair: Pair; flats: readonly number[] }[] =>
  Array.from({ length: 13 }, (_, a) => [a, a + half] as const).flatMap((pair) => {
    const flats = flatsBy([{ notes: pair, by: LETTERS[half] }]);
    // From a white key, or from F sharp, B flat and E flat.
    return flats && pair[1] <= 14 && ![1, 8].includes(pc(pair[0])) ? [{ pair, flats }] : [];
  });
/** So many of them, of every kind in turn. */
const apart = (halves: readonly number[], rnd: Random) => {
  const asked = [...shuffled(halves, rnd), ...shuffled(halves, rnd), ...shuffled(halves, rnd)];
  return several(CARDS, (i) => one(wide(asked[i]), rnd));
};
/** The same to find, all of them written together. */
const reach = (halves: readonly number[], rnd: Random) =>
  until(
    () => {
      const asks = apart(halves, rnd).map((x) => x.pair);
      return { asks, flats: flatsBy(asks.map((notes) => ({ notes, by: LETTERS[notes[1] - notes[0]] }))) };
    },
    ({ asks, flats }) =>
      !!flats && asks.every(([a], i) => WHITE.includes(pc(a)) && a <= 11 && a !== asks[i + 1]?.[0]),
  );

/** Half a scale: up to the fourth note, or from the fifth on. More would be too small to touch on a phone. */
const HALF = 4;
/** Half a scale, one of them a half step off on the same line or space; never the home note. */
export function spoilt(scale: Scale, rnd: Random) {
  return until(
    () => {
      const low = rnd() < 0.5;
      const whole = low ? scale.notes.slice(0, HALF) : scale.notes.slice(-HALF);
      const right = Math.floor(rnd() * (HALF - 1)) + (low ? 1 : 0);
      const by = one([1, -1], rnd);
      const notes = whole.map((n, i) => (i === right ? n + by : n));
      return { scale, whole, notes, right, flats: flatsBy([{ notes, by: 1 }]) };
    },
    ({ whole, right, flats }) =>
      !!flats &&
      // Every other note keeps the name it has in the scale.
      whole.every(
        (n, i) => i === right || stepOf(n, scale.flats.includes(pc(n))) === stepOf(n, flats.includes(pc(n))),
      ),
  );
}
const wrongs = (homes: readonly number[], kind: ScaleKind, rnd: Random): Exercise => {
  const asked = [...shuffled(homes, rnd), ...shuffled(homes, rnd), ...shuffled(homes, rnd)];
  return { is: 'wrong', cards: several(CARDS, (i) => solid(spoilt(scaleOn(asked[i], kind), rnd))) };
};
/** Scales to tell apart: every kind before any comes again, from one of these notes. */
const which = (from: readonly ScaleKind[], homes: readonly number[], rnd: Random): Exercise => {
  const asked = [...shuffled(from, rnd), ...shuffled(from, rnd), ...shuffled(from, rnd)];
  return { is: 'scales', from, cards: several(CARDS, (i) => scaleOn(one(homes, rnd), asked[i])) };
};

/** Keys to tell, each with three others near it. */
const signatures = (all: readonly number[], rnd: Random, others = all, count = CARDS) => {
  const asked = [...shuffled(all, rnd), ...shuffled(all, rnd), ...shuffled(all, rnd)];
  return several(count, (i) => {
    const signature = asked[i];
    const close = others
      .filter((k) => k !== signature)
      .map((k) => ({ k, far: Math.min(Math.abs(k - signature), Math.abs(k + signature)) + rnd() * 1.5 }))
      .sort((a, b) => a.far - b.far)
      .slice(0, 3);
    return { signature, from: shuffled([signature, ...close.map((x) => x.k)], rnd) };
  });
};
/** A line of five notes in a key with one sign, where one of them needs it. */
const needing = (rnd: Random) => {
  const asked = shuffled([1, -1, 1, -1, one([1, -1], rnd)], rnd);
  return several(CARDS, (i) => {
    const signature = asked[i];
    const [sign] = signed(signature);
    const plain = sign - signature;
    const all = WHITES.filter((n) => n <= 12);
    const notes = until(
      () => shuffled(all, rnd).slice(0, 5),
      (line) => line.filter((n) => pc(n) === plain).length === 1,
    );
    return { signature, notes, right: notes.findIndex((n) => pc(n) === plain) };
  });
};

/** What a chord on one of the notes of a scale is made of. */
const onDegree = (home: number, degree: number, dark = false): Chord => {
  const scale = MODE[dark ? 'minor' : 'major'].slice(0, 7);
  const notes = [0, 2, 4].map((i) => scale[(degree - 1 + i) % 7] + (degree - 1 + i > 6 ? 12 : 0));
  const kind = (Object.keys(KIND) as Kind[]).find((k) => KIND[k].every((n, i) => n === notes[i] - notes[0]))!;
  return chordOn(home + notes[0], kind);
};
export { onDegree };
/** Chords by name, among others with the same root, or a note or two in common. */
const named = (asked: readonly Chord[], all: readonly Chord[], rnd: Random) =>
  asked.map((chord) => {
    const others = shuffled(
      all.filter((c) => !same(c, chord)),
      rnd,
    ).sort((a, b) => Number(pc(b.root) === pc(chord.root)) - Number(pc(a.root) === pc(chord.root)));
    const from: Chord[] = [chord];
    for (const c of others) if (from.length < 4 && !from.some((x) => same(x, c))) from.push(c);
    return { chord, from: shuffled(from, rnd) };
  });
/** Chords on these notes, of these kinds, each kind in turn. */
const chords = (homes: Partial<Record<ChordKind, readonly number[]>>, count: number, rnd: Random) => {
  const kinds = Object.keys(homes) as ChordKind[];
  const asked = Array.from({ length: Math.ceil(count / kinds.length) }, () => shuffled(kinds, rnd)).flat();
  return several(count, (i) => chordOn(one(homes[asked[i]]!, rnd), asked[i]));
};
const every = (homes: Partial<Record<ChordKind, readonly number[]>>) =>
  (Object.keys(homes) as ChordKind[]).flatMap((k) => homes[k]!.map((n) => chordOn(n, k)));

/** What may come after each chord. */
const AFTER: Record<Place, readonly Place[]> = { 1: [4, 5, 6, 2, 7], 2: [5, 7], 4: [1, 5, 7, 2], 5: [1, 6], 6: [4, 5, 2], 7: [1, 6] }; // prettier-ignore
/** Chords to play one after another: from home and back, with every one of the pads in it. */
export function progression(pads: readonly Place[], bars: number, rnd: Random): Changes {
  const chords = until(
    () => {
      const all: Place[] = [1];
      while (all.length < bars)
        all.push(
          one(
            AFTER[all.at(-1)!].filter((p) => pads.includes(p)),
            rnd,
          ),
        );
      return all;
    },
    (all) =>
      all.at(-1) === 1 &&
      [5, 7].includes(all.at(-2)!) &&
      all.length === bars &&
      pads.every((p) => all.includes(p)),
  );
  return { chords, beats: chords.map(() => 4) };
}

/** A scale to play in time, up and down again: the last note lasts to the end of its bar. */
export function inTime(scale: Scale, back: readonly number[] = [...scale.notes].reverse()): Tune {
  const notes = [...scale.notes, ...back.slice(1)];
  const last = 4 - ((notes.length - 1) % 4);
  return {
    notes,
    beats: notes.map((_, i) => (i < notes.length - 1 ? 1 : last)),
    flats: scale.flats,
    span: scale.span,
  };
}
const tunesIn = (kinds: readonly Notes[], rnd: Random, count = 2): Exercise => {
  const from = shuffled(kinds, rnd);
  return { is: 'time', tunes: Array.from({ length: count }, (_, i) => melody(from[i % from.length], rnd)) };
};
const time = (...scales: Scale[]): Exercise => ({ is: 'time', tunes: scales.map((s) => inTime(s)), scales });

/** The keys of a step, by their home. */
const MAJORS = { one: [0, 5, 7, 2], two: [2, 10], all: [9, 3, 4, 8, 11, 1] } as const;
const MINORS = [9, 4, 2, 11, 7, 0] as const;
/** Where each mode is easy to write, and where it is the white keys. */
const MODES = { dorian: [0, 7, 9, 4], mixolydian: [2, 0, 5, 9], lydian: [0, 7, 2, 10], phrygian: [9, 11, 2, 7] } as const; // prettier-ignore
type Named = keyof typeof MODES;
const NAMED = Object.keys(MODES) as Named[];
/** Of the four, those built like a major scale; the others are built like a minor one. */
export const BRIGHT: readonly ScaleKind[] = ['lydian', 'mixolydian'];

const ROMAN = [1, 2, 3, 4, 5, 6, 7];
const degrees = (homes: readonly number[], of: readonly number[], rnd: Random, back = false): Exercise => {
  const asked = [...shuffled(of, rnd), ...shuffled(of, rnd), ...shuffled(of, rnd)];
  return {
    is: 'degrees',
    back,
    cards: several(CARDS, (i) => {
      const home = one(homes, rnd);
      const degree = asked[i];
      const chord = onDegree(home, degree);
      const others = shuffled(
        (of.length > 3 ? ROMAN : [1, 2, 4, 5, 6]).filter((d) => d !== degree),
        rnd,
      ).slice(0, 3);
      const from = shuffled([degree, ...others], rnd);
      return { home, degree, chord, from: from.map((d) => onDegree(home, d)), degrees: from };
    }),
  };
};
const built = (homes: readonly number[], of: readonly number[], rnd: Random): Exercise => {
  const asked = shuffled(of, rnd).slice(0, 3);
  const at = several(3, () => one(homes, rnd));
  return {
    is: 'stack',
    rounds: asked.map((degree, i) => ({ chord: onDegree(at[i], degree), degree, home: at[i] })),
  };
};

/** Every step of "Chords and scales": its screens, in order; the last puts it together. */
export const BUILT: Record<BuildStep, (rnd: Random) => Exercises> = {
  steps: (rnd) => ({
    up: { is: 'moves', ask: 'step', ...solid(byStep(1, rnd)), hint: true },
    down: { is: 'moves', ask: 'step', ...solid(byStep(-1, rnd)) },
    look: { is: 'pairs', ask: 'step', cards: steps(rnd), from: [1, 2] },
    walk: { is: 'walk', ...solid(wander(rnd)) },
  }),
  major: (rnd) => {
    const [a, b, c] = shuffled([0, 5, 7], rnd);
    return {
      told: { is: 'climb', scale: scaleOn(a, 'major'), told: true },
      alone: { is: 'climb', scale: scaleOn(b, 'major'), hint: true },
      wrong: wrongs(MAJORS.one, 'major', rnd),
      time: time(scaleOn(c, 'major')),
    };
  },
  mood: (rnd) => {
    const [a, b, c, d] = shuffled([0, 2, 7, 9, 4], rnd);
    return {
      major: { is: 'climb', scale: scaleOn(a, 'fiveMajor'), told: true },
      minor: { is: 'climb', scale: scaleOn(a, 'fiveMinor'), told: true },
      look: which(['fiveMajor', 'fiveMinor'], [0, 2, 4, 5, 7, 9], rnd),
      alone: { is: 'climb', scale: scaleOn(b, one(['fiveMajor', 'fiveMinor'], rnd)) },
      time: time(scaleOn(c, 'fiveMajor'), scaleOn(d, 'fiveMinor')),
    };
  },
  signs: (rnd) => ({
    key: { is: 'keys', cards: signatures([0, 1, -1], rnd, [0, 1, -1], 4) },
    needs: { is: 'needs', cards: needing(rnd) },
    alone: { is: 'climb', scale: scaleOn(one([5, 7], rnd), 'major') },
    time: tunesIn(NOTES.keys.slice(0, 2), rnd),
  }),
  intervals: (rnd) => {
    const far = shuffled(whites([2, 3, 4, 5, 6, 7, 8], 12), rnd);
    const near = until(
      () => several(CARDS, () => one(whites([3, 4, 5, 6, 8], 12), rnd)),
      (all) =>
        all.every(
          ([a, b], i) => a !== all[i + 1]?.[0] && new Set(all.map((x) => x[1] - x[0])).size > 2 && b < 13,
        ),
    );
    return {
      count: { is: 'pairs', ask: 'size', cards: far.slice(0, CARDS).map((pair) => ({ pair, flats: [], from: around(sizeIn(pair, []), rnd) })) },
      up: { is: 'moves', ask: 'size', asks: near, flats: [], hint: true },
      kind: { is: 'pairs', ask: 'kind', cards: apart([1, 2, 3, 4], rnd).map((x) => ({ ...x, from: [1, 2, 3, 4] })) },
      build: { is: 'moves', ask: 'kind', ...solid(reach([3, 4, 5, 7], rnd)) },
    }; // prettier-ignore
  },
  chords: (rnd) => {
    const homes = { major: [0, 2, 4, 5, 7, 9, 10], minor: [0, 2, 4, 5, 7, 9, 11] };
    return {
      major: { is: 'stack', rounds: chords({ major: homes.major }, 3, rnd).map((chord) => ({ chord, given: 1 })), hint: true },
      minor: { is: 'stack', rounds: chords({ minor: homes.minor }, 3, rnd).map((chord) => ({ chord, given: 1 })), hint: true },
      look: { is: 'chords', cards: named(chords(homes, CARDS, rnd), every(homes), rnd) },
      alone: { is: 'stack', rounds: chords(homes, 4, rnd).map((chord) => ({ chord })) },
    }; // prettier-ignore
  },
  // One of the two is built, with the rule, before either is asked for.
  keys: (rnd) => ({
    alone: { is: 'climb', scale: scaleOn(one(MAJORS.two, rnd), 'major'), hint: true },
    key: { is: 'keys', cards: signatures([0, 1, -1, 2, -2], rnd) },
    signs: { is: 'signs', cards: signatures([1, -1, 2, -2], rnd, [1, -1, 2, -2], 4) },
    wrong: wrongs([2, 10, 7, 5], 'major', rnd),
    time: tunesIn(NOTES.keys.slice(2), rnd),
  }),
  three: (rnd) => ({
    name: degrees([0, 7, 5, 2], [1, 4, 5], rnd),
    build: built([0, 7, 5, 2], [1, 4, 5], rnd),
    line: { is: 'pads', line: progression([1, 4, 5], 8, rnd), pads: [1, 4, 5] },
    time: { is: 'pads', line: progression([1, 4, 5], 8, rnd), pads: [1, 4, 5], timed: true },
  }),
  minor: (rnd) => {
    const [a, b, c, d] = shuffled(MINORS, rnd);
    return {
      told: { is: 'climb', scale: scaleOn(a, 'minor'), told: true },
      raised: { is: 'climb', scale: scaleOn(b, 'harmonic'), hint: true },
      which: which(['major', 'minor', 'harmonic'], MINORS, rnd),
      alone: { is: 'climb', scale: scaleOn(c, 'harmonic') },
      time: time(scaleOn(d, 'harmonic')),
    };
  },
  dim: (rnd) => {
    const homes = {
      major: [0, 2, 4, 5, 7, 9, 10, 3],
      minor: [0, 2, 4, 5, 7, 9, 11, 6],
      dim: [11, 4, 9, 2, 6, 1],
    };
    return {
      dim: { is: 'stack', rounds: chords({ dim: homes.dim }, 3, rnd).map((chord) => ({ chord, given: 1 })), hint: true },
      kind: { is: 'kinds', from: ['major', 'minor', 'dim'], cards: chords(homes, CARDS, rnd) as Chord[] },
      look: { is: 'chords', cards: named(chords(homes, CARDS, rnd), every(homes), rnd) },
      alone: { is: 'stack', rounds: chords(homes, 4, rnd).map((chord) => ({ chord })) },
    }; // prettier-ignore
  },
  turned: (rnd) => {
    const all = (['major', 'minor'] as const).flatMap((kind) =>
      [0, 2, 4, 5, 7, 9].flatMap((home) => [0, 1, 2].map((p) => chordOn(home, kind, p))),
    );
    const some = (positions: readonly number[], count: number, kind?: Kind) => {
      const asked = Array.from({ length: 4 }, () => shuffled(positions, rnd)).flat();
      return several(count, (i) =>
        one(
          all.filter((c) => c.position === asked[i] && (!kind || c.kind === kind)),
          rnd,
        ),
      );
    };
    return {
      first: { is: 'stack', rounds: some([1, 2], 3, 'major').map((chord) => ({ chord, given: 1 })), hint: true },
      position: { is: 'positions', cards: some([0, 1, 2], CARDS) },
      name: { is: 'chords', cards: named(some([1, 2], CARDS), all.filter((c) => !c.position), rnd) },
      alone: { is: 'stack', rounds: some([1, 2], 4).map((chord) => ({ chord })) },
    }; // prettier-ignore
  },
  relatives: (rnd) => {
    const all = [-3, -2, -1, 0, 1, 2, 3];
    const majors = until(
      () => {
        const asks = several(CARDS, () => one(all, rnd)).map((k) => {
          const home = majorHome(k);
          return [home < 3 ? home + 12 : home, (home < 3 ? home + 12 : home) - 3] as const;
        });
        return { asks, flats: flatsBy(asks.map((notes) => ({ notes, by: -2 }))) };
      },
      ({ asks, flats }) => !!flats && asks.every(([a], i) => a !== asks[i + 1]?.[0]),
    );
    return {
      key: { is: 'keys', cards: signatures(all, rnd) },
      round: { is: 'keys', minor: true, round: true, cards: signatures(all, rnd) },
      minor: { is: 'keys', minor: true, cards: signatures(all, rnd) },
      down: { is: 'moves', ask: 'relative', ...solid(majors) },
      time: tunesIn(NOTES.signs, rnd),
    };
  },
  melodic: (rnd) => {
    const [a, b, c] = shuffled(MINORS, rnd);
    const minors = (home: number) => ({ up: scaleOn(home, 'melodic'), back: down(scaleOn(home, 'minor')) });
    // Up with two notes raised, and down with none: the last screen is both.
    const it = minors(c);
    const flats = flatsBy([it.up, it.back].map((s, i) => ({ notes: s.notes, by: i ? -1 : 1 })));
    return {
      up: { is: 'climb', scale: minors(a).up, hint: true },
      down: { is: 'climb', scale: minors(a).back, hint: true },
      which: which(['minor', 'harmonic', 'melodic'], MINORS, rnd),
      alone: { is: 'climb', scale: minors(b).up },
      time: { is: 'time', tunes: [{ ...inTime(it.up, it.back.notes), flats: flats ?? [] }], scales: [it.up] },
    };
  },
  aug: (rnd) => {
    const homes = {
      major: [0, 2, 4, 5, 7, 9, 10, 3],
      minor: [0, 2, 4, 5, 7, 9, 11, 6],
      dim: [11, 4, 9, 2, 6, 1],
      aug: [0, 5, 7, 2, 3, 10],
    };
    return {
      aug: { is: 'stack', rounds: chords({ aug: homes.aug }, 3, rnd).map((chord) => ({ chord, given: 1 })), hint: true },
      kind: { is: 'kinds', from: ['major', 'minor', 'dim', 'aug'], cards: chords(homes, CARDS, rnd) as Chord[] },
      look: { is: 'chords', cards: named(chords(homes, CARDS, rnd), every(homes), rnd) },
      alone: { is: 'stack', rounds: chords(homes, 4, rnd).map((chord) => ({ chord })) },
    }; // prettier-ignore
  },
  blues: (rnd) => {
    const [a, b, c] = shuffled([9, 4, 2, 7, 0], rnd);
    return {
      major: { is: 'climb', scale: scaleOn(one([0, 7, 5, 2], rnd), 'penta'), told: true },
      minor: { is: 'climb', scale: scaleOn(a, 'pentaMinor'), told: true },
      blues: { is: 'climb', scale: scaleOn(b, 'blues'), told: true },
      which: which(['major', 'penta', 'pentaMinor', 'blues'], [0, 2, 7, 9], rnd),
      time: time(scaleOn(c, 'blues')),
    };
  },
  seven: (rnd) => ({
    name: degrees([0, 7, 5, 2, 10], ROMAN, rnd),
    build: built([0, 7, 5, 2, 10], [2, 3, 6, 7], rnd),
    back: degrees([0, 7, 5, 2, 10], ROMAN, rnd, true),
    line: { is: 'pads', line: progression([1, 4, 5, 6], 8, rnd), pads: [1, 6, 4, 5] },
    time: { is: 'pads', line: progression([1, 4, 5, 6], 8, rnd), pads: [1, 6, 4, 5], timed: true },
  }),
  sevenths: (rnd) => {
    const homes = {
      major7: [0, 5, 7, 2, 10, 3],
      minor7: [2, 4, 9, 7, 0, 11],
      dominant: [7, 0, 2, 9, 4, 5, 10],
    };
    return {
      add: { is: 'stack', rounds: chords(homes, 3, rnd).map((chord) => ({ chord, given: 3 })), hint: true },
      top: {
        is: 'tops',
        cards: chords(homes, CARDS, rnd).map((chord) => ({ chord, from: tops(chord) })),
      },
      look: { is: 'chords', cards: named(chords(homes, CARDS, rnd), every(homes), rnd) },
      alone: { is: 'stack', rounds: chords(homes, 3, rnd).map((chord) => ({ chord })) },
    };
  },
  modes: (rnd) => {
    const white: Record<Named, number> = { dorian: 2, mixolydian: 7, lydian: 5, phrygian: 4 };
    const [a, b] = shuffled(NAMED, rnd);
    const asked = [...shuffled(NAMED, rnd), ...shuffled(NAMED, rnd)];
    return {
      white: { is: 'climb', scale: scaleOn(white[a], a), hint: true },
      tells: {
        is: 'tells',
        cards: several(4, (i) => {
          const scale = scaleOn(one(MODES[asked[i]], rnd), asked[i]);
          const plain = BRIGHT.includes(asked[i]) ? 'major' : 'minor';
          const at = scale.notes.findIndex((n, k) => n - scale.root !== SCALE[plain].notes[k]);
          const from = at < HALF ? 0 : scale.notes.length - HALF;
          return { scale, plain, notes: scale.notes.slice(from, from + HALF), right: at - from };
        }),
      },
      which: which(NAMED, [0, 2, 7, 9], rnd),
      alone: { is: 'climb', scale: scaleOn(one(MODES[b], rnd), b), hint: true },
      time: tunesIn([POOLS.dorian, POOLS.mixolydian], rnd),
    }; // prettier-ignore
  },
  cadences: (rnd) => ({
    name: { is: 'cadences', cards: cadences(ENDS, rnd) },
    ending: {
      is: 'endings',
      cards: cadences(ENDS, rnd).map((x) => {
        // The one that makes it what it is: a deceptive or a half cadence is known by its last chord.
        const hidden = x.kind === 'plagal' || x.kind === 'authentic' ? 2 : 3;
        return { ...x, hidden, from: shuffled([1, 4, 5, 6].filter((p) => p !== x.chords[hidden === 3 ? 2 : 3]) as Place[], rnd) };
      }),
    },
    line: { is: 'pads', line: progression([1, 4, 2, 7], 8, rnd), pads: [1, 4, 2, 7] },
    time: { is: 'pads', line: progression([1, 6, 2, 7], 8, rnd), pads: [1, 6, 2, 7], timed: true },
  }), // prettier-ignore
  every: (rnd) => {
    const all = [-5, -4, -3, -2, 2, 3, 4, 5];
    const [a, b] = shuffled(MAJORS.all, rnd);
    return {
      key: { is: 'keys', cards: signatures(all, rnd) },
      minor: { is: 'keys', minor: true, cards: signatures(all, rnd) },
      alone: { is: 'climb', scale: scaleOn(a, 'major') },
      wrong: wrongs(
        MAJORS.all.filter((n) => n !== b),
        'major',
        rnd,
      ),
      time: tunesIn(NOTES.four, rnd),
    };
  },
};
const ENDS = Object.keys(ENDINGS) as Cadence[];
/** What `until` has seen to: there is a way to write it. */
function solid<T extends { flats?: readonly number[] }>(x: T): T & { flats: readonly number[] } {
  return { ...x, flats: x.flats ?? [] };
}
/** The seventh, and what it is taken for: a half step off, and the octave. */
function tops({ notes, flats }: Chord): readonly number[] {
  const [root] = notes;
  const top = notes[3];
  // Written as it is in the chord: the other sevenths on the same letter, where they have a name.
  const others = [top - 1, top + 1, root + 9, root + 12].filter((n) => pc(n) !== pc(top));
  const from = [top];
  for (const n of others) {
    const clear = !from.some(
      (x) => stepOf(x, flats.includes(pc(x))) === stepOf(n, flats.includes(pc(n))) && x === n,
    );
    if (from.length < 3 && clear) from.push(n);
  }
  return from.sort((a, b) => a - b);
}
