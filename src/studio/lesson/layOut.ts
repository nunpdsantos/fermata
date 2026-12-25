import { exact, starts } from './pulse';
import { BAR, BASS, stepOf, THIRD, type Sound } from './staff';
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
/** Beside the clef: the names of the notes to count from. */
const GUIDE_ROOM = 2.9;
/** What a key signature adds for each sign, and a time signature takes. */
const SIGN_ROOM = 1.05;
const METER_ROOM = 2.3;
const WIDE: Record<number, number> = {
  0.25: 1.5,
  [THIRD]: 1.6,
  0.5: 1.75,
  0.75: 2.2,
  1: 2.05,
  1.5: 2.8,
  2: 2.7,
  3: 3.2,
  4: 3.4,
};
/** Beams, or flags, on a note's stem. */
export const tails = (beats = 1) => (beats >= 1 ? 0 : beats === 0.25 ? 2 : 1);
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
/** From the middle of a head to its stem, and a beam that reaches no other stem, in the drawing's units. */
export const STEM_X = 5.9;
const STUB = 9;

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
  /** The beats that short notes share a beam in: 1.5 in 6/8. */
  unit?: number;
  /** The bass clef, instead of the treble. */
  bass?: boolean;
  /** Notes to count from, named beside the clef. */
  guides?: readonly number[];
}
/** One beam, or a part of one: from stem to stem, `level` 1 for the second. */
export interface Beam {
  level: 0 | 1;
  from: readonly [x: number, at: number];
  to: readonly [x: number, at: number];
}
/** A count with something in brackets, held or silent, "1 (2 3)": smaller letters, and room for all of it. */
export const held = (name = '') => name.includes('(');
/** A sign stands before one of its notes. */
export const signed = ({ sign, over }: Written) => !!sign || !!over?.some((x) => x.sign);
/** The middle of a note's head, in the drawing's units: a sign before it moves it on. */
export const middle = (note: Written & { left: number; wide: number }) =>
  (note.left + (note.wide + (signed(note) ? 1 : 0)) / 2) * S;
const clamp = (x: number, by: number) => Math.max(-by, Math.min(by, x));

