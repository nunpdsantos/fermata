/**
 * "New colours", the second half of grade 5: everything its six lessons
 * ask, pure. buildingFacts.test.ts checks it. Notes are half steps from the
 * lesson's C.
 *
 * Whose the tunes are, all long out of copyright: the first Gymnopédie (Erik
 * Satie, 1888), its first phrase and the two chords under it, as the Mutopia
 * Project's score has them, moved from D to C, its last note held for half as
 * long; "Deck the Halls" (the Welsh "Nos Galan", printed in 1794), as the
 * Digital Tradition has it, in C; the refrain of "Jingle Bells" (James
 * Pierpont, 1857), as it is in songbook.ts with every note half as long; the
 * second movement of the Sixth Symphony (Pyotr Tchaikovsky, 1893)
 * and the Promenade from "Pictures at an Exhibition" (Modest Mussorgsky, 1874),
 * how each begins, as the English Wikipedia's scores have them, moved to C;
 * "Twinkle, Twinkle", "Ode to Joy" and "Oh! Susanna" (songbook.ts). The chords
 * under the carol and "Jingle Bells" are the plain ones of song books, and the
 * short lines nobody is named for are ours.
 */
import { tone } from '../music';
import type { Changes, Place } from './chords';
import type { Span } from './highLow';
import { joined, on, type Line, type Mode } from './pieces';
import { starts, type Score } from './pulse';
import { line, tiesOf } from './readings';
import { THIRD, type Sound, type Tune } from './staff';

type Tied = Line & Pick<Tune, 'ties'>;

// 1. Two softer sevenths
export type Seventh = 'major' | 'minor' | 'dominant';
export const SEVENTH: Record<Seventh, readonly number[]> = {
  major: [0, 4, 7, 11],
  minor: [0, 3, 7, 10],
  dominant: [0, 4, 7, 10],
};
export const SEVENTHS = Object.keys(SEVENTH) as Seventh[];
/** What stands after the chord's letter. */
export const SUFFIX: Record<Seventh, string> = { major: 'maj7', minor: 'm7', dominant: '7' };
export interface Four {
  root: number;
  kind: Seventh;
}
export const ADDED: readonly Four[] = [
  { root: 0, kind: 'major' },
  { root: 2, kind: 'minor' },
  { root: 5, kind: 'major' },
];
export const FOURS_SPAN: Span = { under: 5, over: 17 };
/** All of white keys. */
export const WHITE_FOURS: readonly Four[] = [
  { root: 0, kind: 'major' },
  { root: 7, kind: 'dominant' },
  { root: 2, kind: 'minor' },
  { root: 5, kind: 'major' },
  { root: 4, kind: 'minor' },
  { root: -5, kind: 'dominant' },
  { root: -3, kind: 'minor' },
];
export const FOURS_HEARD: readonly Four[] = [
  { root: 0, kind: 'major' },
  { root: 0, kind: 'dominant' },
  { root: 2, kind: 'minor' },
  { root: 5, kind: 'major' },
  { root: 4, kind: 'minor' },
  { root: 0, kind: 'dominant' },
];
const SATIE_LINES: readonly Tied[] = ['z2 e2 g2 | f2 e2 B2 | A2 B2 c2 | G6', 'E6- | E6'].map(line);
export const SATIE: Tune<Sound> = {
  ...joined(SATIE_LINES),
  ties: tiesOf(SATIE_LINES),
  bar: 3,
  span: { under: -4, over: 19 },
};
export const SATIE_PACES = [60 / 66, 60 / 56, 60 / 46];
/** F with its major seventh, then C with its own, a bar each: the bass, and the chord on the second beat. */
const SWAY = [
  [41, [57, 60, 64]],
  [36, [55, 59, 64]],
] as const;
export function sway(gap: number, lead: number, bars = 6): Score {
  const notes = Array.from({ length: bars }, (_, bar) => {
    const [bass, chord] = SWAY[bar % 2];
    const at = (lead + bar * 3) * gap;
    return [
      { note: tone(bass), at, duration: gap * 3, volume: 0.42 },
      ...chord.map((n) => ({ note: tone(n), at: at + gap, duration: gap * 2, volume: 0.26 })),
    ];
  }).flat();
  return { notes, at: notes.map(() => undefined), length: (lead + bars * 3) * gap };
}

