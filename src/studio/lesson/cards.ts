import type { ReactNode } from 'react';
import type { Written } from './layOut';
import { turn, ASK } from './staff';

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
  right: number;
  yes: string;
  no: string;
}
/** The questions of one go; the next time through they start where these ended. */
export const deal = <T>(list: readonly T[], runs: number, card: (item: T) => Card): Card[] =>
  Array.from({ length: ASK }, (_, i) => card(turn(list, runs, i)));
