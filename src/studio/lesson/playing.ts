/**
 * "Ways to play", the second half of grade 4: everything its six lessons ask,
 * pure. playingFacts.test.ts checks it. Notes are half steps from the lesson's
 * C.
 *
 * Whose the tunes are, all long out of copyright: the theme of the "Surprise"
 * Symphony's second movement (Joseph Haydn, 1791), its first eight bars, and
 * the opening of the Sonata in C, K. 545 (Wolfgang Amadeus Mozart, 1788), with
 * its left hand, as the English Wikipedia's scores have them; "Ode to Joy"
 * (ode.ts); "Frère Jacques" (scales.ts); "Amazing Grace" (the tune "New
 * Britain", 1829), the English Wikipedia's score moved from G to C. The blues
 * is ours: its chords are the plain twelve bars, its tune one short phrase of
 * the blues scale.
 */
import { tone } from '../music';
import { ODE, ODE_BEATS } from '../front/ode';
import type { Changes } from './chords';
import type { Level } from './glyphs';
import type { Span } from './highLow';
import { joined, type Line } from './pieces';
import type { Score } from './pulse';
import { line } from './readings';
import type { Sound, Tune } from './staff';
import { majorOf } from './useKeyNames';

const even = (notes: readonly number[], span?: Span): Tune => ({
  notes,
  beats: notes.map((_, i) => (i < notes.length - 1 ? 1 : 2)),
  span,
});
// 1. Loud and soft, short and long
/** The surprise, two lines; all but the long notes are cut short. */
export const TIPTOE: readonly Line[] = [
  line('C C E E G G E2 | F F D D B, B, G,2'),
  line('C C E E G G E2 | c c ^F ^F G2 G, z'),
];
export const TIPTOE_SPAN: Span = { under: 5, over: 12 };
const cut = (tune: Line) => tune.beats.flatMap((b, i) => (b < 1 && tune.notes[i] !== null ? [i] : []));
const playedAs = (tune: Line, is: Level): Tune<Sound> => ({
  ...tune,
  bar: 2,
  short: cut(tune),
  levels: [{ at: 0, is }],
  span: TIPTOE_SPAN,
});
export const LOUDLY = playedAs(TIPTOE[0], 'f');
export const SOFTLY = playedAs(TIPTOE[0], 'p');
export const SURPRISE = playedAs(joined(TIPTOE), 'p');
/** The same again, softer still. */
export const SOFTER = playedAs(
  joined([
    TIPTOE[0],
    // It breaks off after its last note, for the chord.
    {
      notes: [...TIPTOE[1].notes.slice(0, -2), null, null],
      beats: [...TIPTOE[1].beats.slice(0, -3), 0.5, 0.5, 1],
    },
  ]),
  'pp',
);
/** The beat of it on which the chord falls. */
export const CRASH = 15;
/** D, B and G, and the kettledrum's own G under them, as loud as can be. */
export const CHORD: readonly number[] = [2, 11, 19];
export function crash(gap: number, at: number): Score {
  const notes = [-17, -5, ...CHORD].map((n) => ({
    note: tone(60 + n),
    at: at * gap,
    duration: gap * 1.6,
    volume: 1,
  }));
  return { notes, at: notes.map(() => undefined), length: (at + 2) * gap };
}
const HILL = [0, 2, 4, 5, 7, 5, 4, 2, 0];
const HILL_BEATS = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 4];
export const CUT: Tune = { notes: HILL, beats: HILL_BEATS, short: HILL.slice(1).map((_, i) => i) };
export const SMOOTH: Tune = { notes: HILL, beats: HILL_BEATS, slurs: [[0, HILL.length - 1]] };
/** The hill upside down: it goes down by the steps it went up, which is C minor. */
const VALLEY = { notes: HILL.map((n) => 7 - n), flats: [3] };
export type Touch = Level | 'short' | 'smooth';
export const LEVELS: readonly Level[] = ['pp', 'p', 'f', 'ff'];
export const TOUCHES: readonly Touch[] = ['p', 'short', 'f', 'smooth', 'ff', 'short', 'pp', 'smooth'];
/** How each is written, on the same three notes. */
export const touched = (touch: Touch): Tune => {
  const tune = { notes: [4, 5, 7], beats: [1, 1, 2] };
  if (touch === 'short') return { ...tune, short: [0, 1, 2] };
  if (touch === 'smooth') return { ...tune, slurs: [[0, 2]] };
  return { ...tune, levels: [{ at: 0, is: touch }] };
};
const STEPS = [0, 2, 4, 5, 7, 9, 11, 12];
const swell = (levels: Tune['levels'], notes = STEPS): Tune => ({ notes, beats: notes.map(() => 1), levels });
export type Going = 'short' | 'smooth' | 'louder' | 'softer';
/** Up or down a scale, and louder or softer on the way, whichever way it goes. */
export const GOINGS: readonly { is: Going; tune: Tune }[] = [
  { is: 'louder', tune: swell([{ at: 0, is: 'pp' }, { at: 3, is: 'p' }, { at: 6, is: 'f' }]) },
  { is: 'short', tune: CUT },
  { is: 'softer', tune: swell([{ at: 0, is: 'f' }, { at: 3, is: 'p' }, { at: 6, is: 'pp' }]) },
  { is: 'smooth', tune: SMOOTH },
  { is: 'softer', tune: swell([{ at: 0, is: 'ff' }, { at: 3, is: 'p' }, { at: 6, is: 'pp' }], [...STEPS].reverse()) },
  { is: 'smooth', tune: { ...SMOOTH, ...VALLEY } },
  { is: 'louder', tune: swell([{ at: 0, is: 'p' }, { at: 4, is: 'f' }, { at: 6, is: 'ff' }], [...STEPS].reverse()) },
  { is: 'short', tune: { ...CUT, ...VALLEY } },
]; // prettier-ignore

