import type { ReactNode } from 'react';
import type { Place } from './chords';
import type { Span } from './highLow';
import type { Written } from './layOut';
import { turn, ASK, type Clef, type Sound, type Tune } from './staff';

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
  /** 6/8, and another clef: as in a tune (staff.ts). */
  unit?: number;
  groups?: Tune['groups'];
  clef?: Clef;
  changes?: Tune['changes'];
  /** Another voice on the same staff, there from the start. */
  other?: { notes: readonly Written[]; low?: boolean };
  /** What it needs in view of the instrument. */
  span?: Span;
  /** Chords instead of notes: which ones, what they are called, and those not named until the answer is in. */
  chart?: {
    chords: readonly Place[];
    names: readonly string[];
    hidden: readonly number[];
    /** What these are, when they are not chords. */
    label?: string;
  };
  /** The circle of fifths instead of notes, with this key marked: so many sharps, or below nought flats; what stands in the middle is there once it has been answered. */
  circle?: { at: number; center: string };
  /** Music for two hands instead of notes (Sheet.tsx). */
  sheet?: ReactNode;
  /** About lengths: help is how these are counted. */
  rhythm?: Tune<Sound>;
  /** What is heard, where the notes on the staff do not say all of it. */
  sounds?: Tune<Sound>;
  /** The chord that sounds under the notes. */
  under?: Place;
  right: number;
  yes: string;
  no: string;
  /** One is asked for that does not belong: whatever else is pressed is right where it is. This says so, and it gets no cross. */
  fits?: (i: number) => string;
}
/** The questions of one go; the next time through they start where these ended. */
export const deal = <T>(list: readonly T[], runs: number, card: (item: T, i: number) => Card): Card[] =>
  Array.from({ length: ASK }, (_, i) => card(turn(list, runs, i), i));
