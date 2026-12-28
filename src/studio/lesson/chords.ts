/**
 * Level 6, "Chords": everything its six lessons ask, pure.
 * levelSixFacts.test.ts checks it. Notes are half steps from the lesson's C.
 *
 * A chord is called by its place: 1 is built on the key's home note, 4, 5 and
 * 6 on its fourth, fifth and sixth. The piano plays in C, all on the white
 * keys, and the guitar in G, where the same chords lie on open strings.
 *
 * Whose the tunes are: "Twinkle, Twinkle, Little Star" (pulse.ts), "Happy
 * Birthday" (intervals.ts) and "When the Saints Go Marching In", an
 * African-American spiritual, note for note as the German, French and Dutch
 * Wikipedias' score has it, its note values doubled. The Canterbury Dictionary
 * of Hymnology: "author unknown", and the 1923 recording already has "the
 * familiar" melody, so it is older than Edward Boatner's book of 1927, which
 * the German Wikipedia names as its probable source.
 * The chords under them are ours, plain ones: the facts test holds each to the
 * notes of the tune it stands under.
 */
import type { PitchedNote } from '../../core/types/music';
import { mod, tone } from '../music';
import { BIRTHDAY, HOME as BIRTHDAY_HOME } from './intervals';
import type { Written } from './layOut';
import { starts, TWINKLE, type Score } from './pulse';
import { MAJOR } from './scales';
import { flatsOver, write } from './spelling';
import type { Sound, Tune } from './staff';

/**
 * 7: the chord on the fifth note with its seventh on top; 2: the same on the
 * second note, its third raised: the fifth of the fifth.
 */
export type Place = 1 | 2 | 4 | 5 | 6 | 7;
interface Key {
  /** The home note. */
  home: number;
  /** Its key signature. */
  signature: number;
  at: Record<Place, string>;
}
export const KEYS: Record<'piano' | 'guitar', Key> = {
  piano: { home: 0, signature: 0, at: { 1: 'C', 2: 'D7', 4: 'F', 5: 'G', 6: 'Am', 7: 'G7' } },
  guitar: { home: 7, signature: 1, at: { 1: 'G', 2: 'A7', 4: 'C', 5: 'D', 6: 'Em', 7: 'D7' } },
};
/** Home in minor is A, on both instruments. */
export const MINOR_KEY: Key = {
  home: -3,
  signature: 0,
  at: { 1: 'Am', 2: 'B7', 4: 'Dm', 5: 'E', 6: 'F', 7: 'E7' },
};
/** The notes of each chord, from the home note up. */
export const OF: Record<Place, readonly number[]> = {
  1: [0, 4, 7],
  2: [2, 6, 9, 12],
  4: [5, 9, 12],
  5: [7, 11, 14],
  6: [9, 12, 16],
  7: [7, 11, 14, 17],
};
/** The keys between which the piano plays all four, each with its own note lowest: F below middle C to the G above it. */
export const REACH = [53, 67] as const;
export const OF_MINOR: Record<Place, readonly number[]> = {
  1: [0, 3, 7],
  2: [2, 6, 9, 12],
  4: [5, 8, 12],
  5: [7, 11, 14],
  6: [8, 12, 15],
  7: [7, 11, 14, 17],
};
/** The keys for the three of A minor: from the A below middle C to the B above it. */
export const REACH_MINOR = [57, 71] as const;
export const onKeys = (place: Place, minor = false): number[] => {
  const [low, ...others] = (minor ? OF_MINOR : OF)[place];
  const [bottom] = minor ? REACH_MINOR : REACH;
  const from = bottom + mod(low + (minor ? MINOR_KEY.home : 0) - bottom);
  const keys = [from, ...others.map((n) => from + n - low)];
  // The fifth of the fifth would leave them at the top: its upper notes go below.
  return place === 2 ? keys.map((n) => (n > bottom + 12 ? n - 12 : n)).sort((a, b) => a - b) : keys;
};
/** Written as flats in this level. */
export const FLATTED: readonly number[] = [3, 8, 10];
export const triad = (root: number, minor = false): readonly number[] => [
  root,
  root + (minor ? 3 : 4),
  root + 7,
];
/** Notes that sound together, one over another on the staff: a third is a third there, and a fifth a fifth. */
export function pile(notes: readonly number[], flats = flatsOver(notes)): Written {
  const [low, ...others] = notes.map((n) => ({ ...write({ notes: [n], flats })[0], n }));
  return { ...low, over: others };
}

