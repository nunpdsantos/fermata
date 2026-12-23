import { starts } from './pulse';
import { BAR, stepOf, type Sound } from './staff';
import type { Sign } from './glyphs';

export type Look = 'have' | 'on' | 'next' | 'right' | 'wrong';
export interface Written {
  /** The note, or `null` for a rest. */
  n: Sound;
  /** How long it lasts, once lengths are read; without it, a head and no stem. */
  beats?: number;
  /** Its name or its count, under it. */
  name?: string;
  /** Not to be seen yet: a question mark holds its place. */
  hidden?: boolean;
  /** A black key written on the place of the note above it. */
  flat?: boolean;
  /** Written before it. */
  sign?: Sign;
  /** Other notes that sound with it, on the same place in the line. */
  over?: readonly Head[];
}
/** One more note of a chord. */
export interface Head {
  n: number;
  flat?: boolean;
  sign?: Sign;
}
/** One staff space, in the drawing's own units. */
export const S = 10;
export const CLEF_ROOM = 4;
/** What a key signature adds for each sign, and a time signature takes. */
const SIGN_ROOM = 1.05;
const METER_ROOM = 2.3;
const WIDE: Record<number, number> = { 0.5: 1.75, 1: 2.05, 1.5: 2.8, 2: 2.7, 3: 3.2, 4: 3.4 };
/** A line of fewer notes than fill this many times its height spreads out; a sign on a button always does, a little. */
const LEAST = { big: 2, line: 2.7, whole: 4.7, sign: 0 };
export type Size = keyof typeof LEAST;
/** After the last note. */
const END = 1;
/** Heights above the bottom line: over a stem from G, and under what hangs below the staff. */
const TOP = 5.9;
const BOTTOM = { plain: -2.1, eight: -3.1, named: -4.6 };
/** How far a stem goes, and the least it may under a beam; how far a beam may slope. */
const STEM = 3.46;
const SHORT = 2.9;
const SLOPE = 0.6;

/** Where a key signature's signs stand, in staff spaces above the bottom line. */
const SHARPS = [4, 2.5, 4.5, 3, 1.5, 3.5, 2];
const FLATS = [2, 3.5, 1.5, 3, 1, 2.5, 0.5];
interface More {
  /** Beats in a bar. */
  bar?: number;
  /** Beats before the first whole bar. */
  up?: number;
  /** The time signature is written. */
  meter?: boolean;
  /** The key signature: so many sharps, or below nought so many flats. */
  key?: number;
}
/** A sign stands before one of its notes. */
export const signed = ({ sign, over }: Written) => !!sign || !!over?.some((x) => x.sign);
const clamp = (x: number, by: number) => Math.max(-by, Math.min(by, x));

/** Where everything on one line of music goes, in staff spaces; `y` in the drawing's units. */
export function layOut(
  notes: readonly Written[],
  under: keyof typeof BOTTOM,
  size: Size = 'line',
  { bar = BAR, up = 0, meter, key = 0 }: More = {},
) {
  const timed = notes.some((n) => n.beats);
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const from = starts(notes.map((n) => n.beats ?? 0));
  /** A bar begins here: room for its line first. */
  const lead = notes.map((_, i) => (timed && i > 0 && (from[i] - up) % bar === 0 ? 0.7 : 0));
  /** Two short notes that share a beat share a beam. */
  const beamed = (i: number) =>
    [notes[i], notes[i + 1]].every((x) => x && x.beats === 0.5 && x.n !== null && !x.hidden) &&
    from[i] % 1 === 0;
  const wide = notes.map(
    (n, i) =>
      WIDE[n.beats ?? 1] +
      (timed ? 0 : 0.1) +
      (signed(n) ? 1 : 0) +
      // A short note by itself: its flag stands out towards the next one.
      (n.beats === 0.5 && n.n !== null && !beamed(i) && !beamed(i - 1) ? 1 : 0),
  );
  const clef = CLEF_ROOM + Math.abs(key) * SIGN_ROOM;
  const begin = clef + (meter ? METER_ROOM : 0);
  const total = sum(wide) + sum(lead);
  const height = TOP - BOTTOM[under];
  const spread = Math.max(size === 'sign' ? 1.2 : 1, (height * LEAST[size] - begin - END) / total);
  const place = (n: number, flat?: boolean) => (stepOf(n, flat) - 2) / 2;
  const at = notes.map(({ n, flat }) => (n === null ? 2 : place(n, flat)));
  const stem = notes.map((_, i) => {
    const first = beamed(i) ? i : beamed(i - 1) ? i - 1 : undefined;
    if (first === undefined) {
      const up = at[i] < 2;
      return { up, tip: at[i] + (up ? STEM : -STEM) };
    }
    const [a, b] = [at[first], at[first + 1]];
    const up = (a + b) / 2 < 2;
    const slope = clamp(b - a, SLOPE);
    const start = up ? Math.max(a + SHORT, b + SHORT - slope) : Math.min(a - SHORT, b - SHORT - slope);
    return { up, tip: i === first ? start : start + slope, beam: i === first ? 'start' : 'end' } as const;
  });
  const placed = notes.map((note, i) => {
    const before = begin + (sum(wide.slice(0, i)) + sum(lead.slice(0, i))) * spread;
    return {
      ...note,
      ...stem[i],
      bar: lead[i] ? before + 0.25 * spread : undefined,
      left: before + lead[i] * spread,
      wide: wide[i] * spread,
      at: at[i],
      heads: [
        { at: at[i], sign: note.sign },
        ...(note.over ?? []).map((h) => ({ at: place(h.n, h.flat), sign: h.sign })),
      ],
    };
  });
  return {
    timed,
    placed,
    clef,
    /** The signs of the key, after the clef. */
    signs: (key < 0 ? FLATS : SHARPS)
      .slice(0, Math.abs(key))
      .map((at, i) => ({ at, x: CLEF_ROOM - 0.35 + i * SIGN_ROOM, sign: (key < 0 ? '♭' : '♯') as Sign })),
    width: begin + total * spread + END,
    height,
    y: (space: number) => (TOP - space) * S,
  };
}
export type Placed = ReturnType<typeof layOut>['placed'][number];
