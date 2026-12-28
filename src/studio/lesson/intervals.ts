/**
 * Level 5, "Intervals": everything its six lessons ask, pure.
 * levelFiveFacts.test.ts checks it. Notes are half steps from the lesson's C.
 *
 * Whose the tunes are: "Auld Lang Syne" (Scottish, 18th century), "Happy
 * Birthday" (in the public domain in the European Union since 2017 and in the
 * United States since a court ruled so in 2016), both note for note as the
 * English Wikipedia's scores have them, the second moved to F; "Twinkle,
 * Twinkle" (pulse.ts) and "The Entertainer" (scales.ts).
 */
import type { Phrase } from './earTune';
import { LINE, TWINKLE } from './pulse';
import { F, MAJOR, RAG } from './scales';
import { pairFlats } from './spelling';
import { stepOf, type Tune } from './staff';
import { mod } from '../music';

export type Pair = readonly [from: number, to: number];
/** How far from one note to another as musicians say it: both ends count, so a note and the next make a second. */
export const sizeOf = (pair: Pair) => sizeIn(pair, pairFlats(pair));
/** The same where other black keys are written as flats. */
export const sizeIn = ([a, b]: Pair, flats: readonly number[]) => {
  const step = (n: number) => stepOf(n, flats.includes(mod(n)));
  return Math.abs(step(a) - step(b)) + 1;
};
/** Every white key from one to another. */
export const between = ([a, b]: Pair) => MAJOR.filter((n) => n >= a && n <= b);

// 1. How far apart
export const COUNTS: readonly Pair[] = [
  [0, 4],
  [0, 7],
  [2, 7],
];
export const LOOK: readonly Pair[] = [
  [0, 4],
  [2, 9],
  [5, 7],
  [4, 9],
  [7, 11],
  [0, 7],
];
export const SMALL: readonly number[] = [2, 3, 4, 5];
export const JUMPS: readonly Pair[] = [
  [0, 4],
  [0, 7],
  [9, 5],
  [2, 7],
  [7, 4],
];
/** To the ear: the next note, or a jump. */
export const NEAR_FAR: readonly Pair[] = [
  [0, 7],
  [5, 7],
  [0, 2],
  [2, 9],
  [5, 12],
  [7, 9],
];

// 2. Two kinds of third
export const MAJOR_THIRD = 4;
export const MINOR_THIRD = 3;
export const MAJORS: readonly Pair[] = [
  [0, 4],
  [5, 9],
  [7, 11],
];
export const MINORS: readonly Pair[] = [
  [0, 3],
  [4, 7],
  [9, 12],
];
export const THIRDS: readonly Pair[] = [
  [0, 4],
  [0, 3],
  [9, 12],
  [5, 9],
  [2, 5],
  [7, 11],
];
/** On the white keys, where the staff does not say which kind it is. */
export const WHITE_THIRDS: readonly Pair[] = [
  [0, 4],
  [2, 5],
  [9, 12],
  [5, 9],
  [4, 7],
  [7, 11],
];
/** Two cuckoos: one falls by a major third, the other by a minor one, as the song of Level 3 does (keeping.ts). */
export const CUCKOOS: readonly number[] = [4, 0, 4, 0, 7, 4, 7, 4];

// 3. Fourths and fifths
/** The first line: one beat before the first bar. */
export const AULD: Tune = {
  notes: [0, 5, 5, 5, 9, 7, 5, 7, 9],
  beats: [1, 1.5, 0.5, 1, 1, 1.5, 0.5, 1, 1],
  up: 1,
};
export const STARLIGHT: Tune = { notes: TWINKLE.slice(0, 7), beats: LINE };
export const LEAPS: readonly Pair[] = [
  [0, 5],
  [0, 7],
  [7, 12],
  [2, 9],
  [5, 12],
];
export const FOURTH_FIFTH: readonly Pair[] = [
  [0, 7],
  [0, 5],
  [2, 7],
  [5, 12],
  [7, 12],
  [2, 9],
];

// 4. Wide jumps
/** The jump of "The Entertainer", again and again. */
export const JUMP: Pair = [4, 12];
export const JUMPY = RAG;
export const WIDE: readonly Pair[] = [
  [0, 9],
  // A seventh is asked about at the end: it is played first.
  [0, 11],
  [0, 12],
  [12, 4],
  [12, 0],
];
export const WIDE_HEARD: readonly Pair[] = [
  [0, 12],
  [0, 4],
  [0, 9],
  [2, 11],
  [5, 9],
  [0, 12],
];
export const WIDE_SEEN: readonly Pair[] = [
  [0, 9],
  [0, 11],
  [0, 12],
  [2, 12],
  [4, 12],
  [2, 11],
];

// 5. By ear alone
export const CLOSE: readonly Pair[] = [
  [0, 4],
  [0, 7],
  [5, 7],
  [7, 11],
  [0, 2],
  [5, 12],
];
export const FAR: readonly Pair[] = [
  [0, 7],
  [0, 12],
  [0, 5],
  [2, 9],
  [7, 12],
  [0, 12],
];
export const DOWN: readonly Pair[] = [
  [7, 5],
  [7, 0],
  [7, 4],
  [12, 5],
  [9, 5],
  [12, 11],
];
/** The first is given, the second is to be found. */
export const FIND_IT: readonly Pair[] = [
  [0, 4],
  [0, 7],
  [0, 5],
  [0, 12],
];

// 6. Work out a tune
/** "Happy Birthday" in F, line by line. */
export const BIRTHDAY: readonly Phrase[] = [
  { notes: [0, 0, 2, 0, 5, 4], beats: [0.75, 0.25, 1, 1, 1, 2] },
  { notes: [0, 0, 2, 0, 7, 5], beats: [0.75, 0.25, 1, 1, 1, 2] },
  { notes: [0, 0, 12, 9, 5, 4, 2], beats: [0.75, 0.25, 1, 1, 1, 1, 1] },
  { notes: [10, 10, 9, 5, 7, 5], beats: [0.75, 0.25, 1, 1, 1, 2] },
];
export const HOME = F;
export const ALL: Phrase = {
  notes: BIRTHDAY.flatMap((p) => p.notes),
  beats: BIRTHDAY.flatMap((p) => p.beats),
};