// 2. Changing key
/** "Deck the Halls", its four lines. */
export const HALLS: readonly Line[] = [
  line('G3 F E2 D2 | C2 D2 E2 C2 | D E F D E3 D | C2 B,2 C4'),
  line('G3 F E2 D2 | C2 D2 E2 C2 | D E F D E3 D | C2 B,2 C4'),
  line('D3 E F2 D2 | E3 F G2 D2 | E ^F G2 A B c2 | B2 A2 G4'),
  line('G3 F E2 D2 | C2 D2 E2 C2 | A A A A G3 F | E2 D2 C4'),
];
export const HALLS_SPAN: Span = { under: 1 };
/** The two middle ones and the last. */
export const HALLS_TUNE: Tune<Sound> = { ...joined(HALLS.slice(1)), span: HALLS_SPAN };
export const HALLS_PACES = [60 / 88, 60 / 72, 60 / 56];
export type Home = 0 | 5 | 7;
export const HOMES: readonly Home[] = [5, 0, 7];
/** Two bars that begin in C and end there, a fifth up or a fifth down. */
export interface Going {
  notes: readonly number[];
  to: Home;
}
export const GOING_BEATS: readonly number[] = [1, 1, 1, 1, 1, 1, 2];
export const GOINGS: readonly Going[] = [
  { notes: [0, 4, 7, 4, 2, 6, 7], to: 7 },
  { notes: [0, 4, 7, 4, 2, -1, 0], to: 0 },
  { notes: [7, 4, 0, 4, 10, 7, 5], to: 5 },
  { notes: [4, 0, 4, 7, 5, 2, 0], to: 0 },
  { notes: [7, 4, 7, 12, 9, 6, 7], to: 7 },
  { notes: [4, 5, 7, 0, 10, 4, 5], to: 5 },
  { notes: [7, 5, 4, 0, -1, 2, 0], to: 0 },
  { notes: [4, 7, 4, 0, 6, 9, 7], to: 7 },
];
/** Those that leave C. */
export const LEAVING = GOINGS.filter(({ to }) => to);
/** The one note C major does not have. */
export const stranger = ({ notes }: Going) => notes.findIndex((n) => n === 6 || n === 10);
/** The chords under it, soft: home, then the new home's own dominant, and there it is. */
export function leading({ to }: Going, gap: number): Score {
  const chords = [
    { root: 0, notes: [0, 4, 7], at: 0, beats: 4 },
    { root: to + 7, notes: [0, 4, 7, 10], at: 4, beats: 2 },
    { root: to, notes: [0, 4, 7], at: 6, beats: 2 },
  ];
  const notes = chords.flatMap(({ root, notes, at, beats }) =>
    notes.map((n) => ({
      note: tone(48 + ((root + n) % 12)),
      at: at * gap,
      duration: beats * gap * 0.94,
      volume: 0.28,
    })),
  );
  return { notes, at: notes.map(() => undefined), length: 8 * gap };
}

// 3. The fifth of the fifth
/** D minor, made major, given its seventh, and where that goes. */
export const POINTING: readonly {
  given: readonly number[];
  want: readonly number[];
  chord: readonly number[];
}[] = [
  { given: [2, 9], want: [6], chord: [2, 6, 9] },
  { given: [2, 6, 9], want: [12], chord: [2, 6, 9, 12] },
  { given: [2, 6, 9, 12], want: [7, 11], chord: [7, 11, 14] },
];
/** From C down to the G below it. */
export const IN_G = -5;
/** The same in the key of the instrument's own chords. */
export const pointing = (piano: boolean) =>
  POINTING.map((round) => {
    const { given, want, chord } = round;
    if (piano) return round;
    const down = (notes: readonly number[]) => notes.map((n) => n + IN_G);
    return { given: down(given), want: down(want), chord: down(chord) };
  });
