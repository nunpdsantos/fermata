/**
 * Level 8, "New sounds": everything its six lessons ask, pure.
 * levelEightFacts.test.ts checks it. Notes are half steps from the lesson's C.
 *
 * Whose the tunes are, all long out of copyright: the Bourrée in E minor for
 * lute, BWV 996 (Johann Sebastian Bach, early 1700s), its first eight bars and
 * the bass under them as the Mutopia Project's score has them, moved to A
 * minor; the Habanera from "Carmen" (Georges Bizet, 1875), its first line, "Für
 * Elise" (Ludwig van Beethoven, 1810), its first bars, and the Canon in D
 * (Johann Pachelbel, before 1706), its bass and the violin's first four bars,
 * moved to C: as the English Wikipedia's scores have them.
 */
import { tone } from '../music';
import { later, triad } from './chords';
import type { Span } from './highLow';
import { AROUND_A, HARMONIC } from './minors';
import { starts, sung, type Score } from './pulse';
import type { Reaching } from './Reach';
import { THIRD, type Sound, type Tune } from './staff';

type Line = Pick<Tune, 'notes' | 'beats'>;
/** A pair after another along a line. */
export const along = (line: readonly number[]): Omit<Reaching, 'ask'>[] =>
  line.slice(1).map((to, i) => ({ from: line[i], to }));
const even = (notes: readonly number[], span?: Span): Tune => ({
  notes,
  beats: notes.map((_, i) => (i < notes.length - 1 ? 1 : 2)),
  span,
});

// 1. Melodic minor
/** Half steps from home, going up; down, it is the natural one. */
export const MELODIC: readonly number[] = [0, 2, 3, 5, 7, 9, 11, 12];
/** The top of A minor: raised on the way up, plain on the way down. */
export const UPWARDS: readonly number[] = [4, 6, 8, 9];
export const DOWNWARDS: readonly number[] = [9, 7, 5, 4];
const fromA = (scale: readonly number[]) => scale.map((n) => n - 3);
export const JUMPING = even(fromA(HARMONIC), AROUND_A);
export const SMOOTH = even(fromA(MELODIC), AROUND_A);
export type Minor = 'natural' | 'harmonic' | 'melodic';
export const MINORS: readonly Minor[] = ['natural', 'harmonic', 'melodic'];
/** The last four notes of each, from its fifth up. */
export const TOPS: Record<Minor, readonly number[]> = {
  natural: [0, 1, 3, 5],
  harmonic: [0, 1, 4, 5],
  melodic: [0, 2, 4, 5],
};
/** In A minor, and in E minor. */
export const WHICH_MINOR: readonly { fifth: number; kind: Minor }[] = [
  { fifth: 4, kind: 'melodic' },
  { fifth: 4, kind: 'natural' },
  { fifth: 11, kind: 'harmonic' },
  { fifth: 11, kind: 'melodic' },
  { fifth: 4, kind: 'harmonic' },
  { fifth: 11, kind: 'natural' },
  { fifth: 11, kind: 'melodic' },
  { fifth: 4, kind: 'natural' },
];
/** Up one way and down the other. */
export const THERE_AND_BACK: readonly number[] = [-3, -1, 0, 2, 4, 6, 8, 9, 7, 5, 4, 2, 0, -1, -3];
const STEP = [1, 0.5, 0.5];
const FIRST = [9, 11, 12, 11, 9, 8, 9, 11, 4, 6, 8, 9, 7, 5];
/** Bach's Bourrée, line by line; each begins before its first bar. */
export const BOURREE: readonly Line[] = [
  {
    notes: [...FIRST, 4, 2, 0, -1, 0, 2, 4, 2, 0, -1, -3],
    beats: [0.5, 0.5, ...STEP, ...STEP, ...STEP, ...STEP, ...STEP, ...STEP, 0.5, 0.5, 0.5, 0.5, 1],
  },
  {
    notes: [...FIRST, 4, 2, 0, -1, 0, 0],
    beats: [0.5, 0.5, ...STEP, ...STEP, ...STEP, ...STEP, ...STEP, 1.5, 0.5, 3],
  },
];
export const BOURREE_SPAN: Span = { under: 3, over: 12 };
export const BOURREE_LINE: Tune = { ...BOURREE[0], up: 1, unit: 2, span: BOURREE_SPAN };
/** The bass under it, from the A its first bar begins on, which is this key on any instrument. */
export const BASS_A = 45;
const WALK = [3, 2, 0, 5, 7, 5, 3, 2, 0, 2];
const quarters = (count: number) => Array<number>(count).fill(1);
/** Under the first line by itself, and under both. */
export const BOURREE_BASS: Line = {
  notes: [...WALK, 3, 5, 7, 5, 3, 7, 0],
  beats: [0.5, 0.5, ...quarters(15)],
};
export const BOURREE_BASSES: Line = {
  notes: [...WALK, 3, 5, 7, 5, 3, 7, 0, 2, ...WALK, 3, 8, 10, -2, 3],
  beats: [0.5, 0.5, ...quarters(14), 0.5, 0.5, 0.5, 0.5, ...quarters(12), 3],
};

