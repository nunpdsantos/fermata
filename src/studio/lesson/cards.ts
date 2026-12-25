import type { ReactNode } from 'react';
import type { Place } from './chords';
import type { Written } from './layOut';
import { turn, ASK, type Sound, type Tune } from './staff';

/** One question about the staff. */
export interface Card {
  notes: readonly Written[];
  /** The same notes once the answer is in: with their names, or no longer hidden. */
  shown?: readonly Written[];
  /** What to choose from; without it, a note on the staff is what to tap. */
  options?: readonly { label: ReactNode; said?: string }[];
  /** What is asked, when it is not the same each time. */
  ask?: string;
  /** Beats in a bar, and whether the time signature is written. */
  bar?: number;
  meter?: boolean;
  signature?: number;
  /** 6/8, and the bass clef: as in a tune (staff.ts). */
  unit?: number;
  bass?: boolean;
  /** Chords instead of notes: which ones, what they are called, and those not named until the answer is in. */
  chart?: { chords: readonly Place[]; names: readonly string[]; hidden: readonly number[] };
  /** About lengths: help is how these are counted. */
  rhythm?: Tune<Sound>;
  /** The chord that sounds under the notes. */
  under?: Place;
  right: number;
  yes: string;
  no: string;
}
/** The questions of one go; the next time through they start where these ended. */
export const deal = <T>(list: readonly T[], runs: number, card: (item: T, i: number) => Card): Card[] =>
  Array.from({ length: ASK }, (_, i) => card(turn(list, runs, i), i));
