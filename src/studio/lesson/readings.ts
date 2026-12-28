/**
 * "Read and count", the second half of grade 3: everything its six lessons
 * ask, pure. readingsFacts.test.ts checks it. Notes are half steps from the
 * lesson's C.
 *
 * Whose the tunes are, all long out of copyright: "Frère Jacques" (scales.ts),
 * each phrase answered an octave lower, which is ours; "Ode to Joy" (ode.ts);
 * "Twinkle" (pulse.ts); "My Bonnie Lies over the Ocean" (Scottish, printed in
 * 1881 and older), the English Wikipedia's score moved from G to C; "Oh!
 * Susanna" and the Moonlight Sonata's first bars (songbook.ts); the first
 * strain of "The Entertainer" (Scott Joplin, 1902), its lower notes and its
 * left hand, as Mutopia's edition of the first printing has it, twice as long
 * on paper.
 */
import { tone } from '../music';
import { ODE, ODE_BEATS } from '../front/ode';
import { abc, BOOK } from '../front/songbook';
import type { Span } from './highLow';
import { bar, type Which } from './keeping';
import { joined, type Line } from './pieces';
import { LINE, starts, TWINKLE, type Score } from './pulse';
import { THIRD, type Clef, type Sound, type Tune } from './staff';

export type { Line };
const which = (a: Tune<Sound>, b: Tune<Sound>, right: 0 | 1): Which => ({ from: [a, b], right });
/** A line from ABC, as songbook.ts reads it. */
export const line = (text: string): Line & Pick<Tune, 'ties'> => {
  const { notes, beats, ties } = abc(text);
  return { notes, beats, ...(ties && { ties }) };
};

// 1. Two staves
/** What the two staves are counted from: F under the bass clef's dots, middle C between them, G where the treble clef curls. */
export const POSTS: readonly number[] = [-7, 0, 7];
export const GRAND_SPAN: Span = { under: 12, over: 7 };
/** Is it read in the treble clef or in the bass clef? */
export const WHICH_CLEF: readonly number[] = [5, -7, 4, -10, 7, -3, -12, 2];
export const NAME_BOTH: readonly { note: number; from: readonly number[] }[] = [
  { note: -7, from: [-8, -7, -5] },
  { note: 4, from: [2, 4, 5] },
  { note: 0, from: [-1, 0, 2] },
  { note: -5, from: [-8, -7, -5] },
  { note: 5, from: [4, 5, 7] },
  { note: -12, from: [-12, -10, -8] },
  { note: 2, from: [0, 2, 4] },
  { note: -3, from: [-5, -3, -1] },
];
/** From one staff to the other and back, by steps and skips. */
export const ACROSS: readonly number[] = [0, 4, 7, 4, 0, -1, -3, -7, -5, -12, 0];
/** "Frère Jacques", each phrase and its answer an octave lower. */
export const ANSWERED: readonly Line[] = [
  { notes: [0, 2, 4, 0, -12, -10, -8, -12], beats: [1, 1, 1, 1, 1, 1, 1, 1] },
  { notes: [4, 5, 7, -8, -7, -5], beats: [1, 1, 2, 1, 1, 2] },
];

// 2. The C clef
/** On the middle line, where the clef points, and beside it. */
export const ALTO_MEET: readonly number[] = [12, 14, 11];
export const ALTO_SPAN: Span = { over: 14 };
/** Four notes, one of them middle C: it is the one to tap. */
export const WHERE_C: readonly { clef: Clef; notes: readonly number[] }[] = [
  { clef: 'alto', notes: [9, 12, 16, 7] },
  { clef: 'tenor', notes: [14, 9, 12, 5] },
  { clef: 'alto', notes: [14, 11, 5, 12] },
  { clef: 'tenor', notes: [12, 16, 11, 7] },
  { clef: 'tenor', notes: [9, 11, 14, 12] },
  { clef: 'alto', notes: [16, 12, 11, 9] },
];
export const NAME_ALTO: readonly { clef: Clef; note: number; from: readonly number[] }[] = [
  { clef: 'alto', note: 14, from: [12, 14, 16] },
  { clef: 'alto', note: 9, from: [7, 9, 11] },
  { clef: 'tenor', note: 11, from: [9, 11, 12] },
  { clef: 'alto', note: 16, from: [14, 16, 17] },
  { clef: 'tenor', note: 14, from: [11, 12, 14] },
  { clef: 'alto', note: 7, from: [5, 7, 9] },
  { clef: 'tenor', note: 9, from: [7, 9, 11] },
  { clef: 'alto', note: 11, from: [11, 12, 14] },
];
export const ALTO_LINE: readonly number[] = [12, 11, 12, 14, 16, 12, 9, 11, 7, 9, 12];
export const ALTO_LINE_SPAN: Span = { over: 16 };
/** "Ode to Joy" for a viola. */
export const VIOLA: Tune = {
  notes: ODE.map((n) => n + 12),
  beats: ODE_BEATS,
  clef: 'alto',
  span: { over: 19 },
};
/** The first line of "Twinkle", as a cello reads it when it goes high. */
export const TENOR_STAR: Tune = { notes: TWINKLE, beats: [...LINE, ...LINE], clef: 'tenor' };

