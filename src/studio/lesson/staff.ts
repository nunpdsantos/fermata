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
import type { Level } from './glyphs';
import type { Change, Hit, Judged } from './pulse';
import { barAt, countedIn, cutIn, exact, judge, LAGS, starts } from './pulse';
import type { Span } from './highLow';

const WHITE = [0, 2, 4, 5, 7, 9, 11];
/** Steps on the staff up from C: one for every line and every space. A black key borrows the place of the white one it is named after. */
export const stepOf = (n: number, flat = false): number =>
  WHITE.includes(mod(n)) ? Math.floor(n / 12) * 7 + WHITE.indexOf(mod(n)) : stepOf(flat ? n + 1 : n - 1);
/**
 * What a line is written in, when that is not the treble clef: the bass clef,
 * the tenor or the alto clef, or the piano's two staves, treble over bass.
 */
export type Clef = 'bass' | 'tenor' | 'alto' | 'grand';
/** The clefs that can stand on one staff. */
export type OneClef = 'treble' | 'bass' | 'tenor' | 'alto';
/** The low clefs are read an octave below middle C: there the lesson's C is the C below. */
export const isLow = (clef?: Clef) => !!clef && clef !== 'grand';
/** How many steps higher than in the treble clef the same note stands. */
const UP: Record<OneClef, number> = { treble: 0, bass: 12, tenor: 8, alto: 6 };
/** Where a note stands on the staff it is on, as steps up from where the treble clef has C; `main`: the clef its line begins with. */
export const standsOn = (n: number, flat?: boolean, on: OneClef = 'treble', main?: Clef) =>
  stepOf(n, flat) + UP[on] - (isLow(main) ? 7 : 0);
/**
 * The notes to count from, as far up as a line of music goes: C, on its short
 * line, and G, which the treble clef curls round; the bass clef's dots stand on
 * either side of F; the tenor and the alto clef point at C. Between two staves,
 * C stands in the middle, with the F and the G nearest to it.
 */
export const guidesFor = (notes: readonly Sound[], clef?: Clef) => {
  const top = Math.max(7, ...notes.map((n) => n ?? 0));
  if (clef === 'tenor') return [0, 12];
  if (clef === 'alto') return [12];
  if (clef === 'grand') return [-7, 0, 7];
  return (clef === 'bass' ? [0, 5, 12] : [0, 7, 12, 24]).filter((n) => n <= top + 2);
};
/** C stands on a short line of its own, and from there lines and spaces take turns. */
export const onLine = (n: number) => stepOf(n) % 2 === 0;
export type Way = 'same' | 'step' | 'skip';
/** To the next note there is, or over one. */
export const wayOf = (a: number, b: number): Way | undefined =>
  (['same', 'step', 'skip'] as const)[Math.abs(stepOf(a) - stepOf(b))];

/** Beats in a bar, unless a tune says otherwise. */
export const BAR = 4;

/** A note, or `null` for a rest. */
export type Sound = number | null;
export type Levels = readonly { at: number; is: Level }[];
export interface Tune<N extends Sound = number> {
  notes: readonly N[];
  beats: readonly number[];
  /** Beats in a bar. */
  bar?: number;
  /** Beats that come before the first whole bar. */
  up?: number;
  /** The black keys, from C, that are written as flats; the others are sharps. */
  flats?: readonly number[];
  /** The key signature: so many sharps, or below nought so many flats. */
  signature?: number;
  /** What the notes of a bar are felt in, when it is not one beat: 1.5 for 6/8, whose bar is three quarter notes long; 2 for 2/2, ½ for 3/8, 3 for 6/4. */
  unit?: number;
  /** Another bar on the way, from a beat counted from the first note: its time signature is written there. */
  changes?: readonly Change[];
  /** The notes, by their place, that are tied to the one before: the same note, which goes on. */
  ties?: readonly number[];
  /** What it is written in, when that is not the treble clef. */
  clef?: Clef;
  /** Another clef from one of its notes on, and perhaps back again. */
  turns?: readonly { at: number; clef: OneClef }[];
  /** What it needs in view of the instrument, when that is not the lesson's octave. */
  span?: Span;
  /** How the beats of a bar go together, where they are not all alike: 3 and 2 in 5/4. */
  groups?: readonly number[];
  /** How it is played: the notes, by their place, that are cut short; from one note to another, joined up; and how loud from which note on. */
  short?: readonly number[];
  slurs?: readonly (readonly [from: number, to: number])[];
  levels?: Levels;
  /** Another voice on the same staff, as long as this one: its stems go the other way. `low`: it is the lower one. */
  other?: { notes: readonly Sound[]; beats: readonly number[]; low?: boolean };
}
export const lengthOf = ({ beats }: Tune<Sound>) => exact(beats.reduce((a, b) => a + b, 0));
/**
 * Beats to count before a tune: a bar, less what the tune itself has before its
 * first whole one, so that the last beat of the bar is where it begins; and one
 * bar more where that would leave nothing to count, as in 2/2 with an upbeat.
 */
