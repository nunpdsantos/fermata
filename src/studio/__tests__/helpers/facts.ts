import { expect } from 'vitest';
import { getPitchClass as pc } from '../../../core/constants/notes';
import type { Span } from '../../lesson/highLow';
import type { Line } from '../../lesson/pieces';
import { spell } from '../../lesson/spelling';
import { stepOf, type Sound, type Tune } from '../../lesson/staff';
import { fromSymbol, midi, mod, stepNotes } from '../../music';
import { ly } from './printed';

/** What the facts tests of release 38 have in common. */
export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
export const set = (xs: readonly number[]) => [...new Set(xs.map(mod))].sort((a, b) => a - b);
export const between = (xs: readonly number[]) => xs.slice(1).map((n, i) => n - xs[i]);
export const moved = (notes: readonly Sound[], by: number) => notes.map((n) => (n === null ? null : n + by));
export const within = (notes: readonly Sound[], { under = 0, over = 12 }: Span = {}) => {
  for (const n of notes) if (n !== null) expect(n >= -under && n <= over, String(n)).toBe(true);
};
/** The app's own scale of that name, from C, and its own chord. */
export const scale = (name: Parameters<typeof stepNotes>[1]) =>
  stepNotes(spell(0), name, null).map((n) => midi(n) - 60);
export const known = (symbol: string) => set(fromSymbol(symbol).actual.notes.map(pc));
/** Letters from each to the next: a chord of thirds is 2, 2, 2. */
export const letters = (notes: readonly number[], flats: readonly number[] = []) =>
  between(notes.map((n) => stepOf(n, flats.includes(mod(n)))));
/** That a printed line and ours are the same notes, so many half steps apart, and as long, or longer on paper. */
export const printed = (mine: Line, line: string, near: number | undefined, by: number, longer = 1) => {
  const theirs = ly(line, near);
  expect(mine.notes).toEqual(moved(theirs.notes, by));
  expect(mine.beats).toEqual(theirs.beats.map((b) => b * longer));
};
/** That every bar is full; the last one may leave out what stands before the first. */
export const whole = ({ beats, bar = 4, up = 0 }: Pick<Tune<Sound>, 'beats' | 'bar' | 'up'>) => {
  const length = sum(beats);
  const full = (x: number) => Math.abs(x / bar - Math.round(x / bar)) < 1e-9;
  expect(full(length) || full(length - up), `${length} in ${bar}`).toBe(true);
  // No note but a tied one crosses a bar line: the bars begin where notes do.
  let at = -up;
  const from = beats.map((b) => (at += b) - b);
  for (let b = 0; b < length - up; b += bar)
    expect(
      from.some((x) => Math.abs(x - b) < 1e-6),
      `a note at ${b}`,
    ).toBe(true);
};