export const POINTING_SPAN: Span = { over: 14 };
export const TWO_FIFTHS: readonly Place[] = [1, 2, 7, 1];
/** Which chord came second? */
export const SECONDS: readonly (readonly Place[])[] = [
  [1, 2, 7, 1],
  [1, 4, 7, 1],
  [1, 4, 7, 1],
  [1, 2, 7, 1],
  [1, 6, 7, 1],
  [1, 2, 7, 1],
];
export const SECOND_PADS = [2, 4, 6] as const;
/** Each of them a fifth above the next. */
export const FALLING: Changes = { chords: [1, 6, 2, 7, 1, 6, 2, 7, 1], beats: [4, 4, 4, 4, 4, 4, 4, 2, 2] };
const halved = (l: Line): Line => ({ ...l, beats: l.beats.map((b) => b / 2) });
export const JINGLES: readonly Line[] = [
  'E2 E2 E4 | E2 E2 E4 | E2 G2 C3 D | E8',
  'F2 F2 F3 F | F2 E2 E2 E E | E2 D2 D2 E2 | D4 G4',
  'E2 E2 E4 | E2 E2 E4 | E2 G2 C3 D | E8',
  'F2 F2 F3 F | F2 E2 E2 E E | G2 G2 F2 D2 | C8',
].map((l) => halved(line(l)));
export const JINGLE: Changes = {
  chords: [1, 1, 1, 1, 4, 1, 2, 7, 1, 1, 1, 1, 4, 1, 7, 1],
  beats: Array<number>(16).fill(2),
  bar: 2,
  tune: { ...joined(JINGLES), bar: 2 },
};

// 4. Five and seven
const group = (groups: readonly number[], unit?: number) => ({
  bar: groups.reduce((a, b) => a + b, 0),
  groups,
  ...(unit && { unit }),
});
const THREE_TWO = group([3, 2]);
const TWO_THREE = group([2, 3]);
const SEVEN = group([1, 1, 1.5], 0.5);
/** A bar of each, and another to end on. */
export const COUNTED: readonly Tune<Sound>[] = [
  { notes: [0, 4, 7, 4, 5, 2, 0], beats: [1, 1, 1, 1, 1, 1, 2], bar: 4 },
  { notes: [0, 4, 7, 5, 2, 4, 2, -1, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 2], ...THREE_TWO },
  {
    notes: [0, 2, 4, 5, 7, 5, 4, 5, 4, 2, -1, 0],
    beats: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.5],
    ...SEVEN,
  },
];
const E = 4;
const rhythm = (kind: Partial<Tune>, ...beats: readonly number[]): Tune<Sound> => ({
  notes: beats.map(() => E),
  beats,
  ...kind,
});
const FOUR = { bar: 4 };
/** How many beats? Twice the same bar, so that it can be counted. */
export const FOUR_OR_FIVE: readonly Tune<Sound>[] = [
  rhythm(THREE_TWO, 1, 1, 1, 1, 1, 1, 1, 1, 2),
  rhythm(FOUR, 1, 1, 1, 1, 1, 1, 2),
  rhythm(TWO_THREE, 2, 1, 1, 1, 2, 1, 1, 1),
  rhythm(FOUR, 2, 1, 1, 2, 1, 1),
  rhythm(THREE_TWO, 1, 0.5, 0.5, 1, 1, 1, 1, 0.5, 0.5, 1, 2),
  rhythm(FOUR, 1, 0.5, 0.5, 1, 1, 1, 0.5, 0.5, 2),
];
/** Which signature? */
export const SIGNED: readonly Tune<Sound>[] = [
  rhythm(THREE_TWO, 1, 1, 1, 2),
  rhythm(SEVEN, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5),
  rhythm(FOUR, 1, 1, 0.5, 0.5, 1),
  rhythm(TWO_THREE, 1, 1, 1, 0.5, 0.5, 1),
  rhythm(SEVEN, 1, 0.5, 0.5, 1.5),
  rhythm(FOUR, 2, 0.5, 0.5, 1),
  rhythm(THREE_TWO, 3, 1, 1),
  rhythm(SEVEN, 1, 1, 0.5, 0.5, 0.5),
];
export const SIGNED_AS = ['4/4', '5/4', '7/8'] as const;
export const ODD_TAPS: readonly Tune<Sound>[] = [
  rhythm(THREE_TWO, 1, 1, 1, 1, 1, 1, 0.5, 0.5, 1, 1, 1, 3, 2),
  rhythm(TWO_THREE, 1, 1, 1, 1, 1, 2, 1, 0.5, 0.5, 1, 2, 3),
  rhythm(SEVEN, 1, 1, 0.5, 0.5, 0.5, 1, 1, 1.5, 1, 1, 0.5, 0.5, 0.5, 1, 1, 1.5),
];
const turned = [1, 1, THIRD, THIRD, THIRD, 1, 1];
export const LIMPING: readonly Line[] = [
  { notes: [4, 5, 7, 5, 7, 9, 11, 12, 9, 11], beats: [...turned, 1, 1, 3] },
  { notes: [7, 9, 11, 9, 11, 12, 14, 16, 12, 14], beats: [...turned, 1, 1, 3] },
];
export const LIMPING_TUNE: Tune<Sound> = { ...joined(LIMPING), ...TWO_THREE, span: { under: -4, over: 16 } };
export const PROMENADE: Tune<Sound> = {
  notes: [9, 7, 12, 14, 19, 16, 14, 19, 16, 12, 14, 9, 7],
  beats: [1, 1, 1, 0.5, 0.5, 1, 0.5, 0.5, 1, 1, 1, 1, 1],
  bar: 5,
  changes: [{ at: 5, bar: 6 }],
  span: { under: -7, over: 19 },
};