// 3. Sixths
/** A third, and its lower note played again above the other: a sixth. */
export const UPSIDE: readonly { low: number; high: number }[] = [
  { low: 0, high: 4 },
  { low: 4, high: 7 },
  { low: 5, high: 9 },
];
export const SIXTH_SPAN: Span = { over: 17 };
export const SIXTHS_HEARD: readonly (readonly [number, number])[] = [
  [0, 9],
  [4, 12],
  [2, 11],
  [0, 8],
  [5, 14],
  [2, 10],
  [7, 16],
  [9, 17],
];
/** On the white keys, where a sixth with both half steps in it is a minor one. */
export const SIXTHS_SEEN: readonly (readonly [number, number])[] = [
  [0, 9],
  [4, 12],
  [2, 11],
  [9, 17],
  [5, 14],
  [-1, 7],
  [7, 16],
  [4, 12],
];
/** "My Bonnie", four lines; each begins before its first bar. */
export const BONNIE: readonly Line[] = ['G2 | e2 d2 c2 | d2 c2 A2 | G2 E4- | E4', 'G2 | e2 d2 c2 | c2 B2 c2 | d6- | d4', 'G2 | e2 d2 c2 | d2 c2 A2 | G2 E4- | E4', 'G2 | A2 d2 c2 | B2 A2 B2 | c6- | c4'].map(line); // prettier-ignore
export const BONNIE_SPAN: Span = { over: 16 };
/** The long note at the end of a line goes on into the next bar. */
export const tiesOf = (lines: readonly (Line & Pick<Tune, 'ties'>)[]) =>
  lines.flatMap(({ ties = [] }, i) => {
    const before = lines.slice(0, i).reduce((n, l) => n + l.notes.length, 0);
    return ties.map((k) => k + before);
  });
/** A note that goes on over the bar line. */
export const TIED: Tune<Sound> = { ...line('C2 D2 C2 | E6- | E6'), bar: 3 };

