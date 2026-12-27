/**
 * Level 9, "Real pieces": everything its six lessons ask, pure.
 * levelNineFacts.test.ts checks it. Notes are half steps from the lesson's C.
 *
 * Whose the tunes are, all long out of copyright: the theme of the Sonata in A,
 * K. 331, and the opening of its last movement, "Rondo alla Turca" (Wolfgang
 * Amadeus Mozart, about 1783), the first eight bars moved to C, as the Mutopia
 * Project's score has them, the other with its note values doubled and its
 * small notes written out, as the English Wikipedia's has it; the Minuet in G
 * (Christian Petzold, copied out in Anna Magdalena Bach's notebook of 1725),
 * its first sixteen bars without their ornaments, with the left hand, as
 * Mutopia's score has it; "What Shall We Do with the Drunken Sailor", a
 * sailors' song older than 1840, as the German Wikipedia's has it; and "Hava
 * Nagila", an old Hasidic melody without words, moved up a whole step, as the
 * English Wikipedia's has it.
 */
import type { Mark } from './glyphs';
import type { Place } from './chords';
import type { Span } from './highLow';
import type { Written } from './layOut';
import { HARMONIC } from './minors';
import type { Score } from './pulse';
import { tone } from '../music';
import type { Sound, Tune } from './staff';

export type Line = Pick<Tune<Sound>, 'notes' | 'beats'>;
const even = (notes: readonly number[], span?: Span): Tune => ({
  notes,
  beats: notes.map((_, i) => (i < notes.length - 1 ? 1 : 2)),
  span,
});

// 1. The dominant seventh
/** Over the lowest note: a major chord, and a minor seventh on top. */
export const DOMINANT: readonly number[] = [0, 4, 7, 10];
/** A chord there already, and the seventh to add. */
export const ADD: readonly { root: number; flats: readonly number[] }[] = [
  { root: -5, flats: [] },
  { root: 0, flats: [10] },
  { root: 2, flats: [] },
];
export type Four = 'dominant' | 'other';
export const FOURS: readonly { notes: readonly number[]; flats?: readonly number[] }[] = [
  { notes: [7, 11, 14, 17] },
  { notes: [0, 4, 7, 11] },
  { notes: [2, 6, 9, 12] },
  { notes: [2, 5, 9, 12] },
  { notes: [0, 4, 7, 10], flats: [10] },
  { notes: [5, 9, 12, 16] },
  { notes: [4, 8, 11, 14] },
  { notes: [4, 7, 11, 14] },
];
/** Is it a major chord with a minor seventh on top? */
export const isDominant = (notes: readonly number[]) => notes.map((n) => n - notes[0]).join() === '0,4,7,10';
export type Full = 'major' | 'minor' | 'dominant';
export const FULL: Record<Full, readonly number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  dominant: DOMINANT,
};
export const FULLS = Object.keys(FULL) as Full[];
export const BY_EAR: readonly { root: number; kind: Full }[] = [
  { root: 0, kind: 'dominant' },
  { root: 5, kind: 'major' },
  { root: 2, kind: 'minor' },
  { root: 2, kind: 'dominant' },
  { root: 0, kind: 'major' },
  { root: 4, kind: 'minor' },
  { root: 4, kind: 'dominant' },
  { root: 2, kind: 'dominant' },
];
/** Its third goes up a half step and its seventh down one: home. */
export const HOMEWARDS: readonly {
  from: readonly number[];
  to: readonly number[];
  home: readonly number[];
  flats: readonly number[];
}[] = [
  { from: [-5, -1, 2, 5], to: [0, 4], home: [-5, 0, 4], flats: [] },
  { from: [0, 4, 7, 10], to: [5, 9], home: [0, 5, 9], flats: [10] },
];
export const DOMINANT_SPAN: Span = { under: 5, over: 14 };

