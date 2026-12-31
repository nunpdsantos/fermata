/**
 * Level 7, "Minor keys": everything its six lessons ask, pure.
 * levelSevenFacts.test.ts checks it. Notes are half steps from the lesson's C.
 *
 * Whose the tunes are, all long out of copyright: "God Rest Ye Merry,
 * Gentlemen" (English, 18th century or older) and "We Three Kings" (John Henry
 * Hopkins Jr., 1857), the sopranos of the English Wikipedia's scores, moved
 * from E minor to A minor, the second with its note values doubled and the
 * score's own chords; "Row, Row, Row Your Boat" (American, words 1852, tune 1881), as the
 * English Wikipedia's score has it; "Greensleeves" (English, 1580), as the
 * French Wikipedia's score has it, moved from G minor to E minor.
 */
import type { Changes } from './chords';
import type { Span } from './highLow';
import type { Reaching } from './Reach';
import type { Sound, Tune } from './staff';

/** The A below the lesson's C: home of the first keys in minor. */
export const A = -3;
export const AROUND_A: Span = { under: 3, over: 9 };
/** Half steps from home. */
export const NATURAL: readonly number[] = [0, 2, 3, 5, 7, 8, 10, 12];
export const HARMONIC: readonly number[] = [0, 2, 3, 5, 7, 8, 11, 12];
const fromA = (scale: readonly number[]) => scale.map((n) => n + A);

// 1. The minor scale
export const CLIMB: readonly number[] = fromA(NATURAL);
const even = (notes: readonly number[]): Tune => ({
  notes,
  beats: notes.map((_, i) => (i < notes.length - 1 ? 1 : 2)),
  span: AROUND_A,
});
export const PLAIN = even(CLIMB);
export const RAISED = even(fromA(HARMONIC));
export const G = 7;
export const G_SHARP = 8;
/** The end of one scale or of the other. */
export const HEARD: readonly { notes: readonly number[]; raised: boolean }[] = [
  { notes: [4, 5, 7, 9], raised: false },
  { notes: [4, 5, 8, 9], raised: true },
  { notes: [9, 8, 9, 4], raised: true },
  { notes: [9, 7, 5, 4], raised: false },
  { notes: [9, 7, 9, 4], raised: false },
  { notes: [9, 8, 5, 4], raised: true },
];
/** The top of the harmonic scale: a half step, three of them, a half step. */
export const TOP: readonly number[] = [4, 5, 8, 9];
export const LEADING: readonly number[] = [-3, 0, 4, 5, 4, 9, 8, 9, 4, -3];
/** "God Rest Ye Merry, Gentlemen", line by line; every line begins before its first bar. */
const REST: Pick<Tune, 'notes' | 'beats'> = {
  notes: [-3, -3, 4, 4, 2, 0, -1, -3, -5, -3, -1, 0, 2, 4],
  beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
};
export const MERRY: readonly Pick<Tune, 'notes' | 'beats'>[] = [
  REST,
  REST,
  { notes: [4, 5, 2, 4, 5, 7, 9, 4, 2, 0, -3, -1, 0, 2], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
  {
    notes: [0, 2, 4, 5, 4, 4, 2, 0, -1, -3, 0, -1, -3, 2],
    beats: [1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 0.5, 0.5, 1, 2],
  },
  { notes: [0, 2, 4, 5, 7, 9, 4, 2, 0, -1, -3], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3] },
];
export const MERRY_SPAN: Span = { under: 5, over: 9 };
export const MERRY_TUNE: Tune = { ...REST, up: 1, span: MERRY_SPAN };

// 2. Three kinds of chord
export type Kind = 'major' | 'minor' | 'dim';
/** From the lowest note up. */
export const KIND: Record<Kind, readonly number[]> = { major: [0, 4, 7], minor: [0, 3, 7], dim: [0, 3, 6] };
export const KINDS = Object.keys(KIND) as Kind[];
export const chordOf = (root: number, kind: Kind) => KIND[kind].map((n) => n + root);
/** Minor chords whose top note goes down by a half step. */
export const LOWERED: readonly number[] = [2, 4, 7];
/** On the guitar those that one hand can hold near the nut, before and after: from D, G and B. */
export const LOWERED_ON_GUITAR: readonly number[] = [2, 7, 11];
export const LOOKS: readonly { root: number; kind: Kind }[] = [
  { root: 0, kind: 'major' },
  { root: -1, kind: 'dim' },
  { root: 2, kind: 'minor' },
  { root: 2, kind: 'dim' },
  { root: 4, kind: 'dim' },
  { root: 5, kind: 'major' },
  { root: 4, kind: 'minor' },
  { root: 7, kind: 'major' },
];
export const EARS: readonly { root: number; kind: Kind }[] = [
  { root: 2, kind: 'dim' },
  { root: 0, kind: 'major' },
  { root: 2, kind: 'minor' },
  { root: 4, kind: 'dim' },
  { root: 5, kind: 'major' },
  { root: 7, kind: 'dim' },
  { root: 4, kind: 'minor' },
  { root: -1, kind: 'dim' },
];
/** Its two outer notes want to go somewhere: each by a half step, and there is home. */
export const LEADS: readonly { from: readonly number[]; to: readonly number[]; home: readonly number[] }[] = [
  { from: [-1, 2, 5], to: [0, 4], home: [0, 4, 7] },
  { from: [4, 7, 10], to: [5, 9], home: [5, 9, 12] },
];
/** B diminished to C, and F sharp diminished to G, where a guitar has them under the hand. */
export const LEADS_ON_GUITAR: typeof LEADS = [
  { from: [11, 14, 17], to: [12, 16], home: [12, 16, 19] },
  { from: [6, 9, 12], to: [7, 11], home: [7, 11, 14] },
];
export const GUITAR_SPAN: Span = { over: 19 };