// 2. The same tune, another key
const joy = (by: number, signature: number, span?: Span): Tune => ({
  notes: ODE.map((n) => n + by),
  beats: ODE_BEATS,
  signature,
  span,
});
export const JOY_C = joy(0, 0);
/** As Beethoven wrote it. */
export const JOY_D = joy(2, 2);
export const JOY_E_FLAT = joy(3, -3);
export const JOY_A = joy(-3, 3, { under: 3, over: 9 });
/** A major scale with every sign written, and the signature that would say them all. */
export const SIGNATURES: readonly { signature: number; from: readonly number[] }[] = [
  { signature: 2, from: [1, 2, 3] },
  { signature: -1, from: [-1, -2, 1] },
  { signature: 3, from: [2, 3, 4] },
  { signature: -3, from: [-2, -3, -4] },
  { signature: 1, from: [0, 1, 2] },
  { signature: -2, from: [-1, -2, -3] },
];
export const scaleIn = (signature: number) => {
  const home = majorOf(signature);
  return STEPS.map((n) => n + (home > 9 ? home - 12 : home));
};

// 3. Broken chords
/** One chord at once, and its notes in turn: low, high, middle, high. */
export const AT_ONCE: readonly number[] = [0, 4, 7];
export const IN_TURN: Tune = {
  notes: [0, 7, 4, 7, 0, 7, 4, 7, 0],
  beats: [...Array<number>(8).fill(0.5), 4],
};
/** Which chord is it, by its notes? `root`: what it is called after. */
export const BROKEN: readonly {
  notes: readonly number[];
  root: number;
  from: readonly number[];
}[] = [
  { notes: [0, 7, 4, 7], root: 0, from: [0, 5, 7] },
  { notes: [0, 9, 5, 9], root: 5, from: [0, 5, 7] },
  { notes: [-1, 7, 2, 7], root: 7, from: [0, 5, 7] },
  { notes: [2, 11, 7, 11], root: 7, from: [2, 5, 7] },
  { notes: [4, 12, 7, 12], root: 0, from: [0, 4, 7] },
  { notes: [5, 12, 9, 12], root: 5, from: [0, 5, 9] },
];
const alberti = (...bars: readonly (readonly number[])[]): Line => ({
  notes: bars.flatMap(([low, high, middle]) => [low, high, middle, high]),
  beats: bars.flatMap(() => [0.5, 0.5, 0.5, 0.5]),
});
const [IN_C, IN_G7, IN_F, IN_G] = [
  [0, 7, 4],
  [2, 7, 5],
  [0, 9, 5],
  [-1, 7, 2],
] as const;
/** The left hand of the Sonata, four bars, two to a line. */
export const LEFT: readonly Line[] = [alberti(IN_C, IN_C, IN_G7, IN_C), alberti(IN_F, IN_C, IN_G, IN_C)];
export const LEFT_SPAN: Span = { under: 1, over: 9 };
export const RIGHT: Line = line("c4 e2 g2 | B3 c/ d/ c2 z2 | a4 g2 c'2 | g2 f e/ f/ e2 z2");
export const RIGHT_SPAN: Span = { under: -11, over: 24 };