// 2. Two strange scales
export const HALVES: readonly number[] = [0, 1, 2, 3, 4, 5];
export const WHOLES: readonly number[] = [0, 2, 4, 6, 8, 10, 12];
export type Strange = 'chromatic' | 'whole' | 'major';
export const STRANGE: Record<Strange, readonly number[]> = {
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  whole: WHOLES,
  major: [0, 2, 4, 5, 7, 9, 11, 12],
};
export const STRANGERS = Object.keys(STRANGE) as Strange[];
/** Up, or down. */
export const WHICH_SCALE: readonly { kind: Strange; down?: boolean }[] = [
  { kind: 'whole' },
  { kind: 'chromatic' },
  { kind: 'major' },
  { kind: 'whole', down: true },
  { kind: 'chromatic', down: true },
  { kind: 'major', down: true },
];
/** The first line of the Habanera: down by half steps. */
export const HABANERA: Tune = {
  notes: [14, 13, 12, 12, 12, 11, 10, 9, 9, 9, 8, 7, 5],
  beats: [0.5, 0.5, THIRD, THIRD, THIRD, 0.5, 0.5, 0.5, 0.25, 0.25, 0.5, 0.5, 1],
  bar: 2,
  up: 1,
  flats: [10],
  signature: -1,
  span: { over: 14 },
};

// 3. Four kinds of chord
export type Kind = 'major' | 'minor' | 'dim' | 'aug';
export const KIND: Record<Kind, readonly number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
};
export const KINDS = Object.keys(KIND) as Kind[];
export const chordOf = (root: number, kind: Kind) => KIND[kind].map((n) => n + root);
/** Major chords whose top note goes up by a half step. */
export const RAISING: readonly number[] = [0, 5, 7];
export const LOOKS: readonly { root: number; kind: Kind }[] = [
  { root: 0, kind: 'aug' },
  { root: 2, kind: 'minor' },
  { root: 5, kind: 'major' },
  { root: 4, kind: 'dim' },
  { root: 5, kind: 'aug' },
  { root: 7, kind: 'major' },
  { root: 7, kind: 'aug' },
  { root: 4, kind: 'minor' },
];
export const EARS: readonly { root: number; kind: Kind }[] = [
  { root: 0, kind: 'aug' },
  { root: 0, kind: 'major' },
  { root: 2, kind: 'dim' },
  { root: 5, kind: 'aug' },
  { root: 2, kind: 'minor' },
  { root: 7, kind: 'aug' },
  { root: 4, kind: 'dim' },
  { root: 5, kind: 'major' },
];
/** Its two upper notes go up a half step each, and the lowest one stays: home. */
export const LEADS: readonly { from: readonly number[]; to: readonly number[]; home: number }[] = [
  { from: [0, 4, 8], to: [5, 9], home: 5 },
  { from: [7, 11, 15], to: [12, 16], home: 0 },
];