// 3. Chords turned over
export interface Turning {
  given: readonly number[];
  want: number;
  chord: readonly number[];
  /** The lowest note goes to the top, or the highest to the bottom. */
  way: 'up' | 'down';
}
export const TURNING: readonly Turning[] = [
  { given: [0, 4, 7], want: 12, chord: [4, 7, 12], way: 'up' },
  { given: [5, 9, 12], want: 0, chord: [0, 5, 9], way: 'down' },
  { given: [7, 11, 14], want: 2, chord: [2, 7, 11], way: 'down' },
];
/** A chord by what is at the bottom: 0 its own note, 1 its third, 2 its fifth. */
export type Position = 0 | 1 | 2;
export const turned = (root: number, position: Position, kind: Kind = 'major') => {
  const notes = chordOf(root, kind);
  return [...notes.slice(position), ...notes.slice(0, position).map((n) => n + 12)];
};
/** Only turned over: the note above the gap is the chord's own. */
export const GAPS: readonly { root: number; position: Position }[] = [
  { root: 0, position: 1 },
  { root: -7, position: 2 },
  { root: -5, position: 2 },
  { root: -5, position: 1 },
  { root: -7, position: 1 },
  { root: 0, position: 2 },
];
export const GAPS_SPAN: Span = { under: 3, over: 16 };
export const BOTTOMS: readonly Position[] = [0, 2, 1, 1, 0, 2];
/** C, F and G broken, the hand hardly moving: from the lowest note, to the highest and back. */
export const BROKEN: Tune = {
  notes: [0, 7, 4, 7, 0, 9, 5, 9, -1, 7, 2, 7, 0],
  beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4],
  span: { under: 1, over: 12 },
};

// 4. Home in minor
/** With the G sharp of the scale, or without it. */
export const PULLS: readonly boolean[] = [true, false, false, true, false, true];
export const DUSK: Changes = { chords: [1, 1, 4, 4, 1, 4, 5, 1], beats: [4, 4, 4, 4, 4, 4, 4, 4] };
const FOURS = Array<number>(12).fill(1);
/**
 * The same three chords under the fingers, note by note: on the piano one hand
 * that hardly moves (Am, then Dm and E turned over), on the guitar the three
 * grips, the thumb on the bass and the fingers on the third and second strings; in Dm on the first, where its F is.
 */
export const IN_HAND: Record<'piano' | 'guitar', Tune> = {
  piano: {
    notes: [-3, 4, 0, 4, -3, 5, 2, 5, -4, 4, -1, 4, -3],
    beats: [...FOURS, 4],
    span: { under: 4, over: 5 },
  },
  guitar: {
    notes: [-3, 9, 12, 9, 2, 9, 17, 9, -8, 8, 11, 8, -3],
    beats: [...FOURS, 4],
    span: { under: 8, over: 17 },
  },
};
/** "We Three Kings", its first line, which comes twice; from the home note. */
const ORIENT = { notes: [7, 5, 3, 0, 2, 3, 2, 0, null], beats: [2, 1, 2, 1, 1, 1, 1, 2, 1] };
export const KINGS: Changes = {
  chords: [1, 1, 5, 1, 1, 1, 5, 1],
  beats: [3, 3, 3, 3, 3, 3, 3, 3],
  bar: 3,
  tune: { notes: [...ORIENT.notes, ...ORIENT.notes], beats: [...ORIENT.beats, ...ORIENT.beats], bar: 3 },
};