export const leadIn = ({ bar = BAR, up = 0, unit }: Pick<Tune<Sound>, 'bar' | 'up' | 'unit'>) =>
  bar - up + ((bar - up) / countedIn(unit) < 2 ? bar : 0);
/** A third of a beat: one note of a triplet. */
export const THIRD = 1 / 3;
const PARTS: Record<number, string> = { 0.25: '¼', [THIRD]: '⅓', 0.5: '½', 0.75: '¾' };
/** How many beats, as it is written: 1½. */
export const sizeOf = (beats: number) => {
  const whole = Math.floor(beats);
  const part = PARTS[beats === THIRD ? THIRD : beats - whole];
  return part ? (whole || '') + part : String(beats);
};
type Lengths = Pick<Tune<Sound>, 'beats'>;
/** The finest even step: a beat, half of it, or a quarter. */
const evenly = (beats: readonly number[]) => [1, 0.5].find((g) => beats.every((b) => b % g === 0)) ?? 0.25;
/** The same of what is not a triplet. */
const evenIn = ({ beats }: Lengths) => evenly(beats.filter((b) => b !== THIRD));
/** The finest step a tune takes, in beats. */
export const gridOf = ({ beats }: Lengths) => (beats.includes(THIRD) ? THIRD : evenly(beats));
/** The step on which every note of it is told: where halves and thirds of a beat stand side by side, one that both are made of. */
export const toldIn = (tune: Lengths) =>
  tune.beats.includes(THIRD) && evenIn(tune) < 1 ? evenIn(tune) / 3 : gridOf(tune);
