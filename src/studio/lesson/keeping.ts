/**
 * Level 3, "Keeping time": every rhythm its six lessons use, pure.
 * levelThreeFacts.test.ts checks it. Notes are half steps from the lesson's C,
 * the five of Level 2 and no others: only the lengths are new.
 *
 * Whose the tunes are: "Hot Cross Buns", an English street cry and nursery
 * rhyme, as Wikipedia's score has it ("Alternative"), in C; "Ode to Joy"
 * (ode.ts), this time with its own lengths; "Kuckuck, Kuckuck, ruft's aus dem
 * Wald", printed with this tune in 1842, as the German Wikipedia's score has
 * its upper part, in C. The rest are exercises written for the lessons.
 */
import { tone } from '../pitch';
import { ODE, ODE_BEATS } from '../front/ode';
import { countedIn, exact, MIDDLE_C, starts, type Score } from './pulse';
import type { Sound, Tune } from './staff';

/** One bar on one note; below nought, a rest as long. */
export const bar = (...beats: readonly number[]): Tune<Sound> => ({
  notes: beats.map((b) => (b < 0 ? null : 4)),
  beats: beats.map(Math.abs),
  bar: beats.reduce((a, b) => a + Math.abs(b), 0),
});

/** Two rhythms to tell apart, and which of them is heard. */
export interface Which {
  from: readonly [Tune<Sound>, Tune<Sound>];
  right: 0 | 1;
}
const which = (a: Tune<Sound>, b: Tune<Sound>, right: 0 | 1): Which => ({ from: [a, b], right });

// 1. Two to a beat
export const SHARED: Tune = { notes: [4, 4, 4, 4, 4, 4], beats: [1, 1, 0.5, 0.5, 0.5, 0.5] };
export const QUICK: readonly Which[] = [
  which(bar(1, 1, 1, 1), bar(0.5, 0.5, 1, 1, 1), 1),
  which(bar(1, 1, 0.5, 0.5, 1), bar(0.5, 0.5, 1, 1, 1), 0),
  which(bar(0.5, 0.5, 1, 0.5, 0.5, 1), bar(0.5, 0.5, 0.5, 0.5, 1, 1), 0),
  which(bar(1, 0.5, 0.5, 1, 1), bar(1, 1, 0.5, 0.5, 1), 1),
  which(bar(0.5, 0.5, 0.5, 0.5, 2), bar(0.5, 0.5, 1, 2), 0),
  which(bar(1, 1, 0.5, 0.5, 0.5, 0.5), bar(1, 0.5, 0.5, 1, 1), 1),
];
export const BUNS: Tune = {
  notes: [4, 2, 0, 4, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 4, 2, 0],
  beats: [1, 1, 2, 1, 1, 2, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1, 1, 2],
};

// 2. Silences
export const HOLES: Tune<Sound> = {
  notes: [4, 4, 7, null, 5, 5, 2, null, 4, null, 2, null, 0, null],
  beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2],
};
/** Its first two bars. */
export const HOLE: Tune<Sound> = { notes: HOLES.notes.slice(0, 8), beats: HOLES.beats.slice(0, 8) };
/** A bar with one silence missing, and which one it is, in beats. */
export const FILL_REST: readonly { bar: readonly number[]; gap: number }[] = [
  { bar: [1, 1, 1, 1], gap: 3 },
  { bar: [2, 2], gap: 1 },
  { bar: [2, 1, 1], gap: 2 },
  { bar: [4], gap: 0 },
  { bar: [1, 1, 2], gap: 2 },
  { bar: [1, 1, 1, 1], gap: 1 },
];