// 2. Cadences in a real piece
const SWAY = [0.75, 0.25, 0.5, 1, 0.5];
/** The same beginning twice; the first time it stops half way, the second it comes home. */
export const THEME: readonly Line[] = [
  {
    notes: [4, 5, 4, 7, 7, 2, 4, 2, 5, 5, 0, 0, 2, 2, 4, 7, 5, 4, 2],
    beats: [...SWAY, ...SWAY, 1, 0.5, 1, 0.5, 1, 0.25, 0.25, 1, 0.5],
  },
  {
    notes: [4, 5, 4, 7, 7, 2, 4, 2, 5, 5, 0, 2, 4, 5, 4, 2, 0, null],
    beats: [...SWAY, ...SWAY, 1, 0.5, 1, 0.5, 1, 0.5, 1, 0.5],
  },
];
/** Its bass, from the C an octave above the lowest C of a guitar: the same keys on any instrument. */
export const THEME_BASSES: readonly Line[] = [
  {
    notes: [-12, -10, -12, -8, -8, -13, -12, -13, -10, -10, -15, -15, -13, -13, -12, -19, -17],
    beats: [...SWAY, ...SWAY, 1, 0.5, 1, 0.5, 1, 0.5, 1.5],
  },
  {
    notes: [-12, -10, -12, -8, -8, -13, -12, -13, -10, -10, -15, -13, -12, -19, -17, -29, -24, null],
    beats: [...SWAY, ...SWAY, 1, 0.5, 1, 0.5, 1, 0.5, 1, 0.5],
  },
];
export const THEME_LOW = 60;
export const HALVES: readonly Tune<Sound>[] = THEME.map((line) => ({ ...line, bar: 3, unit: 1.5 }));
export type Cadence = 'authentic' | 'plagal' | 'half' | 'deceptive';
export const CADENCES: readonly Cadence[] = ['authentic', 'plagal', 'half', 'deceptive'];
/** Where the bass goes at the very end, from the home note: its last two steps of the scale. */
export const STEPS: Record<Cadence, readonly [number, number]> = {
  authentic: [5, 1],
  plagal: [4, 1],
  half: [1, 5],
  deceptive: [5, 6],
};
/** The last bass notes of a line in C, three or four of them. */
export const BASSES: readonly { notes: readonly number[]; ends: Cadence }[] = [
  { notes: [0, 5, 7, 0], ends: 'authentic' },
  { notes: [0, 5, 0, 7], ends: 'half' },
  { notes: [0, 7, 5, 0], ends: 'plagal' },
  { notes: [0, 5, 7, 9], ends: 'deceptive' },
  { notes: [0, 5, -5, 0], ends: 'authentic' },
  { notes: [5, 7, 0, 7], ends: 'half' },
  { notes: [0, 9, 5, 0], ends: 'plagal' },
  { notes: [0, 4, 7, 9], ends: 'deceptive' },
];
/** Lines of chords, the fifth with its seventh where it goes on. */
export const ENDINGS: readonly { chords: readonly Place[]; ends: Cadence }[] = [
  { chords: [1, 4, 7, 1], ends: 'authentic' },
  { chords: [1, 4, 1, 5], ends: 'half' },
  { chords: [1, 4, 7, 6], ends: 'deceptive' },
  { chords: [1, 6, 4, 1], ends: 'plagal' },
  { chords: [1, 1, 7, 6], ends: 'deceptive' },
  { chords: [4, 7, 1, 5], ends: 'half' },
  { chords: [1, 6, 7, 1], ends: 'authentic' },
  { chords: [1, 7, 4, 1], ends: 'plagal' },
];

// 3. Modes
export type Mode = 'major' | 'minor' | 'dorian' | 'mixolydian' | 'lydian' | 'phrygian';
/** On the white keys, each from its own note. */
export const WHITE_FROM: Record<Mode, number> = {
  major: 0,
  dorian: 2,
  phrygian: 4,
  lydian: 5,
  mixolydian: 7,
  minor: 9,
};
export const MODES: readonly Mode[] = ['major', 'dorian', 'mixolydian', 'minor'];
export const MODE: Record<Mode, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11, 12],
  dorian: [0, 2, 3, 5, 7, 9, 10, 12],
  mixolydian: [0, 2, 4, 5, 7, 9, 10, 12],
  minor: [0, 2, 3, 5, 7, 8, 10, 12],
  lydian: [0, 2, 4, 6, 7, 9, 11, 12],
  phrygian: [0, 1, 3, 5, 7, 8, 10, 12],
};
export const on = (root: number, mode: Mode, span?: Span) =>
  even(
    MODE[mode].map((n) => n + root),
    span,
  );
