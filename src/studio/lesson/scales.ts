/**
 * Level 4, "Scales and keys": everything its six lessons ask, pure.
 * levelFourFacts.test.ts checks it. Notes are half steps from the lesson's C.
 *
 * Whose the tunes are: "Twinkle, Twinkle, Little Star" (pulse.ts), "Ode to
 * Joy" (ode.ts), "Au clair de la lune" (its third line, as the French
 * Wikipedia's score has it, moved to G), all long out of copyright; "Frère
 * Jacques" (French, 18th century; the English Wikipedia's score, moved to C);
 * the first notes of "The Entertainer" (Scott Joplin, 1902; Mutopia's edition
 * from the first printing).
 */
import { ODE, ODE_BEATS } from '../front/ode';
import { LINE, TWINKLE } from './pulse';
import type { Tune } from './staff';

export const MAJOR: readonly number[] = [0, 2, 4, 5, 7, 9, 11, 12];
/** Notes that are written as flats, wherever they stand; the other black keys are sharps. */
export const E_FLAT = 3;
export const B_FLAT = 10;
export const FLATS: readonly number[] = [E_FLAT, B_FLAT];

// 1. Three more notes
export const MORE: readonly number[] = [9, 11, 12];
export const WHICH: readonly number[] = [9, 12, 11, 11, 9, 12];
export const FIND: readonly { note: number; from: readonly number[] }[] = [
  { note: 9, from: [7, 9, 11] },
  { note: 12, from: [9, 12, 11] },
  { note: 11, from: [11, 9, 12] },
  { note: 9, from: [12, 11, 9] },
  { note: 12, from: [12, 9, 7] },
  { note: 11, from: [7, 11, 12] },
];
export const HIGHER_UP: readonly number[] = [7, 9, 11, 12, 11, 9, 7, 9, 7, 12];
export const STAR: Tune = { notes: TWINKLE, beats: [...LINE, ...LINE] };

// 2. Half and whole steps
/** From a note to the next key or fret, or over one. */
export const NEXT: readonly number[] = [0, 4, 7, 11];
export const OVER: readonly number[] = [0, 7, 4, 9];
/** Heard, one after the other: half steps and whole steps. */
export const STEPS: readonly (readonly [number, number])[] = [
  [4, 5],
  [0, 2],
  [7, 9],
  [11, 12],
  [5, 7],
  [4, 5],
];
/** Seen on the staff, where every step looks the same. */
export const LOOKS: readonly (readonly [number, number])[] = [
  [0, 2],
  [4, 5],
  [11, 12],
  [7, 9],
  [4, 5],
  [9, 11],
];

// 3. Sharps and flats
export const BLACK: readonly number[] = [6, 10, 1, 3];
export const READ_BLACK: readonly { note: number; from: readonly number[] }[] = [
  { note: 6, from: [5, 6, 7] },
  { note: 10, from: [9, 10, 11] },
  { note: 9, from: [9, 10, 11] },
  { note: 3, from: [2, 3, 4] },
  { note: 1, from: [0, 1, 2] },
  { note: 5, from: [5, 6, 7] },
];
/** The third takes back the sharp of the second. */
export const SIGNED: readonly number[] = [5, 6, 5, 7, 9, 10, 9, 4, 3, 2, 1, 2];
/** The black key under E, on its way up to it, is written as a sharp: no flats here. */
export const RAG: Tune = { notes: [2, 3, 4, 12, 4, 12, 4, 12], beats: [0.5, 0.5, 0.5, 1, 0.5, 1, 0.5, 3] };

// 4. The major scale
/** How far to the next note, all the way up: the same from any note. */
export const PATTERN: readonly (1 | 2)[] = [2, 2, 1, 2, 2, 2, 1];
export const F = 5;
export const UP: Tune = { notes: MAJOR, beats: [1, 1, 1, 1, 1, 1, 1, 1] };
/** A scale that goes home, or stops on the way. */
export const HOMES: readonly { notes: readonly number[]; home: boolean }[] = [
  { notes: [0, 2, 4, 5, 7, 9, 11], home: false },
  { notes: [7, 5, 4, 2, 0], home: true },
  { notes: [0, 2, 4, 5, 7, 9, 11, 12], home: true },
  { notes: [7, 5, 4, 2], home: false },
  { notes: [4, 2, 0, 2, 0], home: true },
  { notes: [0, 4, 2, 0, 2], home: false },
];

// 5. Major and minor
export const JACQUES: Tune = {
  notes: [0, 2, 4, 0, 0, 2, 4, 0, 4, 5, 7, 4, 5, 7],
  beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2],
};
/** A tune in C with its third note a half step lower. */
export const darker = ({ notes, beats }: Tune): Tune => ({
  notes: notes.map((n) => (n === 4 ? E_FLAT : n)),
  beats,
  flats: FLATS,
});
export const MOODS: readonly { notes: readonly number[]; minor: boolean }[] = [
  { notes: [0, 2, 3, 2, 0], minor: true },
  { notes: [0, 4, 7, 4, 0], minor: false },
  { notes: [7, 5, 4, 2, 0], minor: false },
  { notes: [0, 3, 7, 3, 0], minor: true },
  { notes: [7, 5, 3, 2, 0], minor: true },
  { notes: [0, 2, 4, 2, 0], minor: false },
];
export const DARK: readonly number[] = [0, 2, 3, 5, 7, 5, 3, 2, 3, 0];

// 6. Key signatures: how many sharps, or below nought how many flats
/** Which of the notes does the sign at the start change? */
export const CHANGED: readonly { signature: number; notes: readonly number[]; right: number }[] = [
  { signature: -1, notes: [9, 10, 7], right: 1 },
  // The sharp stands on the top line: first the note on that line, then the same note lower down.
  { signature: 1, notes: [14, 16, 18], right: 2 },
  { signature: 1, notes: [6, 9, 2], right: 0 },
  { signature: -1, notes: [12, 9, 10], right: 2 },
  { signature: 1, notes: [4, 6, 9], right: 1 },
  { signature: -1, notes: [10, 7, 5], right: 0 },
];
/** The note each of them calls home. */
export const KEYS: readonly { signature: number; home: number }[] = [
  { signature: 0, home: 0 },
  { signature: 1, home: 7 },
  { signature: -1, home: 5 },
];
export const WHICH_KEY: readonly number[] = [1, 2, 0, 2, 1, 0];
/** "Au clair de la lune", third line, in G: its last but two is F sharp. */
export const MOON: Tune = {
  notes: [9, 9, 9, 9, 4, 4, 9, 7, 6, 4, 2],
  beats: [1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4],
  signature: 1,
};
export const JOY_IN_C: Tune = { notes: ODE, beats: ODE_BEATS };
export const JOY_IN_F: Tune = {
  notes: ODE.map((n) => n + F),
  beats: ODE_BEATS,
  flats: FLATS,
  signature: -1,
};
/** The same with the flat before each note that has one, and none at the start. */
export const JOY_SPELLED: Tune = { ...JOY_IN_F, signature: 0 };
