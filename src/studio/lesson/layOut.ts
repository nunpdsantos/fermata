import { BAR, stepOf } from './staff';

export type Look = 'have' | 'on' | 'next' | 'right' | 'wrong';
export interface Written {
  n: number;
  /** How long it lasts, once lengths are read; without it, a head and no stem. */
  beats?: number;
  /** Its name, under it. */
  name?: string;
  /** Not to be seen yet: a question mark holds its place. */
  hidden?: boolean;
}
/** One staff space, in the drawing's own units. */
export const S = 10;
export const CLEF_ROOM = 4;
const WIDE: Record<number, number> = { 1: 2.05, 2: 2.7, 4: 3.4 };
/** A line of fewer notes than fill this many times its height spreads out. */
const LEAST = { big: 2, line: 2.7, whole: 4.7 };
export type Size = keyof typeof LEAST;
/** After the last note. */
const END = 1;
/** Heights above the bottom line: over a stem from G, and under what hangs below the staff. */
const TOP = 5.9;
const BOTTOM = { plain: -2.1, eight: -3.1, named: -4.6 };

/** Where everything on one line of music goes, in staff spaces; `y` in the drawing's units. */
export function layOut(notes: readonly Written[], under: keyof typeof BOTTOM, size: Size = 'line') {
  const timed = notes.some((n) => n.beats);
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const starts = notes.map((_, i) => sum(notes.slice(0, i).map((n) => n.beats ?? 0)));
  /** A bar begins here: room for its line first. */
  const lead = notes.map((_, i) => (timed && i > 0 && starts[i] % BAR === 0 ? 0.7 : 0));
  const wide = notes.map((n) => WIDE[n.beats ?? 1] + (timed ? 0 : 0.1));
  const total = sum(wide) + sum(lead);
  const height = TOP - BOTTOM[under];
  const spread = Math.max(1, (height * LEAST[size] - CLEF_ROOM - END) / total);
  const placed = notes.map((note, i) => {
    const before = CLEF_ROOM + (sum(wide.slice(0, i)) + sum(lead.slice(0, i))) * spread;
    return {
      ...note,
      bar: lead[i] ? before + 0.25 * spread : undefined,
      left: before + lead[i] * spread,
      wide: wide[i] * spread,
      at: (stepOf(note.n) - 2) / 2,
    };
  });
  return {
    timed,
    placed,
    width: CLEF_ROOM + total * spread + END,
    height,
    y: (space: number) => (TOP - space) * S,
  };
}
