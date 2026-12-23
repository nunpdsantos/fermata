/**
 * Level 2, "First notes": where notes stand on the staff, and everything the
 * six lessons ask, pure. levelTwoFacts.test.ts checks it. Notes are half steps
 * from the lesson's C, white keys only, as in the other lessons.
 *
 * The tunes are nobody's property: "Ode to Joy" (ode.ts), "Au clair de la
 * lune" (French, 18th century) and "Hänschen klein" (German, 19th century, the
 * tune of "Lightly Row"), both note for note as Wikipedia's scores have them,
 * the second in C and with its note values doubled.
 */
import { mod } from '../music';
import type { Hit, Judged } from './pulse';
import { judge } from './pulse';

const WHITE = [0, 2, 4, 5, 7, 9, 11];
/** Steps on the staff up from C: one for every line and every space. */
export const stepOf = (n: number) => Math.floor(n / 12) * 7 + WHITE.indexOf(mod(n));
/** C stands on a short line of its own, and from there lines and spaces take turns. */
export const onLine = (n: number) => stepOf(n) % 2 === 0;
export type Way = 'same' | 'step' | 'skip';
/** To the next note there is, or over one. */
export const wayOf = (a: number, b: number): Way | undefined =>
  (['same', 'step', 'skip'] as const)[Math.abs(stepOf(a) - stepOf(b))];

/** Beats in a bar of these lessons. */
export const BAR = 4;

export interface Tune {
  notes: readonly number[];
  beats: readonly number[];
}

export const FIVE: readonly number[] = [0, 2, 4, 5, 7];
export const C = 0;
export const G = 7;

// 1. The staff
/** Two notes on the staff: which is higher? */
export const HIGHER: readonly (readonly [number, number])[] = [
  [0, 9],
  [12, 5],
  [7, 5],
  [4, 7],
  [2, 11],
  [9, 7],
];
/** On a line or in a space: on the five lines only. */
export const LINES: readonly number[] = [7, 5, 9, 14, 4, 12];
/** Up and down by one: the staff says which way, the name is not asked. */
export const FOLLOW: readonly number[] = [0, 2, 4, 2, 4, 5, 7, 5, 4, 2, 0];

// 2. Two guide notes
export const GUIDES: readonly number[] = [C, G];
export const WHICH: readonly number[] = [7, 0, 0, 7, 0, 7];
export const GUIDED: readonly number[] = [0, 7, 7, 0, 7, 0, 0, 7];
/** Each note between them, found from the one next to it. */
export const NEAR_BY: readonly { from: number; to: number }[] = [
  { from: 0, to: 2 },
  { from: 7, to: 5 },
  { from: 5, to: 4 },
];

// 3. Five notes
export const NAME_IT: readonly { note: number; from: readonly number[] }[] = [
  { note: 4, from: [2, 4, 5] },
  { note: 7, from: [4, 5, 7] },
  { note: 2, from: [0, 2, 4] },
  { note: 5, from: [4, 5, 7] },
  { note: 0, from: [0, 2, 4] },
  { note: 4, from: [4, 5, 7] },
];
export const WHERE: readonly { note: number; from: readonly number[] }[] = [
  { note: 4, from: [7, 4, 2] },
  { note: 5, from: [4, 7, 5] },
  { note: 2, from: [2, 0, 5] },
  { note: 7, from: [5, 4, 7] },
  { note: 0, from: [2, 0, 4] },
  { note: 5, from: [7, 5, 2] },
];
export const MIXED: readonly (readonly number[])[] = [
  [4, 0, 7, 2, 5, 4, 7, 0],
  [7, 4, 0, 5, 2, 7, 5, 0],
];

// 4. Steps and skips
export const PAIRS: readonly (readonly [number, number])[] = [
  [0, 2],
  [0, 4],
  [7, 4],
  [5, 4],
  [2, 5],
  [7, 5],
];
export const HEARD: readonly (readonly [number, number])[] = [
  [0, 4],
  [4, 7],
  [2, 4],
  [7, 5],
  [5, 2],
  [0, 2],
];
export const SKIPS: readonly number[] = [0, 4, 7, 4, 0, 2, 5, 2, 0];
export const CLAIR: Tune = {
  notes: [0, 0, 0, 2, 4, 2, 0, 4, 2, 2, 0],
  beats: [1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4],
};

// 5. Notes in time
/** A bar with one note missing, and which one it is, in beats. */
export const FILL: readonly { bar: readonly number[]; gap: number }[] = [
  { bar: [1, 1, 2], gap: 2 },
  { bar: [2, 2], gap: 0 },
  { bar: [1, 1, 1, 1], gap: 3 },
  { bar: [2, 1, 1], gap: 1 },
  { bar: [4], gap: 0 },
  { bar: [1, 2, 1], gap: 1 },
];

// 6. A whole page
export const HANS: readonly Tune[] = [
  { notes: [7, 4, 4, 5, 2, 2, 0, 2, 4, 5, 7, 7, 7], beats: [1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2] },
  { notes: [7, 4, 4, 5, 2, 2, 0, 4, 7, 7, 0], beats: [1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 4] },
  { notes: [2, 2, 2, 2, 2, 4, 5, 4, 4, 4, 4, 4, 5, 7], beats: [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2] },
  { notes: [7, 4, 4, 5, 2, 2, 0, 4, 7, 7, 0], beats: [1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 4] },
];
export const WHOLE: Tune = { notes: HANS.flatMap((l) => l.notes), beats: HANS.flatMap((l) => l.beats) };

/** Questions asked in one go; the next time through starts where this one ended. */
export const ASK = 4;
export const turn = <T>(list: readonly T[], runs: number, round: number) =>
  list[(round + runs * ASK) % list.length];

/** One beat in seconds, slower after each miss: reading and playing at once is slow at first. */
export const PACES: readonly number[] = [60 / 72, 60 / 60, 60 / 50];
/** How far from its beat a note read from the page may fall, in beats. */
export const LOOSE = 0.3;
export interface Played {
  /** Seconds since the count began, and the note. */
  t: number;
  n: number;
}
export interface Reading extends Judged {
  /** For each note of the tune: played right and in time, played wrong, or not at all. */
  notes: (Hit['ok'] | undefined)[];
  /** The right notes in the right order, whatever the beat. */
  order: boolean;
}
/** A tune played with a beat, against the tune; `beats` are the times of every beat, from the first note's. */
export function judgeTune(
  played: readonly Played[],
  tune: Tune,
  beats: readonly number[],
  gap: number,
  anyNote = false,
): Reading {
  const from = tune.beats.map((_, i) => tune.beats.slice(0, i).reduce((a, b) => a + b, 0));
  const right = (beat: number, n: number) => anyNote || tune.notes[from.indexOf(beat)] === n;
  const all = judge(
    played.map((p) => p.t),
    beats,
    { gap, near: LOOSE, wanted: (beat) => from.includes(beat) },
  );
  const hits = all.hits.map((h, i) => ({ ...h, ok: h.ok && right(h.beat, played[i].n) }));
  const kept = hits.filter((h) => h.ok).length;
  return {
    ...all,
    hits,
    kept,
    good: kept >= all.asked * 0.75 && hits.length - kept <= all.asked / 4,
    notes: from.map((b) => {
      const met = hits.filter((h) => h.beat === b);
      return met.length ? met.some((h) => h.ok) : undefined;
    }),
    order: played.map((p) => p.n).join() === tune.notes.join(),
  };
}
