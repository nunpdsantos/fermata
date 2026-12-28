/**
 * "Melody and bass", the third level of grade 2: everything its six lessons
 * ask, pure. togetherFacts.test.ts checks it. Notes are half steps from the
 * lesson's C.
 *
 * The left hand reads the bass clef, five white keys from the C below middle
 * C; the thumb of the guitar player reads the three low strings, under the
 * staff. "Ode to Joy" (ode.ts), "Hot Cross Buns" (tunes.ts), "Twinkle"
 * (pulse.ts), "Kuckuck, Kuckuck" (keeping.ts) and "When the Saints" (chords.ts)
 * are long out of copyright; what goes under them is ours. The first piece on
 * the guitar is the beginning of a waltz by Carulli (front/duets.ts).
 */
import { ODE, ODE_BEATS } from '../front/ode';
import { linesOf, typed, type Duet, type Hand, type Measured, type Way } from './duet';
import type { Span } from './highLow';
import type { Clef, Tune } from './staff';

interface Low {
  clef?: Clef;
  span: Span;
  /** What the others are counted from. */
  meet: readonly number[];
  name: readonly { note: number; from: readonly number[] }[];
  line: readonly number[];
  tune: Tune;
}
/** On the guitar an open string is where counting begins: D, A and the lowest E. The tune stands in G there. */
export const LOW: Record<Way, Low> = {
  piano: {
    clef: 'bass',
    span: { over: 7 },
    meet: [5, 0, 7],
    name: [
      { note: 5, from: [4, 5, 7] },
      { note: 0, from: [0, 2, 4] },
      { note: 4, from: [2, 4, 5] },
      { note: 7, from: [4, 5, 7] },
      { note: 2, from: [0, 2, 4] },
    ],
    line: [0, 2, 4, 5, 7, 4, 0, 5, 2, 0],
    tune: { notes: ODE, beats: ODE_BEATS },
  },
  guitar: {
    span: { under: 8, over: 2 },
    meet: [2, -3, -8],
    name: [
      { note: -3, from: [-5, -3, 2] },
      { note: 0, from: [-3, 0, 2] },
      { note: -8, from: [-8, -7, -5] },
      { note: -5, from: [-7, -5, -3] },
      { note: 2, from: [-1, 0, 2] },
      { note: -7, from: [-8, -7, -5] },
      { note: -1, from: [-3, -1, 0] },
    ],
    line: [2, 0, -1, -3, -5, -7, -8, -5, -3, 2],
    tune: { notes: ODE.map((n) => n - 5), beats: ODE_BEATS },
  },
};