// 4. Sevenths and the tritone
export const SEVENTHS = {
  minor: even([0, 10, 12]),
  major: even([0, 11, 12]),
} as const;
/** Six half steps up. */
export const TRITONES: readonly Omit<Reaching, 'ask'>[] = [
  { from: 5, to: 11 },
  { from: 0, to: 6 },
  { from: 2, to: 8 },
];
export const WIDTHS = [6, 10, 11] as const;
export const HOW_WIDE: readonly (readonly [number, number])[] = [
  [5, 11],
  [0, 11],
  [2, 12],
  [0, 10],
  [0, 6],
  [1, 12],
  [2, 8],
  [0, 11],
];
/** On the white keys: which kind of seventh? */
export const WHITE_SEVENTHS: readonly (readonly [number, number])[] = [
  [0, 11],
  [2, 12],
  [4, 14],
  [5, 16],
  [7, 17],
  [0, 11],
  [-1, 9],
  [5, 16],
];
/** A tritone closes in by a half step on each side, or opens, and there is home. */
export const OUTWARDS: readonly {
  from: readonly number[];
  to: readonly number[];
  home: readonly number[];
  /** The note the chord is named after. */
  root: number;
}[] = [
  { from: [5, 11], to: [4, 12], home: [4, 7, 12], root: 0 },
  { from: [6, 12], to: [7, 11], home: [2, 7, 11], root: 7 },
];

// 5. Which note is the beat
const SAME = [0, 4, 7, 5, 2, 0];
const LASTS = [1, 1, 1, 2, 1, 3];
/** One tune with a quarter, a half and an eighth note as its beat. */
export const WRITTEN: readonly Tune[] = [1, 2, 0.5].map((unit) => ({
  notes: SAME,
  beats: LASTS.map((b) => b * unit),
  bar: 3 * unit,
  unit,
}));
const E = 4;
const rhythm = (unit: number, bar: number, ...beats: readonly number[]): Tune<Sound> => ({
  notes: beats.map((b) => (b < 0 ? null : E)),
  beats: beats.map(Math.abs),
  bar,
  unit,
});
/** What each lower number stands for, and a bar with it. */
export const UNITS = [1, 2, 0.5] as const;
export const LOWER: readonly Tune<Sound>[] = [
  rhythm(2, 4, 2, 1, 1),
  rhythm(0.5, 1.5, 0.5, 0.5, 0.5),
  rhythm(1, 3, 1, 1, 1),
  rhythm(2, 6, 2, 2, 2),
  rhythm(0.5, 2, 0.5, 0.25, 0.25, 0.5, 0.5),
  rhythm(1, 4, 1, 1, 2),
];
/** A bar of three of each. */
export const THREES: readonly Tune<Sound>[] = [
  rhythm(2, 6, 2, 1, 1, 2),
  rhythm(0.5, 1.5, 0.5, 0.25, 0.25, 0.5),
  rhythm(1, 3, 1, 0.5, 0.5, 1),
  rhythm(0.5, 1.5, 1, 0.5),
  rhythm(2, 6, 4, 1, 1),
  rhythm(1, 3, 1, 2),
];
export const TAPS: readonly Tune<Sound>[] = [
  rhythm(2, 4, 2, 1, 1, 1, 1, 2, 4),
  rhythm(2, 6, 2, 2, 2, 2, 1, 1, 2, 6),
  rhythm(0.5, 1.5, 0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.5, 1.5),
];
const EVEN = Array<number>(6).fill(0.25);
const AFTER = [0.5, 0.25, 0.25, 0.25, 0.25];
/** "Für Elise", from its first note to the A it comes home to, line by line. */
export const ELISE: readonly Tune<Sound>[] = [
  {
    notes: [16, 15, 16, 15, 16, 11, 14, 12, 9, null, 0, 4, 9, 11, null, 4, 8, 11],
    beats: [0.25, 0.25, ...EVEN, ...AFTER, ...AFTER],
  },
  {
    notes: [12, null, 4, 16, 15, 16, 15, 16, 11, 14, 12, 9],
    beats: [...AFTER, ...EVEN, 1],
  },
];
export const ELISE_SPAN: Span = { over: 16 };
/** How it begins. */
export const ELISE_LINE: Tune<Sound> = {
  notes: [16, 15, 16, 15, 16, 11, 14, 12, 9],
  beats: [0.25, 0.25, ...EVEN, 1],
  bar: 1.5,
  unit: 0.5,
  up: 0.5,
  span: ELISE_SPAN,
};