// 3. Counting in three
export const WALTZ: Tune = {
  notes: [4, 7, 7, 2, 5, 5, 4, 5, 2, 0],
  beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
  bar: 3,
};
export const TURN: Tune = { notes: WALTZ.notes.slice(0, 6), beats: WALTZ.beats.slice(0, 6), bar: 3 };
/** Heard: how many beats from one strong one to the next. */
export const THREES: readonly (3 | 4)[] = [3, 4, 4, 3, 3, 4];
/** Beats heard for each of them: both come out even. */
export const TWELVE = 12;
export const FILL_THREE: readonly { bar: readonly number[]; gap: number }[] = [
  { bar: [1, 1, 1], gap: 2 },
  { bar: [2, 1], gap: 0 },
  { bar: [3], gap: 0 },
  { bar: [1, 2], gap: 1 },
  { bar: [2, 1], gap: 1 },
  { bar: [3], gap: 0 },
];

// 4. The dot
export const LEAN: Tune = { notes: [4, 2, 2], beats: [1.5, 0.5, 2] };
export const LASTS: readonly number[] = [3, 1.5, 2, 1.5, 3, 1];
export const LENGTHS: readonly number[] = [1, 1.5, 2, 3];
export const DOTTED: readonly Which[] = [
  which(bar(1, 1, 2), bar(1.5, 0.5, 2), 1),
  which(bar(1.5, 0.5, 1, 1), bar(1, 1, 1, 1), 1),
  which(bar(1.5, 0.5, 2), bar(1, 1, 2), 0),
  which(bar(1.5, 0.5, 1, 1), bar(1, 1, 1.5, 0.5), 0),
  which(bar(1, 1, 1.5, 0.5), bar(1, 1, 0.5, 0.5, 1), 0),
  which(bar(0.5, 0.5, 1, 2), bar(1.5, 0.5, 2), 1),
];
export const JOY: Tune = { notes: ODE, beats: ODE_BEATS };

// 5. Copy the rhythm
export const EASY: readonly Tune<Sound>[] = [
  bar(1, 1, 2),
  bar(0.5, 0.5, 1, 2),
  bar(1, 0.5, 0.5, 2),
  bar(0.5, 0.5, 0.5, 0.5, 1, 1),
];
export const HARD: readonly Tune<Sound>[] = [
  bar(1, 1, -1, 1),
  bar(1.5, 0.5, 2),
  bar(0.5, 0.5, -1, 1, 1),
  bar(1.5, 0.5, 0.5, 0.5, 1),
];
export const MIXED_UP: readonly Which[] = [
  which(bar(1, -1, 1, 1), bar(1, 1, -1, 1), 0),
  which(bar(1.5, 0.5, 1, 1), bar(0.5, 0.5, 1, 1, 1), 1),
  which(bar(0.5, 0.5, 1, -1, 1), bar(0.5, 0.5, 1, 1, 1), 0),
  which(bar(1, 1, 0.5, 0.5, 1), bar(1.5, 0.5, 0.5, 0.5, 1), 0),
  which(bar(1.5, 0.5, 2), bar(1, -1, 2), 1),
  which(bar(1, 0.5, 0.5, -1, 1), bar(1, 0.5, 0.5, 1, 1), 0),
];
/** What one beat can hold: one note, two, or nothing. */
export const CELLS: readonly (readonly number[])[] = [[1], [0.5, 0.5], [-1]];
/** Four beats, each one of those, and the beat that is not shown. */
export const MISSING: readonly { beats: readonly number[]; gap: number }[] = [
  { beats: [0, 1, 0, 0], gap: 1 },
  { beats: [0, 0, 2, 0], gap: 2 },
  { beats: [1, 0, 1, 0], gap: 3 },
  { beats: [0, 1, 1, 0], gap: 2 },
  { beats: [0, 2, 1, 0], gap: 1 },
  { beats: [1, 1, 0, 0], gap: 2 },
];

