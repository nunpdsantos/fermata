/**
 * "Low and high": the notes of the first lesson for someone who has never
 * played anything, pure. highLow.test.ts checks what its sentences claim.
 *
 * Everything stands in one octave: from middle C on the piano, from the C
 * below it on the guitar, where the same notes lie on the open strings and
 * the first frets. Offsets are half steps up from that lowest C.
 *
 * The tune is the first line of "Twinkle, Twinkle, Little Star", sung to the
 * French "Ah! vous dirai-je, maman" (in print by 1761, so nobody's property).
 */
import { tone, type Stop, type Voicing } from '../music';

export const OCTAVE = 12;
/** The lowest C: the guitar's own, unless a capo has put it, or a note `under` it, out of reach. */
export const lowestC = (piano: boolean, opens: readonly number[], capo: number, under = 0) =>
  piano || opens[0] + capo > 48 - under ? 60 : 48;

export const LOW = 0;
export const HIGH = 9;

/**
 * Two notes to compare, closer together each time: nine half steps, five, two,
 * then neighbours. Three pairs of each, so that a miss, or a second time
 * through the lesson, asks about another. Guessing all four is one in sixteen.
 */
export const PAIRS: readonly (readonly (readonly [number, number])[])[] = [
  [[0, 9], [11, 2], [2, 11]],
  [[7, 2], [0, 5], [12, 7]],
  [[9, 7], [2, 0], [7, 9]],
  [[4, 5], [12, 11], [11, 12]],
]; // prettier-ignore

export const TUNE: readonly number[] = [0, 0, 7, 7, 9, 9, 7];

/** What a note does after another. */
export type Move = 'higher' | 'same' | 'lower';
export const moveTo = (from: number, to: number): Move =>
  to > from ? 'higher' : to < from ? 'lower' : 'same';

/** The fret of a note as a beginner plays it: on the highest string that has it lowest down. */
const lowestFret = (n: number, opens: readonly number[], capo: number) =>
  n - opens[opens.filter((o) => o + capo <= n).length - 1];
/** What of the instrument a screen needs in view, in half steps below and above the lesson's C. */
export interface Span {
  under?: number;
  over?: number;
  /** Notes found by counting frets: from which note, and how many up the same string. */
  count?: readonly (readonly [number, number])[];
}
/** The frets the lesson keeps in view: those its octave needs, or its `span`, and at least four. */
export const fretsFor = (
  low: number,
  opens: readonly number[],
  capo: number,
  { under = 0, over = OCTAVE, count = [] }: Span = {},
  /** Only what the span says, even if it is less than the octave. */
  only = false,
): [number, number] => {
  const top = only ? over : Math.max(over, OCTAVE);
  const needed = Array.from({ length: under + top + 1 }, (_, i) => low - under + i);
  return [
    capo,
    Math.max(
      capo + 4,
      ...needed.map((n) => lowestFret(n, opens, capo)),
      ...count.map(([from, by]) => lowestFret(low + from, opens, capo) + by),
    ),
  ];
};

/** Notes on the board: each key, or every place in view where a string sounds that note; `once`: only the nearest the nut. */
export function placed(
  notes: readonly number[],
  opens: readonly number[] | null,
  frets: readonly [number, number],
  named = tone,
  once = false,
): Voicing {
  const all = [...new Set(notes)];
  if (!opens) return { notes: all.map(named), stops: [] };
  const stops: Stop[] = all.flatMap((n) =>
    opens
      .map((open, row) => ({ row, fret: n - open, n }))
      .filter(({ fret }) => fret >= frets[0] && fret <= frets[1])
      .slice(once ? -1 : 0),
  );
  return { notes: stops.map((s) => named(s.n)), stops };
}

/** How many times a second the note's sound wave repeats (A above middle C is 440). */
export const speed = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** The slice of time the drawn wave shows: a fiftieth of a second. */
export const SLICE = 0.02;
export function wavePath(n: number, width: number, height: number) {
  const turns = speed(n) * SLICE;
  const points = Math.ceil(turns * 16);
  return Array.from({ length: points + 1 }, (_, i) => {
    const x = (i / points) * width;
    const y = height / 2 - (height / 2 - 2) * Math.sin((i / points) * turns * 2 * Math.PI);
    return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }).join('');
}