// 6. The bass line
export type Root = 0 | 5 | 7;
/** The chords of C major by their own note, and what stands in the bass: that note, or the third. */
export interface Ground {
  roots: readonly Root[];
  tune: Tune;
}
const LOW: Span = { under: 5, over: 7 };
const HALVED: readonly number[] = [2, 2, 2, 2, 2, 2, 4];
const ground = (roots: readonly Root[], notes: readonly number[], beats = HALVED): Ground => ({
  roots,
  tune: { notes, beats, clef: 'bass', span: LOW },
});
/** The same chords over a bass that leaps, and over one that goes by step. */
export const LEAPS = ground([0, 7, 0, 0, 5, 7, 0], [0, -5, 0, 0, 5, 7, 0]);
export const STEPS = ground([0, 7, 0, 0, 5, 7, 0], [0, -1, 0, 4, 5, 7, 0]);
const GOING: readonly { notes: readonly number[]; roots: readonly Root[] }[] = [
  { notes: [0, -5, 0, 5], roots: [0, 7, 0, 5] },
  { notes: [0, -1, 0, 0], roots: [0, 7, 0, 0] },
  { notes: [4, 5, 7, 7], roots: [0, 5, 7, 7] },
  { notes: [0, 5, 0, 7], roots: [0, 5, 0, 7] },
  { notes: [5, 4, 5, 7], roots: [5, 0, 5, 7] },
  { notes: [5, 0, -5, 0], roots: [5, 0, 7, 0] },
  { notes: [0, -1, -1, 0], roots: [0, 7, 7, 0] },
  { notes: [0, 7, 0, 5], roots: [0, 7, 0, 5] },
];
export const HOW_IT_GOES: readonly Ground[] = GOING.map(({ notes, roots }) => ({
  roots,
  tune: { notes, beats: [1, 1, 1, 2], clef: 'bass', span: LOW },
}));
/** Does it only go from a note to the one beside it, or stay? */
export const bySteps = (notes: readonly number[]) =>
  notes.every((n, i) => !i || Math.abs(n - notes[i - 1]) < 3);
/** A bass note, and the chord it carries: its own note, or its third. */
export const CARRIES: readonly { bass: number; root: Root }[] = [
  { bass: 5, root: 5 },
  { bass: 4, root: 0 },
  { bass: 7, root: 7 },
  { bass: -1, root: 7 },
  { bass: 0, root: 0 },
  { bass: 9, root: 5 },
];
export const ROOTS: readonly Root[] = [0, 5, 7];
export const LINE: Ground = ground(
  [0, 7, 0, 0, 5, 7, 7, 0],
  [0, -1, 0, 4, 5, 7, -5, 0],
  [2, 2, 2, 2, 2, 1, 1, 4],
);
/** Pachelbel's bass, eight notes that go round, twice and home. */
export const ROUND: readonly number[] = [12, 7, 9, 4, 5, 0, 5, 7];
const canon = (notes: readonly number[]): Line => ({ notes, beats: notes.map(() => 1) });
/** The violin over it: twice as many bars, and the first note of what comes next. */
export const CANON: readonly Line[] = [
  canon([16, 14, 12, 11, 9, 7, 9, 11]),
  { notes: [12, 11, 9, 7, 5, 4, 5, 2, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 4] },
];
export const CANON_BASS: Tune = {
  notes: [...ROUND, ...ROUND, 12],
  beats: [...quarters(16), 4],
  clef: 'bass',
};

/** Chords of three notes over a bass, near middle C; `at` tells nothing. */
export function over({ roots, tune }: Ground, low: number, gap: number, lead = 0): Score {
  const from = starts(tune.beats);
  const notes = roots.flatMap((root, i) =>
    // The same hand all the way: no note of a chord far from the last one.
    [...triad(root)].map((n) => ({
      note: tone(low + 12 + (n > 9 ? n - 12 : n)),
      at: (lead + from[i]) * gap,
      duration: tune.beats[i] * gap * 0.94,
      volume: 0.32,
    })),
  );
  return { notes, at: notes.map(() => undefined), length: (lead + from.at(-1)! + tune.beats.at(-1)!) * gap };
}
/** Another line under or over the learner's own, from the key `low`, after `lead` beats. */
export const beside = (
  line: Pick<Tune<Sound>, 'notes' | 'beats'>,
  low: number,
  gap: number,
  lead: number,
  loudness = 0.45,
): Score => later(sung(line, low, gap, loudness), lead * gap);