// 4. Two voices
/** "Frère Jacques", each half a line. */
export const ROUND: readonly Line[] = [
  line('C2 D2 E2 C2 | C2 D2 E2 C2 | E2 F2 G4 | E2 F2 G4'),
  line('G A G F E2 C2 | G A G F E2 C2 | C2 G,2 C4 | C2 G,2 C4'),
];
export const ROUND_SPAN: Span = { under: 5, over: 9 };
/** The second voice begins when the first has sung so many beats. */
export const APART = 8;
/** Two bars at a time, as they come in a round: one voice, or one over another. */
const [BELLS, SLEEP, RING, DING] = [0, 1].flatMap((i) => {
  const { notes, beats } = ROUND[i];
  let at = 0;
  const cutAt = beats.findIndex((b) => (at += b) > APART);
  return [
    { notes: notes.slice(0, cutAt), beats: beats.slice(0, cutAt) },
    { notes: notes.slice(cutAt), beats: beats.slice(cutAt) },
  ];
});
export const VOICES: readonly { one: Line; other?: Line }[] = [
  { one: BELLS },
  { one: SLEEP, other: BELLS },
  { one: RING, other: DING },
  { one: SLEEP },
  { one: RING, other: BELLS },
  { one: RING },
];
/** Coming in second: two bars to listen to first. */
export const SECOND: Tune<Sound> = {
  notes: [null, null, ...joined(ROUND).notes],
  beats: [4, 4, ...joined(ROUND).beats],
  span: ROUND_SPAN,
};

// 5. The five-note scale
export const PENTA: readonly number[] = [0, 2, 4, 7, 9, 12];
export const PENTA_TUNE = even(PENTA);
export const MAJOR_TUNE = even(STEPS);
/** Four notes, one of them not in the scale from C. */
export const ODD_ONE: readonly (readonly number[])[] = [
  [0, 2, 4, 5],
  [9, 7, 11, 12],
  [4, 5, 7, 9],
  [12, 11, 9, 7],
  [7, 4, 5, 2],
  [11, 12, 14, 9],
];
export const isIn = (scale: readonly number[], n: number) => scale.includes(((n % 12) + 12) % 12);
export type Scale = 'major' | 'minor' | 'penta' | 'blues';
export const BLUES_SCALE: readonly number[] = [0, 3, 5, 6, 7, 10, 12];
export const BLUES_FLATS: readonly number[] = [3, 6, 10];
export const SCALES: Record<Scale, readonly number[]> = {
  major: STEPS,
  minor: [0, 2, 3, 5, 7, 8, 10, 12],
  penta: PENTA,
  blues: BLUES_SCALE,
};
export interface HeardScale {
  is: Scale;
  root: number;
  down?: true;
}
export const PENTA_EARS: readonly HeardScale[] = [
  { is: 'penta', root: 0 },
  { is: 'major', root: 0 },
  { is: 'minor', root: 0 },
  { is: 'penta', root: 2, down: true },
  { is: 'major', root: 2, down: true },
  { is: 'penta', root: 5 },
];
/** "Amazing Grace", a line of the verse at a time; each begins before its first bar. */
export const GRACE: readonly Line[] = [
  line('G,2 | C4 E C | E4 D2 | C4 A,2 | G,4'),
  line('G,2 | C4 E C | E4 D2 | G4'),
  line('E2 | G3 E G E | C4 G,2 | A,3 C C A, | G,4'),
  line('G,2 | C4 E C | E4 D2 | C4'),
];
export const GRACE_SPAN: Span = { under: 5, over: 7 };
export const GRACE_TUNE: Tune<Sound> = { ...joined(GRACE), bar: 3, up: 1, span: GRACE_SPAN };
/** Under it C and G, held as bagpipes hold them. */
export function drone(gap: number, lead: number, beats: number): Score {
  const notes = Array.from({ length: Math.ceil((beats - 1) / 3) }, (_, bar) =>
    [48, 55].map((n) => ({
      note: tone(n),
      at: (lead + 1 + bar * 3) * gap,
      duration: gap * Math.min(3, beats - 1 - bar * 3),
      volume: 0.26,
    })),
  ).flat();
  return { notes, at: notes.map(() => undefined), length: (lead + beats) * gap };
}

// 6. Twelve bars of blues
export const TWELVE: Changes = {
  chords: [1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 1],
  beats: Array<number>(12).fill(4),
  rows: 3,
};
export const BLUES_EARS: readonly HeardScale[] = [
  { is: 'blues', root: 0 },
  { is: 'major', root: 0 },
  { is: 'penta', root: 0 },
  { is: 'blues', root: 2 },
  { is: 'penta', root: 2 },
  { is: 'blues', root: 0, down: true },
];
const RIFF = 'C2 _E2 F _G F _E | C4 z4 | ';
/** Twelve bars of it, four to a line: the same phrase over the first two chords, and an answer. */
export const BLUES: readonly Line[] = [
  line(RIFF + RIFF),
  line(RIFF + RIFF),
  line('G2 _B2 G2 F2 | F2 _E2 F _G F _E | C4 z4 | z8'),
];
export const BLUES_TUNE: Tune<Sound> = { ...joined(BLUES), flats: BLUES_FLATS };