// 6. A little dance
export const CUCKOO: readonly Tune<Sound>[] = [
  { notes: [7, 4, null, 7, 4, null, 2, 0, 2, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 3], bar: 3 },
  { notes: [2, 2, 4, 5, 2, 4, 4, 5, 7, 4], beats: [1, 1, 1, 2, 1, 1, 1, 1, 2, 1], bar: 3 },
  { notes: [7, 4, 7, 4, 5, 4, 2, 0], beats: [2, 1, 2, 1, 1, 1, 1, 3], bar: 3 },
];
export const DANCE: Tune<Sound> = {
  notes: CUCKOO.flatMap((l) => l.notes),
  beats: CUCKOO.flatMap((l) => l.beats),
  bar: 3,
};
/** One chord to a bar, ours: C, or G with its seventh, never without a note of the tune on the bar's first beat. */
export const CHORDS: readonly ('C' | 'G7')[] = [
  'C', 'C', 'G7', 'C',
  'G7', 'G7', 'C', 'C',
  'C', 'C', 'G7', 'C',
]; // prettier-ignore
/** The bass, and what stands over it, from middle C. */
export const WALTZ_BAND = { C: [-24, [-8, -5]], G7: [-17, [-7, -5]] } as const;
/** Bass, chord, chord: how a waltz goes along. */
export function oompah(gap: number, lead: number): Score {
  const notes = CHORDS.flatMap((chord, i) => {
    const [bass, over] = WALTZ_BAND[chord];
    const from = (lead + i * 3) * gap;
    const add = (n: number, beat: number, volume: number) => ({
      note: tone(MIDDLE_C + n),
      at: from + beat * gap,
      duration: gap * 0.8,
      volume,
    });
    return [add(bass, 0, 0.5), ...[1, 2].flatMap((beat) => over.map((n) => add(n, beat, 0.28)))];
  });
  return { notes, at: notes.map(() => undefined), length: (lead + CHORDS.length * 3) * gap };
}
/** Where each note begins, from the beginning of a bar: what comes before the first bar line is the end of one. */
const counted = (beats: readonly number[], bar: number, up: number) =>
  starts(beats).map((b) => exact(b + (up ? bar - (up % bar) : 0)));
/** "1, 2, 3 and": how each note of a tune is counted, from the bar line on (`up`: beats before the first); in brackets the beats that no note begins on. */
export function counts({ notes, beats, ties, bar: n = 4, up = 0 }: Tune<Sound>, and: string): string[] {
  return counted(beats, n, up).map((b, i) => {
    // Between a beat and its half nothing is said.
    const said = b % 1 === 0 ? String((b % n) + 1) : b % 1 === 0.5 ? and : '';
    const on = Array.from({ length: Math.ceil(b + beats[i]) - Math.floor(b) - 1 }, (_, k) => {
      return String(((Math.floor(b) + k + 1) % n) + 1);
    });
    if (notes[i] === null || ties?.includes(i)) return `(${[said, ...on].join(' ')})`;
    return on.length ? `${said} (${on.join(' ')})` : said;
  });
}
/** The same for any rhythm: 6/8 and 3/8 are counted in eighth notes, 2/2 in half notes; among very short notes, only where a beat begins. */
export function countsOf(tune: Tune<Sound>, and: string): string[] {
  const { notes, beats, ties, bar: n = 4, unit, up = 0, changes = [] } = tune;
  // Where the bar changes, the count begins again and goes by the new one.
  if (changes.length) {
    const from = starts(beats);
    const cuts = [0, ...changes.map((c) => c.at), Infinity];
    return [{ bar: n, unit }, ...changes].flatMap((its, i) => {
      const here = from.flatMap((b, k) => (b >= cuts[i] && b < cuts[i + 1] ? [k] : []));
      return countsOf(
        {
          notes: here.map((k) => notes[k]),
          beats: here.map((k) => beats[k]),
          ties: ties?.map((k) => here.indexOf(k)),
          bar: its.bar,
          unit: its.unit,
          up: i ? 0 : up,
        },
        and,
      );
    });
  }
  const each = countedIn(unit);
  if (each !== 1)
    return countsOf(
      {
        ...tune,
        beats: beats.map((b) => exact(b / each)),
        bar: n / each,
        up: exact(up / each),
        unit: undefined,
      },
      and,
    );
  if (beats.every((b) => b % 0.5 === 0)) return counts(tune, and);
  return counted(beats, n, up).map((b) => (b % 1 ? '' : String((b % n) + 1)));
}