const FROM_D: Span = { over: 14 };
const FROM_G: Span = { under: 5, over: 7 };
export const MINOR_D = on(2, 'minor', FROM_D);
export const DORIAN_D = on(2, 'dorian', FROM_D);
export const MAJOR_G = on(-5, 'major', FROM_G);
export const MIXOLYDIAN_G = on(-5, 'mixolydian', FROM_G);
/** Lines on the white keys that begin and end on their home note. */
export const WHERE_FROM: readonly { notes: readonly number[]; mode: Mode }[] = [
  { notes: [2, 4, 5, 7, 9, 5, 4, 2], mode: 'dorian' },
  { notes: [0, 2, 4, 5, 7, 4, 2, 0], mode: 'major' },
  { notes: [7, 9, 11, 12, 14, 11, 9, 7], mode: 'mixolydian' },
  { notes: [9, 11, 12, 14, 16, 12, 11, 9], mode: 'minor' },
  { notes: [2, 5, 9, 11, 12, 9, 5, 2], mode: 'dorian' },
  { notes: [7, 11, 14, 12, 11, 9, 5, 7], mode: 'mixolydian' },
  { notes: [9, 7, 5, 4, 7, 9, 12, 9], mode: 'minor' },
  { notes: [0, 4, 7, 9, 7, 5, 2, 0], mode: 'major' },
];
/** All three from the same note: only the scale changes. */
export const EAR_MODES = ['major', 'mixolydian', 'dorian'] as const;
export const HEAR_MODES: readonly { mode: (typeof EAR_MODES)[number]; root: number }[] = [
  { mode: 'mixolydian', root: 0 },
  { mode: 'dorian', root: 0 },
  { mode: 'major', root: 0 },
  { mode: 'dorian', root: 2 },
  { mode: 'major', root: 2 },
  { mode: 'mixolydian', root: 2 },
];
const HEAVE = [0.5, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.5, 0.5, 0.5];
const same = (n: number) => [n, n, n, n, n, n];
/** "What shall we do with the drunken sailor", and what is sung after it to nearly the same notes. */
export const SAILOR: readonly Line[] = [
  { notes: [...same(9), 9, 2, 5, 9, ...same(7), 7, 0, 4, 7], beats: [...HEAVE, ...HEAVE] },
  {
    notes: [...same(9), 9, 11, 12, 14, 12, 9, 7, 4, 2, 2],
    beats: [...HEAVE, 0.5, 0.5, 0.5, 0.5, 1, 1],
  },
];
export const SAILOR_SPAN: Span = { over: 14 };
export const SAILOR_TUNE: Tune<Sound> = { ...SAILOR[1], bar: 2, span: SAILOR_SPAN };