/** Where everything on one line of music goes, in staff spaces; `y` in the drawing's units. */
export function layOut(
  notes: readonly Written[],
  under: keyof typeof BOTTOM,
  size: Size = 'line',
  { bar = BAR, up = 0, meter, key = 0, unit = 1, bass, guides = [] }: More = {},
) {
  const timed = notes.some((n) => n.beats);
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const from = starts(notes.map((n) => n.beats ?? 0));
  /** A bar begins here: room for its line first. */
  const lead = notes.map((_, i) => (timed && i > 0 && (from[i] - up) % bar === 0 ? 0.7 : 0));
  /** Short notes that share a beat share a beam. */
  const beatOf = (i: number) => Math.floor(exact((from[i] - up) / unit));
  const groups: number[][] = [];
  notes.forEach(({ beats, n, hidden }, i) => {
    if (!tails(beats) || n === null || hidden) return;
    const group = groups.at(-1);
    if (group?.at(-1) === i - 1 && beatOf(group[0]) === beatOf(i)) group.push(i);
    else groups.push([i]);
  });
  const groupOf = (i: number) => groups.find((g) => g.length > 1 && g.includes(i));
  const wide = notes.map(
    (n, i) =>
      Math.max(WIDE[n.beats ?? 1], held(n.name) ? n.name!.length * 0.65 + 0.4 : 0) +
      (timed ? 0 : 0.1) +
      (signed(n) ? 1 : 0) +
      // A short note by itself: its flag stands out towards the next one.
      (tails(n.beats) && n.n !== null && !groupOf(i) ? 1 : 0),
  );
  const before = CLEF_ROOM + (guides.length ? GUIDE_ROOM : 0);
  const clef = before + Math.abs(key) * SIGN_ROOM;
  const begin = clef + (meter ? METER_ROOM : 0);
  const total = sum(wide) + sum(lead);
  const place = (n: number, flat?: boolean) => (stepOf(n, flat) + (bass ? BASS : 0) - 2) / 2;
  const at = notes.map(({ n, flat }) => (n === null ? 2 : place(n, flat)));
  // Notes far above or below the staff make the line taller; everything else keeps the height it always had.
  const every = [
    ...notes.flatMap(({ over = [] }, i) => [at[i], ...over.map((h) => place(h.n, h.flat))]),
    ...guides.map((n) => place(n)),
  ];
  const [lowest, highest] = [Math.min(...every), Math.max(...every)];
  const triplet = notes.some((n) => n.beats === THIRD);
  const top = Math.max(TOP, highest + 0.9) + (triplet ? 1.4 : 0);
  /** Where names stand. */
  const foot = Math.min(-3.8, lowest - 1.9);
  const bottom = Math.min(BOTTOM[under], under === 'named' ? foot - 0.8 : lowest - 0.8);
  const height = top - bottom;
  const spread = Math.max(size === 'sign' ? 1.2 : 1, (height * LEAST[size] - begin - END) / total);
  const lefts = notes.map(
    (_, i) => begin + (sum(wide.slice(0, i)) + sum(lead.slice(0, i)) + lead[i]) * spread,
  );
  const stemAt = (i: number, up: boolean) =>
    middle({ ...notes[i], left: lefts[i], wide: wide[i] * spread }) + (up ? STEM_X : -STEM_X);
  const stem = notes.map((_, i) => {
    const group = groupOf(i);
    if (!group) {
      const up = at[i] < 2;
      // A stem from a ledger line reaches the middle of the staff.
      return { up, tip: up ? Math.max(at[i] + STEM, 2) : Math.min(at[i] - STEM, 2) };
    }
    const [first, last] = [group[0], group.at(-1)!];
    const up = group.reduce((s, k) => s + at[k], 0) / group.length < 2;
    const slope = clamp(at[last] - at[first], SLOPE);
    const x = (k: number) => stemAt(k, up);
    const along = (k: number) => (x(k) - x(first)) / (x(last) - x(first));
    const least = SHORT + (group.some((k) => tails(notes[k].beats) > 1) ? 0.3 : 0);
    const ends = group.map((k) => at[k] + (up ? least : -least) - slope * along(k));
    const start = up ? Math.max(...ends) : Math.min(...ends);
    const tip = (k: number) => start + slope * along(k);
    if (i !== first) return { up, tip: tip(i), beam: i === last ? 'end' : 'in' } as const;
    /** From one stem to another, or a short way from one towards its neighbour. */
    const beam = (level: Beam['level'], a: number, b: number, whole = true): Beam => {
      const far = whole ? x(b) : x(a) + Math.sign(b - a) * STUB;
      const y = whole ? tip(b) : tip(a) + (tip(b) - tip(a)) * ((far - x(a)) / (x(b) - x(a)));
      return { level, from: [x(a), tip(a)], to: [far, y] };
    };
    const quick = (k?: number) => k !== undefined && tails(notes[k]?.beats) > 1;
    const second = group.flatMap((k, g) => {
      if (!quick(k)) return [];
      if (quick(group[g + 1])) return [beam(1, k, group[g + 1])];
      return quick(group[g - 1]) ? [] : [beam(1, k, group[g - 1] ?? group[g + 1], false)];
    });
    return {
      up,
      tip: tip(first),
      beam: 'start',
      beams: [beam(0, first, last), ...second],
      /** Where a triplet's 3 stands. */
      three:
        notes[first].beats === THIRD ? ([(x(first) + x(last)) / 2, start + slope / 2] as const) : undefined,
    } as const;
  });
  const placed = notes.map((note, i) => ({
    ...note,
    ...stem[i],
    bar: lead[i] ? lefts[i] - (lead[i] - 0.25) * spread : undefined,
    left: lefts[i],
    wide: wide[i] * spread,
    at: at[i],
    heads: [
      { at: at[i], sign: note.sign },
      ...(note.over ?? []).map((h) => ({ at: place(h.n, h.flat), sign: h.sign })),
    ],
  }));
  return {
    timed,
    placed,
    clef,
    /** Where the notes to count from stand. */
    guides: guides.map((n) => place(n)),
    foot,
    /** The signs of the key, after the clef. */
    signs: (key < 0 ? FLATS : SHARPS).slice(0, Math.abs(key)).map((at, i) => ({
      at: at - (bass ? 1 : 0),
      x: before - 0.35 + i * SIGN_ROOM,
      sign: (key < 0 ? '♭' : '♯') as Sign,
    })),
    width: begin + total * spread + END,
    height,
    y: (space: number) => (top - space) * S,
  };
}
export type Placed = ReturnType<typeof layOut>['placed'][number];