// 4. Four to a beat
const [ONE, TWO] = [[1], [0.5, 0.5]];
const FOUR = [0.25, 0.25, 0.25, 0.25];
const LAST_TWO = [0.5, 0.25, 0.25];
const FIRST_TWO = [0.25, 0.25, 0.5];
const LEANS = [0.75, 0.25];
const row = (...cells: readonly (readonly number[])[]) => bar(...cells.flat());
/** One note to a beat, two, four, and one again. */
export const HOOFS: Tune = { notes: [0, 4, 4, 7, 7, 7, 7, 12], beats: [...ONE, ...TWO, ...FOUR, ...ONE] };
/** Two notes to a beat, alike or leaning on the first. */
export const EVEN: Tune = { notes: [0, 2, 4, 5, 7, 5, 4], beats: [...TWO, ...TWO, ...TWO, 1] };
export const LEANING: Tune = { ...EVEN, beats: [...LEANS, ...LEANS, ...LEANS, 1] };
export const GALLOPS: readonly Which[] = [
  which(row(FOUR, ONE, ONE, ONE), row(TWO, ONE, ONE, ONE), 0),
  which(row(LAST_TWO, ONE, LAST_TWO, ONE), row(FIRST_TWO, ONE, FIRST_TWO, ONE), 0),
  which(row(LEANS, ONE, ONE, ONE), row(TWO, ONE, ONE, ONE), 0),
  which(row(ONE, FOUR, ONE, ONE), row(ONE, LAST_TWO, ONE, ONE), 1),
  which(row(LEANS, LEANS, ONE, ONE), row(LAST_TWO, LAST_TWO, ONE, ONE), 1),
  which(row(FIRST_TWO, ONE, TWO, ONE), row(LAST_TWO, ONE, TWO, ONE), 0),
];
/** What one beat can hold here, and the beat that is not shown. */
export const QUICK_CELLS: readonly (readonly number[])[] = [TWO, FOUR, LAST_TWO];
export const QUICK_GAPS: readonly { beats: readonly (readonly number[])[]; gap: number }[] = [
  { beats: [ONE, FOUR, ONE, ONE], gap: 1 },
  { beats: [TWO, ONE, LAST_TWO, ONE], gap: 2 },
  { beats: [ONE, TWO, TWO, ONE], gap: 2 },
  { beats: [LAST_TWO, LAST_TWO, ONE, ONE], gap: 1 },
  { beats: [FOUR, TWO, ONE, ONE], gap: 1 },
  { beats: [ONE, ONE, FOUR, ONE], gap: 2 },
];
export const QUICK_TAPS: readonly Tune<Sound>[] = [
  { ...row(ONE, FOUR, ONE, FOUR, TWO, TWO, FOUR, ONE), bar: 4 },
  { ...row(LAST_TWO, LAST_TWO, TWO, TWO, LAST_TWO, LAST_TWO, FOUR, ONE), bar: 4 },
  { ...row(LEANS, LEANS, TWO, ONE, LEANS, LEANS, FIRST_TWO, ONE), bar: 4 },
];
/** Its first two lines; the last note ends the bar its first two began. */
export const SUSANNA: readonly Line[] = BOOK.susanna.lines.slice(0, 2).map(line);
export const SUSANNA_BAR = { bar: 2, up: 0.5 } as const;

// 5. Three to a beat
const THREE = [THIRD, THIRD, THIRD];
const parts = (cell: readonly number[], ...notes: readonly number[]): Tune => ({
  notes,
  beats: [...cell, ...cell, ...cell, 1],
});
/** The same three beats in two parts each, in three and in four. */
export const PARTED: readonly Tune[] = [
  parts(TWO, 0, 4, 2, 5, 4, 7, 12),
  parts(THREE, 0, 2, 4, 2, 4, 5, 4, 5, 7, 12),
  parts(FOUR, 0, 2, 4, 2, 2, 4, 5, 4, 4, 5, 7, 5, 12),
];
export const TRIPLETS: readonly Which[] = [
  which(row(TWO, TWO, ONE, ONE), row(THREE, THREE, ONE, ONE), 1),
  which(row(THREE, ONE, ONE, ONE), row(FOUR, ONE, ONE, ONE), 0),
  which(row(ONE, LAST_TWO, ONE, ONE), row(ONE, THREE, ONE, ONE), 1),
  which(row(ONE, THREE, TWO, ONE), row(ONE, TWO, THREE, ONE), 0),
  which(row(THREE, TWO, ONE, ONE), row(TWO, THREE, ONE, ONE), 1),
  which(row(ONE, ONE, LAST_TWO, ONE), row(ONE, ONE, THREE, ONE), 0),
];
export const THREE_CELLS: readonly (readonly number[])[] = [TWO, THREE, FOUR];
export const THREE_GAPS: readonly { beats: readonly (readonly number[])[]; gap: number }[] = [
  { beats: [ONE, THREE, ONE, ONE], gap: 1 },
  { beats: [ONE, ONE, TWO, ONE], gap: 2 },
  { beats: [ONE, THREE, FOUR, ONE], gap: 2 },
  { beats: [TWO, THREE, ONE, ONE], gap: 1 },
  { beats: [ONE, FOUR, THREE, ONE], gap: 2 },
  { beats: [ONE, TWO, THREE, ONE], gap: 1 },
];
export const THREE_TAPS: readonly Tune<Sound>[] = [
  { ...row(ONE, THREE, ONE, THREE, THREE, THREE, ONE, ONE), bar: 4 },
  { ...row(TWO, THREE, TWO, ONE, THREE, TWO, THREE, ONE), bar: 4 },
];
/** The Moonlight Sonata's first two bars, counted here in four, and the bass under them, an octave of each. */
export const MOONLIGHT: readonly Line[] = BOOK.moonlight.lines.slice(0, 2).map(line);
export const MOONLIGHT_SPAN: Span = { under: 1, over: 11 };
const MOON_BASS = [
  [40, 0, 4],
  [38, 4, 4],
] as const;
export function moonBass(gap: number, lead: number): Score {
  const notes = MOON_BASS.flatMap(([n, at, lasts]) =>
    [n, n + 12].map((x) => ({
      note: tone(x),
      at: (lead + at) * gap,
      duration: lasts * gap,
      volume: 0.42,
    })),
  );
  return { notes, at: notes.map(() => undefined), length: (lead + 8) * gap };
}
/** Slow, as it is played: seconds to a quarter note. */
export const MOON_PACES: readonly number[] = [60 / 54, 60 / 46, 60 / 38];