// 5. Beats of three
/** One note over and over, for a rhythm. */
const E = 4;
const rhythm = (bar: number, beats: readonly number[], unit?: number): Tune<Sound> => ({
  notes: beats.map((b) => (b < 0 ? null : E)),
  beats: beats.map(Math.abs),
  bar,
  ...(unit && { unit }),
});
const threes = (bar: number, ...beats: readonly number[]) => rhythm(bar, beats, 1.5);
export const ROW: readonly Tune<Sound>[] = [
  {
    notes: [0, 0, 0, 2, 4, 4, 2, 4, 5, 7],
    beats: [1.5, 1.5, 1, 0.5, 1.5, 1, 0.5, 1, 0.5, 3],
    bar: 3,
    unit: 1.5,
  },
  {
    notes: [12, 12, 12, 7, 7, 7, 4, 4, 4, 0, 0, 0, 7, 5, 4, 2, 0],
    beats: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 1, 0.5, 3],
    bar: 3,
    unit: 1.5,
  },
];
/** Two parts to a beat, or three. */
export const PARTS: readonly Tune<Sound>[] = [
  rhythm(4, [0.5, 0.5, 0.5, 0.5, 1, 1]),
  threes(3, 0.5, 0.5, 0.5, 1, 0.5),
  threes(3, 1, 0.5, 0.5, 0.5, 0.5),
  rhythm(4, [1, 0.5, 0.5, 0.5, 0.5, 1]),
  threes(3, 1, 0.5, 1, 0.5),
  rhythm(4, [0.5, 0.5, 1, 0.5, 0.5, 1]),
];
/** One bar of each: 6, 9 or 12 eighth notes. */
export const SIGNS: readonly Tune<Sound>[] = [
  threes(4.5, 1.5, 0.5, 0.5, 0.5, 1.5),
  threes(3, 1, 0.5, 0.5, 0.5, 0.5),
  threes(6, 0.5, 0.5, 0.5, 1.5, 1, 0.5, 1.5),
  threes(4.5, 0.5, 0.5, 0.5, 1, 0.5, 1.5),
  threes(3, 0.5, 0.5, 0.5, 1.5),
  threes(6, 1, 0.5, 1, 0.5, 1.5, 1.5),
];
export const TAPS: readonly Tune<Sound>[] = [
  threes(3, 1, 0.5, 0.5, 0.5, 0.5, 1.5, 1.5),
  threes(4.5, 0.5, 0.5, 0.5, 1.5, 1.5, 1, 0.5, 3),
  threes(6, 1.5, 0.5, 0.5, 0.5, 1, 0.5, 1.5),
];

// 6. The circle of fifths
const up5 = (from: number): Omit<Reaching, 'ask'> => ({ from, to: from + 7 });
const down5 = (from: number): Omit<Reaching, 'ask'> => ({ from, to: from - 7 });
/** Clockwise, each a fifth higher, and the other way each a fifth lower. */
export const ROUND = [0, 7, 2].map(up5);
export const BACK = [12, 5, 10].map(down5);
export const BACK_SPAN: Span = { under: 2, over: 12 };
/** Key signatures to name, and what to choose from: so many sharps, or below nought flats. */
export const WHICH_KEY: readonly { signature: number; from: readonly number[] }[] = [
  { signature: 2, from: [1, 2, 3] },
  { signature: -2, from: [-1, -2, -3] },
  { signature: 1, from: [1, -1, 2] },
  { signature: 3, from: [1, 2, 3] },
  { signature: -1, from: [1, -1, -2] },
  { signature: -3, from: [-3, -2, -1] },
];
/** Major keys whose minor is asked for. */
export const RELATIVES: readonly { signature: number; from: readonly number[] }[] = [
  { signature: 1, from: [0, 1, 2] },
  { signature: 0, from: [-1, 0, 1] },
  { signature: -1, from: [-1, -2, 0] },
  { signature: 2, from: [1, 3, 2] },
  { signature: -2, from: [-2, 0, -1] },
];
const JIG = [1, 0.5, 0.75, 0.25, 0.5];
/** "Greensleeves", line by line. */
export const GREEN: readonly Pick<Tune, 'notes' | 'beats'>[] = [
  {
    notes: [4, 7, 9, 11, 12, 11, 9, 6, 2, 4, 6, 7, 4, 4, 3, 4, 6, 3, -1, 4],
    beats: [0.5, ...JIG, ...JIG, ...JIG, 1, 0.5, 1, 0.5],
  },
  {
    notes: [7, 9, 11, 12, 11, 9, 6, 2, 4, 6, 7, 6, 4, 3, 1, 3, 4, 4, 4],
    beats: [...JIG, ...JIG, 0.75, 0.25, 0.5, 0.75, 0.25, 0.5, 1, 0.5, 1.5],
  },
  {
    notes: [14, 14, 13, 11, 9, 6, 2, 4, 6, 7, 4, 4, 3, 4, 6, 3, -1],
    beats: [1.5, 0.75, 0.25, 0.5, ...JIG, ...JIG, 1, 0.5, 1.5],
  },
  {
    notes: [14, 14, 13, 11, 9, 6, 2, 4, 6, 7, 4, 3, 1, 3, 4, 4],
    beats: [1.5, 0.75, 0.25, 0.5, ...JIG, ...JIG, 1.5, 1.5],
  },
];
/** The rhythm of it by itself: a dotted eighth note, a sixteenth and an eighth, and then a quarter and an eighth. */
export const JIGS: Tune<Sound> = {
  notes: [4, 4, 4, 4, 4, 4, 4, 4, 4],
  beats: [0.75, 0.25, 0.5, 1, 0.5, 0.75, 0.25, 0.5, 1.5],
  bar: 3,
  unit: 1.5,
};
/** The first line without the note that leads on to the next. */
export const SLEEVES: Tune = {
  notes: GREEN[0].notes.slice(0, -1),
  beats: [...GREEN[0].beats.slice(0, -2), 1.5],
  bar: 3,
  unit: 1.5,
  up: 0.5,
  signature: 1,
  span: { under: 1, over: 12 },
};