// 1. Three at once
/** The notes to stack: take one, skip one. */
export const BUILD: readonly number[] = [0, 5, 7];
export const WHICH: readonly number[] = [5, 0, 7, 0, 7, 5];
export const HOW_MANY: readonly (readonly number[])[] = [[0, 4, 7], [7], [5, 9], [7, 11, 14], [0, 7], [4]];
export const FIRST_CHANGE: readonly Place[] = [1, 4, 1, 4, 1];

// 2. Bright or dark
/** Chords whose middle note moves by a half step: down from major, up from minor. */
export const TURN: readonly { root: number; minor: boolean }[] = [
  { root: 0, minor: false },
  { root: 2, minor: true },
  { root: 7, minor: false },
];
export const MOODS: readonly { root: number; minor: boolean }[] = [
  { root: 0, minor: true },
  { root: 0, minor: false },
  { root: 5, minor: false },
  { root: 2, minor: true },
  { root: 7, minor: true },
  { root: 5, minor: true },
];
/** On the white keys, from each of these. */
export const WHITE: readonly number[] = [2, 0, 4, 5, 7, 4];
/** There, a chord is minor when its middle note is three half steps up. */
export const minorOnWhite = (root: number) => MAJOR.includes(mod(root + 3));
export const ONE_DARK: readonly Place[] = [1, 6, 4, 1];

// 3. The way home
export const JOURNEY: readonly Place[] = [1, 4, 5, 1];
export const ENDS: readonly (readonly Place[])[] = [
  [1, 4, 5, 1],
  [1, 4, 1, 5],
  [1, 5, 1, 4],
  [1, 5, 4, 1],
  [1, 4, 5, 1],
  [1, 1, 4, 5],
];
export const FOUR_OR_FIVE: readonly Place[] = [4, 5, 5, 4, 5, 4];
export const THERE_AND_BACK: readonly Place[] = [1, 4, 1, 5, 1, 4, 5, 1];

// 4. Change in time
/** Chords to play as they go by, and the tune over them if there is one: its notes from the home note. */
export interface Changes {
  chords: readonly Place[];
  beats: readonly number[];
  bar?: number;
  tune?: Tune<Sound>;
  /** Bars in a row on the screen, and rows at a time. */
  row?: number;
  rows?: number;
}
const each = (chords: readonly Place[], beats = 4): Changes => ({ chords, beats: chords.map(() => beats) });
export const STEADY = each([1, 1, 1, 1]);
export const TO_FOUR = each([1, 1, 4, 4, 1, 1, 4, 4]);
export const ALL_THREE = each([1, 4, 1, 5, 1, 4, 5, 1]);
export const QUICK: Changes = { ...each([1, 4, 1, 5, 1, 4, 5, 1], 2), row: 2 };

// 5. Chords for a tune
/** Bits of a tune over which only one of the three chords has every note. */
export const MATCH: readonly { notes: readonly number[]; chord: Place }[] = [
  { notes: [9, 9], chord: 4 },
  { notes: [0, 0, 7, 7], chord: 1 },
  { notes: [2, 7], chord: 5 },
  { notes: [7, 4], chord: 1 },
  { notes: [9, 5], chord: 4 },
  { notes: [2, 2, 7, 7], chord: 5 },
];
/** With the chord that has its notes, or with one that has a note a half step from it. */
export const FITTING: readonly { notes: readonly number[]; chord: Place; fits: boolean }[] = [
  { notes: [7, 4], chord: 1, fits: true },
  { notes: [5, 5], chord: 1, fits: false },
  { notes: [4, 4], chord: 4, fits: false },
  { notes: [9, 5], chord: 4, fits: true },
  { notes: [2, 7], chord: 5, fits: true },
  { notes: [0, 0], chord: 5, fits: false },
];
export const STAR: Changes = {
  ...each([1, 1, 4, 1, 4, 1, 5, 1], 2),
  tune: { notes: TWINKLE, beats: [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2] },
  row: 2,
};
export const PARTY: Changes = {
  chords: [1, 5, 5, 1, 1, 4, 1, 5, 1],
  beats: [3, 3, 3, 3, 3, 3, 2, 1, 3],
  bar: 3,
  tune: {
    notes: BIRTHDAY.flatMap((l) => l.notes.map((n) => n - BIRTHDAY_HOME)),
    beats: BIRTHDAY.flatMap((l) => l.beats),
    bar: 3,
    up: 1,
  },
};