// 6. Off the beat
const SAME = [0, 4, 7, 4, 0];
/** Five notes that fall with the beat, and the same ones with the long note between two beats. */
export const ON_BEAT: Tune = { notes: SAME, beats: [0.5, 0.5, 1, 1, 1] };
export const OFF_BEAT: Tune = { notes: SAME, beats: [0.5, 1, 0.5, 1, 1] };
export const OFFS: readonly { tune: Tune<Sound>; off: boolean }[] = [
  { tune: bar(0.5, 1, 0.5, 1, 1), off: true },
  { tune: bar(0.5, 0.5, 1, 1, 1), off: false },
  { tune: bar(1, 0.5, 1, 0.5, 1), off: true },
  { tune: bar(1, 0.5, 0.5, 1, 1), off: false },
  { tune: bar(1, 1, 0.5, 0.5, 1), off: false },
  { tune: bar(1, 1, 0.5, 1, 0.5), off: true },
];
/** Does a note begin on that beat, or does one go on over it? */
export const BEGINS: readonly { tune: Tune<Sound>; beat: 2 | 3 | 4 }[] = [
  { tune: bar(0.5, 1, 0.5, 1, 1), beat: 2 },
  { tune: bar(1, 0.5, 0.5, 1, 1), beat: 3 },
  { tune: bar(1, 0.5, 1, 0.5, 1), beat: 3 },
  { tune: bar(0.5, 1, 0.5, 1, 1), beat: 3 },
  { tune: bar(1, 1, 0.5, 1, 0.5), beat: 4 },
  { tune: bar(1, 0.5, 1, 0.5, 1), beat: 2 },
  { tune: bar(1.5, 0.5, 1, 1), beat: 2 },
  { tune: bar(1, 1, 0.5, 0.5, 1), beat: 4 },
];
export const OFF_TAPS: readonly Tune<Sound>[] = [
  { ...bar(0.5, 1, 0.5, 1, 1, 0.5, 1, 0.5, 2), bar: 4 },
  { ...bar(1, 0.5, 1, 0.5, 1, 1, 0.5, 1, 1.5), bar: 4 },
  { ...bar(0.5, 1, 0.5, 1, 0.5, 0.5, 2, 1, 1), bar: 4, ties: [6] },
];
/** "The Entertainer", four bars from the notes that lead in. */
export const RAGTIME: readonly (Line & Pick<Tune, 'ties'>)[] = [
  line('D ^D | E c2 E c2 E c- | c4- c'),
  line('c d ^d | e c d e2 B d2 | c6'),
];
export const RAGTIME_TUNE: Tune<Sound> = {
  ...joined(RAGTIME),
  ties: tiesOf(RAGTIME),
  up: 1,
  span: { over: 16 },
};
/** Its left hand: a bass note, a chord, a bass note, a chord. */
export const STRIDE: readonly (readonly number[])[] = [
  [48], [52, 55, 60], [43], [55, 58, 60], [41], [57, 60], [40], [55, 60],
  [43], [52, 55, 60], [43], [53, 55, 59], [48], [52, 55, 60], [48],
]; // prettier-ignore
export function stride(gap: number, lead: number, up = 1): Score {
  const notes = STRIDE.flatMap((chord, i) =>
    chord.map((n) => ({
      note: tone(n),
      at: (lead + up + i) * gap,
      duration: gap * 0.7,
      volume: chord.length > 1 ? 0.26 : 0.46,
    })),
  );
  return { notes, at: notes.map(() => undefined), length: (lead + up + STRIDE.length) * gap };
}
/** The beat, from 1, each note of a bar begins on, with its halves. */
export const beginsOn = ({ beats }: Tune<Sound>) => starts(beats).map((b) => b + 1);