// 5. Two more modes
const FROM_F: Span = { under: -5, over: 17 };
const FROM_E: Span = { under: -4, over: 16 };
export const MAJOR_F = on(5, 'major', FROM_F);
export const LYDIAN_F = on(5, 'lydian', FROM_F);
export const MINOR_E = on(4, 'minor', FROM_E);
export const PHRYGIAN_E = on(4, 'phrygian', FROM_E);
/** On the white keys, each from its own home and back. */
export const WHERE_HOME: readonly { notes: readonly number[]; mode: Mode }[] = [
  { notes: [5, 7, 9, 11, 12, 9, 7, 5], mode: 'lydian' },
  { notes: [4, 5, 7, 9, 11, 7, 5, 4], mode: 'phrygian' },
  { notes: [2, 4, 5, 9, 7, 5, 4, 2], mode: 'dorian' },
  { notes: [5, 9, 12, 11, 9, 7, 4, 5], mode: 'lydian' },
  { notes: [7, 9, 11, 14, 12, 11, 9, 7], mode: 'mixolydian' },
  { notes: [4, 7, 11, 12, 9, 7, 5, 4], mode: 'phrygian' },
];
export const HOME_MODES = ['dorian', 'phrygian', 'lydian', 'mixolydian'] as const;
export const COLOURS = ['lydian', 'major', 'phrygian'] as const;
export const COLOURS_HEARD: readonly { mode: (typeof COLOURS)[number]; root: number }[] = [
  { mode: 'lydian', root: 0 },
  { mode: 'phrygian', root: 0 },
  { mode: 'major', root: 0 },
  { mode: 'phrygian', root: 4 },
  { mode: 'major', root: 5 },
  { mode: 'lydian', root: 5 },
];
/** What a mode is written with, from any note. */
export const COLOUR_FLATS: readonly number[] = [1, 3, 8, 10];
/** A tune of ours in each. */
export const FLOATING: readonly Line[] = [
  line('F2 A2 c2 | B4 A2 | G2 A2 B2 | c6'),
  line('c2 B2 A2 | B4 G2 | A2 G2 E2 | F6'),
];
export const FLOATING_TUNE: Tune<Sound> = { ...joined(FLOATING), bar: 3, span: { under: -4, over: 12 } };
export const BURNING: Tune<Sound> = {
  ...line('E2 F2 G2 F2 | E4 B4 | c2 B2 A2 G2 | F2 G F E4'),
  span: { under: -4, over: 12 },
};