/** Where a tap can fall, in beats: in a triplet on its thirds, elsewhere on the finest even step. */
export function slotsOf({ beats }: Lengths): number[] {
  const from = starts(beats);
  const end = exact(beats.reduce((a, b) => a + b, 0));
  const threes = beats.flatMap((b, i) => (b === THIRD ? [i] : [])).filter((_, k) => k % 3 === 0);
  const grid = evenIn({ beats });
  // Beside a triplet even a long note is told from one that comes half a beat late.
  const step = threes.length ? Math.min(grid, 0.5) : grid;
  const even = Array.from({ length: Math.round(end / step) }, (_, i) => exact(i * step));
  return [
    ...even.filter((b) => !threes.some((i) => b >= from[i] && b < exact(from[i] + 1))),
    ...threes.flatMap((i) => [from[i], from[i + 1], from[i + 2]]),
  ].sort((a, b) => a - b);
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
/** A tune of fewer notes than this is played whole or not at all. */
const SHORT = 8;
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
/**
 * What the few notes that may go wrong cannot all be: the notes between the
 * beats, a chord, or a note that comes more than once. Half of each must be
 * right, or the lesson would praise what it is there to teach being left out.
 */
function skipped(tune: Tune<Sound>, at: readonly number[], right: ReadonlySet<number>, how: Asked) {
  const kinds = new Map<Sound | 'between' | 'finer', number[]>();
  at.forEach((beat, i) => {
    const n = tune.notes[i];
    if (n === null || tune.ties?.includes(i)) return;
    // Between two beats, as they are felt; and between two of what is counted: in 6/8 the sixteenths.
    const { from, unit: felt } = barAt(beat, tune);
    const in_ = exact(beat - from);
    for (const kind of [
      ...(how === 'rhythm' ? [] : [n]),
      ...(in_ % felt ? ['between' as const] : []),
      ...(in_ % countedIn(felt) ? ['finer' as const] : []),
    ])
      kinds.set(kind, [...(kinds.get(kind) ?? []), beat]);
  });
  return [...kinds].some(
    ([kind, beats]) =>
      (beats.length > 1 || how === 'chords' || kind === 'between' || kind === 'finer') &&
      beats.filter((b) => right.has(b)).length < beats.length / 2,
  );
}
/**
 * Two to a beat and three to a beat, side by side: that is what such a rhythm is
 * about, and three taps where two are written come near enough to both of them.
 * So half of the beats of each kind must have their own taps, and no other.
 */
function mixed(
  tune: Tune<Sound>,
  at: readonly number[],
  asked: readonly number[],
  right: ReadonlySet<number>,
  hits: readonly Pick<Hit, 'beat'>[],
) {
  if (!tune.beats.includes(THIRD) || evenIn(tune) === 1) return false;
  const kinds = new Map<boolean, boolean[]>();
  const inside = (beat: number, all: readonly number[]) => all.filter((b) => b >= beat && b < beat + 1);
  for (let beat = 0; beat < lengthOf(tune); beat++) {
    const own = inside(beat, asked);
    if (own.length < 2) continue;
    const three = own.some((b) => tune.beats[at.indexOf(b)] === THIRD);
    const taps = inside(
      beat,
      hits.map((h) => h.beat),
    );
    const its = own.every((b) => right.has(b)) && taps.length === own.length;
    kinds.set(three, [...(kinds.get(three) ?? []), its]);
  }
  return [...kinds.values()].some((all) => all.filter(Boolean).length < all.length / 2);
}
/** What is judged besides the beat: which notes, which chords, or nothing. */
type Asked = 'notes' | 'chords' | 'rhythm';
/** A tune played with a beat, against the tune. `from` is when its first beat came, `gap` how long a beat lasts, in seconds. */
export function judgeTune(
  played: readonly Played[],
  tune: Tune<Sound>,
  from: number,
  gap: number,
  how: Asked = 'notes',
): Reading {
  const slots = slotsOf(tune);
  const times = slots.map((b) => from + b * gap);
  const at = starts(tune.beats);
  const struck = (i: number) => tune.notes[i] !== null && !tune.ties?.includes(i);
  const asked = at.filter((_, i) => struck(i));
  const taps = played.map((p) => p.t);
  // Among shorter notes the next one is nearer: never closer to it than to its own.
  const near = Math.min(LOOSE, 0.45 * gridOf(tune), 0.45 * evenIn(tune));
  const wanted = (slot: number) => asked.includes(slots[slot]);
  const off = (r: Judged) => r.hits.reduce((sum, h) => sum + Math.abs(h.off), 0);
  // The delay that explains most of the taps, and of those the one that leaves them closest.
  const all = LAGS.map((lag) => judge(taps, times, { gap, near, wanted, lag })).reduce((a, b) =>
    b.kept > a.kept || (b.kept === a.kept && off(b) < off(a)) ? b : a,
  );
  const hits = all.hits.map((h, i) => {
    const beat = slots[h.beat];
    return {
      beat,
      off: h.off,
      ok: h.ok && (how === 'rhythm' || tune.notes[at.indexOf(beat)] === played[i].n),
    };
  });
  const right = new Set(hits.filter((h) => h.ok).map((h) => h.beat));
  const other = all.hits.filter((h, i) => h.ok && !hits[i].ok).length;
  const kept = hits.filter((h) => h.ok).length;
  const astray = hits.filter((h) => !asked.includes(h.beat)).length;
  // One in four may go wrong, but not in a bar or two: there one tap makes it another rhythm.
  const spare = all.asked < SHORT ? 0 : all.asked / 4;
  const went: (Hit['ok'] | undefined)[] = [];
  at.forEach((b, i) => {
    // Three thirds of a beat are not quite one to a computer.
    const until = exact(b + tune.beats[i]);
    const on = hits.filter((h) => h.beat === b && struck(i));
    // Something played while it should have gone on, or in a silence.
    if (hits.some((h) => h.beat >= b && h.beat < until && !on.includes(h))) went.push(false);
    // What is tied goes as the note it is tied to went.
    else if (tune.ties?.includes(i)) went.push(went[i - 1]);
    else went.push(on.length ? on.some((h) => h.ok) : undefined);
  });
  const well =
    all.asked - kept + astray <= spare &&
    hits.length - kept <= spare &&
    !skipped(tune, at, right, how) &&
    !mixed(tune, at, asked, right, hits);
  const cut = well ? cutIn(asked, right, tune) : undefined;
  return {
    ...all,
    hits,
    kept,
    ...(other && { other }),
    ...(cut && { cut }),
    good: well && !cut,
    notes: went,
    order: played.map((p) => p.n).join() === tune.notes.filter((_, i) => struck(i)).join(),
  };
}