// 4. Scales from elsewhere
export type Far = 'spanish' | 'hungarian';
export const FAR: Record<Far, readonly number[]> = {
  spanish: [0, 1, 4, 5, 7, 8, 10, 12],
  hungarian: [0, 2, 3, 6, 7, 8, 11, 12],
};
/** From E, and from A: with one or two sharps. */
export const SPANISH_E: readonly number[] = FAR.spanish.map((n) => n + 4);
export const HUNGARIAN_A: readonly number[] = FAR.hungarian.map((n) => n - 3);
export const SPANISH_SPAN: Span = { under: -4, over: 16 };
export const HUNGARIAN_SPAN: Span = { under: 3, over: 9 };
/** How many steps of three half steps a scale has. */
export const leaps = (scale: readonly number[]) => scale.filter((n, i) => i && n - scale[i - 1] === 3).length;
export type Heard = 'major' | Far;
export const HEARDS: readonly Heard[] = ['major', 'spanish', 'hungarian'];
export const SCALE: Record<Heard, readonly number[]> = { major: MODE.major, ...FAR };
export const FAR_AWAY: readonly { kind: Heard; down?: boolean }[] = [
  { kind: 'spanish' },
  { kind: 'hungarian' },
  { kind: 'major' },
  { kind: 'spanish', down: true },
  { kind: 'hungarian', down: true },
  { kind: 'major', down: true },
];
/** To look at: which of the two is it, or the harmonic minor, whose one jump is near its end? */
export type Look = Far | 'harmonic';
export const LOOKED: Record<Look, readonly number[]> = { harmonic: HARMONIC, ...FAR };
export const LOOKS = Object.keys(LOOKED) as Look[];
export const LOOK_FAR: readonly { root: number; kind: Look; flats?: readonly number[] }[] = [
  { root: 4, kind: 'spanish' },
  { root: 0, kind: 'hungarian', flats: [3, 8] },
  { root: 2, kind: 'harmonic', flats: [10] },
  { root: 2, kind: 'spanish', flats: [3, 10] },
  { root: 4, kind: 'harmonic' },
  { root: 2, kind: 'hungarian', flats: [10] },
];
const HORA = [1, 1.5, 0.5, 0.5, 0.5];
/** "Hava Nagila": its first four bars, and the four that answer. */
export const HAVA: readonly Line[] = [
  {
    notes: [4, 4, 8, 5, 4, 8, 8, 11, 9, 8, 9, 9, 12, 11, 9, 8, 5, 4, 5, 4],
    beats: [...HORA, ...HORA, ...HORA, 1, 0.25, 0.25, 0.5, 2],
  },
  {
    notes: [8, 8, 5, 4, 4, 4, 5, 5, 4, 2, 2, 2, 2, 5, 4, 2, 2, 9, 8, 5, 4, 5, 4],
    beats: [0.5, 1, 0.5, 0.5, 0.5, 1, 0.5, 1, 0.5, 0.5, 0.5, 1, 1, 0.75, 0.25, 0.5, 0.5, 1, 1, 0.25, 0.25, 0.5, 2],
  },
]; // prettier-ignore

// 5. Ornaments
export type Ornament = 'trill' | 'mordent' | 'turn' | 'grace';
export const ORNAMENTS: readonly Ornament[] = ['trill', 'mordent', 'turn', 'grace'];
/** The note above and the one below, from the note itself, in the scale of C. */
const NEXT: Record<number, readonly [up: number, down: number]> = { 7: [9, 5], 9: [11, 7], 12: [14, 11] };
/** How each is played on one of those notes, as long as two beats. */
export function played(ornament: Ornament, n: number): Tune {
  const [up, down] = NEXT[n];
  if (ornament === 'trill')
    return { notes: [n, up, n, up, n, up, n, up, n], beats: [...Array<number>(8).fill(0.125), 1] };
  if (ornament === 'mordent') return { notes: [n, down, n], beats: [0.125, 0.125, 1.75] };
  if (ornament === 'turn') return { notes: [up, n, down, n], beats: [0.25, 0.25, 0.25, 1.25] };
  return { notes: [up, n], beats: [0.125, 1.875] };
}
/** How it is written. */
export const signedAs = (ornament: Ornament, n: number): Written => ({
  n,
  beats: 2,
  ...(ornament === 'grace' ? { grace: { n: NEXT[n][0] } } : { mark: ornament satisfies Mark }),
});
/** Its shape, for a picture: a trill goes on, so there it is short. */
export const shapeOf = (ornament: Ornament): readonly number[] =>
  ({ trill: [0, 2, 0, 2, 0, 2], mordent: [2, 0, 2], turn: [2, 1, 0, 1], grace: [2, 0] })[ornament];