// 6. The shape of a piece
const STAR_LINES: readonly Line[] = [
  line('C2 C2 G2 G2 | A2 A2 G4 | F2 F2 E2 E2 | D2 D2 C4'),
  line('G2 G2 F2 F2 | E2 E2 D4 | G2 G2 F2 F2 | E2 E2 D4'),
];
const [STAR_A, STAR_B] = STAR_LINES;
export const STAR_SHAPE: readonly Line[] = [STAR_A, STAR_B, STAR_A];
export const JOY_SHAPE: readonly Line[] = [
  line('E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | E3 D D4'),
  line('E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | D3 C C4'),
  line('D2 D2 E2 C2 | D2 E F E2 C2 | D2 E F E2 D2 | C2 D2 G,4'),
  line('E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | D3 C C4'),
];
export const SUSANNA_SHAPE: readonly Line[] = [
  line('C/ D/ | E G G3/2 A/ | G E C3/2 D/ | E E D C | D3'),
  line('C/ D/ | E G G3/2 A/ | G E C3/2 D/ | E E D D | C3 z'),
  line('F2 F2 | A A2 A | G G E C | D3'),
  line('C/ D/ | E G G3/2 A/ | G E C3/2 D/ | E E D D | C3'),
];
export const SUSANNA_WHOLE: Tune<Sound> = { ...joined(SUSANNA_SHAPE), bar: 2, up: 0.5 };
/** As much of a line as `beats` hold. */
export function opening({ notes, beats }: Line, length: number): Line {
  const from = starts(beats);
  const ends = from.findIndex((b) => b >= length);
  const n = ends < 0 ? notes.length : ends;
  return { notes: notes.slice(0, n), beats: beats.slice(0, n) };
}
const [JOY_A, , JOY_B] = JOY_SHAPE;
const [SUSANNA_A, , SUSANNA_B] = SUSANNA_SHAPE;
/** The first two bars of one line, and of another. */
export const PAIRS: readonly {
  two: readonly [Line, Line];
  same: boolean;
  beats: number;
  bar: number;
  up?: number;
}[] = [
  { two: [STAR_A, STAR_B], same: false, beats: 8, bar: 4 },
  { two: [JOY_A, JOY_A], same: true, beats: 8, bar: 4 },
  { two: [SUSANNA_A, SUSANNA_A], same: true, beats: 4.5, bar: 2, up: 0.5 },
  { two: [JOY_A, JOY_B], same: false, beats: 8, bar: 4 },
  { two: [STAR_A, STAR_A], same: true, beats: 8, bar: 4 },
  { two: [SUSANNA_A, SUSANNA_B], same: false, beats: 4, bar: 2 },
];
export type Letter = 'A' | 'B';
/** What each line is called, the one that is not told, and how each begins. */
export const SHAPES: readonly { letters: readonly Letter[]; hidden: number; lines: readonly Line[] }[] = [
  { letters: ['A', 'B', 'A'], hidden: 2, lines: STAR_SHAPE.map((l) => opening(l, 8)) },
  { letters: ['A', 'A', 'B', 'A'], hidden: 2, lines: JOY_SHAPE.map((l) => opening(l, 8)) },
  { letters: ['A', 'A', 'B', 'A'], hidden: 3, lines: SUSANNA_SHAPE.map((l) => opening(l, 4)) },
  { letters: ['A', 'A', 'B', 'A'], hidden: 1, lines: JOY_SHAPE.map((l) => opening(l, 8)) },
  { letters: ['A', 'B', 'A'], hidden: 1, lines: STAR_SHAPE.map((l) => opening(l, 8)) },
  { letters: ['A', 'A', 'B', 'A'], hidden: 2, lines: SUSANNA_SHAPE.map((l) => opening(l, 4)) },
];
/** The way each line begins, one after another with a breath between; `at` tells which of them. */
export function shaped(lines: readonly Line[], low: number, gap: number): Score {
  let from = 0;
  const notes = lines.flatMap(({ notes, beats }) => {
    const at = starts(beats);
    const events = notes.flatMap((n, i) =>
      n === null
        ? []
        : [{ note: tone(low + n), at: (from + at[i]) * gap, duration: beats[i] * gap * 0.96, volume: 0.75 }],
    );
    from += at.at(-1)! + beats.at(-1)! + 1;
    return events;
  });
  const told = lines.flatMap(({ notes }, k) =>
    notes.filter((n) => n !== null).map((_, i) => (i ? undefined : k)),
  );
  return { notes, at: told, length: from * gap };
}