/** The same music on both: on the guitar the melody is an octave higher, to be clear of the thumb. */
type Two = Record<Way, Duet>;
const both = (
  piano: readonly [string, string],
  guitar: readonly [string, string],
  measured?: Measured,
): Two => ({
  piano: linesOf([typed({ right: piano[0], left: piano[1] })], 'piano', measured)[0],
  guitar: linesOf([typed({ right: guitar[0], left: guitar[1] })], 'guitar', measured)[0],
});
/** "Hot Cross Buns", each bar answered below. */
export const BUNS = both(
  ['E2 D2 C4 | z8 | C C C C D D D D | z8', 'z8 | E,2 D,2 C,4 | z8 | E,2 D,2 C,4'],
  ['e2 d2 c4 | z8 | c c c c d d d d | z8', 'z8 | E2 D2 C4 | z8 | E2 D2 C4'],
);
/** "Ode to Joy", a bar for one hand and a bar for the other. */
export const JOY_TURNS = both(
  ['E2 E2 F2 G2 | z8 | C2 C2 D2 E2 | z8', 'z8 | G,2 F,2 E,2 D,2 | z8 | E,3 D, D,4'],
  ['e2 e2 f2 g2 | z8 | c2 c2 d2 e2 | z8', 'z8 | G2 F2 E2 D2 | z8 | E3 D D4'],
);
/** Whose is the note that is marked? On the guitar's one staff the stem says so: never a whole note. */
export const WHOSE: readonly { of: Two; hand: Hand; event: number }[] = [
  { of: both(['E2 G2 E4', 'C,8'], ['e2 g2 e4', 'C4 G,4']), hand: 'left', event: 0 },
  {
    of: both(['E2 G2 E4', 'C,8'], ['e2 g2 e4', 'C4 G,4']),
    hand: 'right',
    event: 1,
  },
  {
    of: both(['C2 D2 E4', 'C,4 G,4'], ['G2 A2 B4', 'G,4 D4']),
    hand: 'right',
    event: 0,
  },
  {
    of: both(['G4 E4', 'G,2 A,2 C4'], ['g4 e4', 'E2 F2 G4']),
    hand: 'left',
    event: 2,
  },
  {
    of: both(['F4 D4', 'D,4 G,4'], ['f4 d4', 'D4 G,4']),
    hand: 'left',
    event: 1,
  },
  {
    of: both(['D4 C4', 'G,4 C,4'], ['d4 c4', 'G,4 C4']),
    hand: 'right',
    event: 1,
  },
];
/** Two notes at once, every time. */
export const SAME = both(
  ['E4 D4 | C4 D4 | E4 F4 | E8', 'C,4 G,4 | C,4 G,4 | C,4 D,4 | C,8'],
  ['e4 d4 | c4 d4 | e4 f4 | e8', 'C4 G,4 | C4 G,4 | C4 D4 | C8'],
);
/** One long note under several. */
export const UNDER = both(
  ['E2 D2 C4 | E2 D2 C4 | C C C C D D D D | E2 D2 C4', 'C,8 | C,8 | C,4 G,4 | C,8'],
  ['e2 d2 c4 | e2 d2 c4 | c c c c d d d d | e2 d2 c4', 'C8 | C8 | C4 G,4 | C8'],
);
export const JOY = both(
  ['E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | E3 D D4', 'C,8 | G,8 | C,8 | G,8'],
  ['e2 e2 f2 g2 | g2 f2 e2 d2 | c2 c2 d2 e2 | e3 d d4', 'C8 | G,8 | C8 | G,8'],
);
/** The bass goes twice as slowly as the tune: "Twinkle". */
export const HALVES = both(
  ['C2 C2 G2 G2 | A2 A2 G4 | F2 F2 E2 E2 | D2 D2 C4', 'C,4 E,4 | F,4 E,4 | D,4 C,4 | G,4 C,4'],
  ['c2 c2 g2 g2 | a2 a2 g4 | f2 f2 e2 e2 | d2 d2 c4', 'C4 E4 | F4 E4 | D4 C4 | G,4 C4'],
);
/** While the tune holds its long notes, the bass moves: "When the Saints". */
export const ANSWERS = both(
  ['z2 C2 E2 F2 | G8 | z2 C2 E2 F2 | G8', 'C,8 | G,2 F,2 E,2 D,2 | C,8 | G,2 E,2 C,4'],
  ['z2 c2 e2 f2 | g8 | z2 c2 e2 f2 | g8', 'C8 | C2 B,2 A,2 B,2 | C8 | C2 G,2 C4'],
);
/** One bass note, then the rest of the chord twice: under "Kuckuck, Kuckuck"; on the guitar the chords by themselves, as in the waltz after it. */
export const WALTZ = both(
  [
    'E2 C2 z2 | E2 C2 z2 | D2 C2 D2 | C6',
    'C,2 [E,G,]2 [E,G,]2 | C,2 [E,G,]2 [E,G,]2 | B,,2 [F,G,]2 [F,G,]2 | C,2 [E,G,]2 z2',
  ],
  ['x2 [ce]2 [ce]2 | x2 [ce]2 [ce]2 | x2 [Bf]2 [Bf]2 | x2 [ce]2 [ce]2', 'C6 | C6 | G,6 | C6'],
  { bar: 3 },
);