export const SIGNS: readonly { ornament: Ornament; n: number }[] = [
  { ornament: 'mordent', n: 7 },
  { ornament: 'trill', n: 9 },
  { ornament: 'turn', n: 7 },
  { ornament: 'grace', n: 12 },
  { ornament: 'trill', n: 7 },
  { ornament: 'turn', n: 9 },
  { ornament: 'grace', n: 7 },
  { ornament: 'mordent', n: 12 },
];
const quick = [0.5, 0.5, 0.5, 0.5];
/** "Rondo alla Turca", its first phrase. */
export const TURCA: Tune<Sound> = {
  notes: [11, 9, 8, 9, 12, null, 14, 12, 11, 12, 16, null, 17, 16, 15, 16, 23, 21, 20, 21, 23, 21, 20, 21, 24],
  beats: [...quick, 1, 1, ...quick, 1, 1, ...quick, ...quick, ...quick, 2],
  up: 2,
  span: { under: -7, over: 24 },
}; // prettier-ignore
/** Its first two turns, each round the note it then goes on from. */
export const TURNS: Tune<Sound> = {
  notes: TURCA.notes.slice(0, 11),
  beats: [...TURCA.beats.slice(0, 10), 2],
  up: 2,
  span: { under: -7, over: 16 },
};
/** The left hand under it, beat by beat: a bass note, or two notes over it. */
const MARCH = [true, false, false, false, true, false, false, false, true, false, true, false, true, false];
/** The same hand, by its lowest notes alone: what goes along with the song. */
export const MARCH_LINE: Line = {
  notes: [null, ...MARCH.map((bass) => (bass ? -3 : 4))],
  beats: [2, ...MARCH.map(() => 1)],
};
export function marching(low: number, gap: number, lead: number, beats = MARCH.length): Score {
  const notes = MARCH.slice(0, beats).flatMap((bass, i) =>
    (bass ? [-3] : [0, 4]).map((n) => ({
      note: tone(low + n),
      at: (lead + TURCA.up! + i) * gap,
      duration: gap * 0.7,
      volume: bass ? 0.45 : 0.28,
    })),
  );
  return { notes, at: notes.map(() => undefined), length: (lead + TURCA.up! + beats) * gap };
}

// 6. A whole piece
/** The Minuet, four bars to a line. */
export const MINUET: readonly Line[] = [
  {
    notes: [14, 7, 9, 11, 12, 14, 7, 7, 16, 12, 14, 16, 18, 19, 7, 7],
    beats: [1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1],
  },
  {
    notes: [12, 14, 12, 11, 9, 11, 12, 11, 9, 7, 6, 7, 9, 11, 7, 9],
    beats: [1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 3],
  },
  {
    notes: [14, 7, 9, 11, 12, 14, 7, 7, 16, 12, 14, 16, 18, 19, 7, 7],
    beats: [1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1],
  },
  {
    notes: [12, 14, 12, 11, 9, 11, 12, 11, 9, 7, 9, 11, 9, 7, 6, 7],
    beats: [1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 3],
  },
];
export const MINUET_BASS: readonly Line[] = [
  { notes: [-5, -3, -1, 0, -1], beats: [2, 1, 3, 3, 3] },
  { notes: [-3, -5, 2, -1, -5, 2, -10, 0, -1, -3], beats: [3, 3, 1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5] },
  { notes: [-1, -3, -5, -1, -5, 0, -1, 0, -1, -3, -5], beats: [2, 1, 1, 1, 1, 3, 1, 0.5, 0.5, 0.5, 0.5] },
  { notes: [-3, -6, -5, -1, 0, 2, -10, -5, -5], beats: [2, 1, 2, 1, 1, 1, 1, 2, 1] },
];
export const MINUET_SPAN: Span = { under: -5, over: 19 };
export const joined = (lines: readonly Line[]): Line => ({
  notes: lines.flatMap((l) => l.notes),
  beats: lines.flatMap((l) => l.beats),
});
const inG = (lines: readonly Line[]): Tune<Sound> => ({
  ...joined(lines),
  bar: 3,
  signature: 1,
  span: MINUET_SPAN,
});
export const FIRST_HALF = inG(MINUET.slice(0, 2));
export const ALL = inG(MINUET);
/** Two bars at a time, to look at before a note is played. */
const bars = ({ notes, beats }: Line, from: number, to: number): Tune<Sound> => {
  let at = 0;
  const here = notes.flatMap((n, i) => {
    const start = at;
    at += beats[i];
    return start >= from * 3 && start < to * 3 ? [{ n, beats: beats[i] }] : [];
  });
  return { notes: here.map((x) => x.n), beats: here.map((x) => x.beats), bar: 3, signature: 1 };
};
export const GLANCES = {
  opening: bars(MINUET[0], 0, 2),
  next: bars(MINUET[0], 2, 4),
  pause: bars(MINUET[1], 2, 4),
  end: bars(MINUET[3], 2, 4),
};