/** The same, its fifth with the seventh. */
export const PARTY_7: Changes = { ...PARTY, chords: PARTY.chords.map((c) => (c === 5 ? 7 : c)) };

// 6. A whole song
/** "When the Saints Go Marching In", four bars to a line. */
export const SAINTS: readonly Tune<Sound>[] = [
  { notes: [null, 0, 4, 5, 7, null, 0, 4, 5, 7], beats: [1, 1, 1, 1, 4, 1, 1, 1, 1, 4] },
  { notes: [null, 0, 4, 5, 7, 4, 0, 4, 2], beats: [1, 1, 1, 1, 2, 2, 2, 2, 4] },
  { notes: [null, 4, 4, 2, 0, 4, 7, 7, 5], beats: [1, 1, 1, 1, 4, 2, 2, 1, 3] },
  { notes: [null, 4, 5, 7, 4, 0, 2, 0], beats: [2, 1, 1, 2, 2, 2, 2, 4] },
];
export const SONG: Tune<Sound> = {
  notes: SAINTS.flatMap((l) => l.notes),
  beats: SAINTS.flatMap((l) => l.beats),
};
export const MARCH: Changes = {
  chords: [1, 1, 1, 1, 1, 1, 1, 5, 1, 1, 1, 4, 4, 1, 1, 5, 1],
  beats: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 4],
  tune: SONG,
};

/** A tune from another home note. */
export const moved = <T extends Tune<Sound>>(tune: T, by: number): T => ({
  ...tune,
  notes: tune.notes.map((n) => (n === null ? null : n + by)),
});
/** What of the tune sounds during one of the chords. */
export function under({ beats, tune }: Changes, i: number): Tune<Sound> {
  const from = starts(beats)[i];
  const at = starts(tune!.beats).map((b) => b - (tune!.up ?? 0));
  const here = at.flatMap((b, k) => (b >= from && b < from + beats[i] ? [k] : []));
  return { notes: here.map((k) => tune!.notes[k]), beats: here.map((k) => tune!.beats[k]) };
}

/** Chords one after another; `at` is each one's place in the line, or nothing. */
export function strummed(
  chords: readonly (readonly PitchedNote[])[],
  beats: readonly number[],
  gap: number,
  { guitar = false, told = true, loudness = 0.55 } = {},
): Score {
  const from = starts(beats);
  const events = chords.flatMap((notes, i) =>
    notes.map((note, k) => ({
      note: {
        note,
        // One stroke across the strings.
        at: from[i] * gap + (guitar ? k * 0.018 : 0),
        duration: beats[i] * gap * 0.96,
        volume: loudness,
      },
      at: told && !k ? i : undefined,
    })),
  );
  return {
    notes: events.map((e) => e.note),
    at: events.map((e) => e.at),
    length: beats.reduce((a, b) => a + b, 0) * gap,
  };
}
/** The same, later: `by` seconds; with nothing said about where it stands. */
export const later = (score: Score, by: number): Score => ({
  notes: score.notes.map((n) => ({ ...n, at: n.at + by })),
  at: score.notes.map(() => undefined),
  length: score.length + by,
});
/** A band under a tune: the bass on one beat, the chord on the next. */
export function band({ chords, beats }: Changes, home: number, gap: number, lead: number): Score {
  const from = starts(beats);
  const notes = chords.flatMap((place, i) => {
    const [root, ...rest] = OF[place].map((n) => mod(n + home));
    const add = (n: number, beat: number, volume: number) => ({
      note: tone(n),
      at: (lead + from[i] + beat) * gap,
      duration: gap * 0.8,
      volume,
    });
    return Array.from({ length: beats[i] }, (_, beat) =>
      beat % 2
        ? [root, ...rest].map((n) => add(52 + mod(n - 4), beat, 0.26))
        : [add(40 + mod(root - 4), beat, 0.5)],
    ).flat();
  });
  return { notes, at: notes.map(() => undefined), length: (lead + beats.reduce((a, b) => a + b, 0)) * gap };
}

/** The bars that hold two chords, in a line where the others hold one: there the boxes say how many beats each has. */
export const splitIn = (beats: readonly number[], bar = 4) =>
  beats.some((b) => b >= bar) ? beats.flatMap((b, i) => (b < bar ? [i] : [])) : [];
