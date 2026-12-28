/**
 * The songs of the course, whole, to be played again whenever the learner
 * likes: each joins the list when the lesson that teaches the last of what
 * it needs is done (`EARNED` in course.ts). Pure; tunes.test.ts checks it.
 *
 * Whose they are and where the notes come from is said beside each tune in the
 * lessons' own files; what is added here is note for note as the scores on
 * Wikipedia have it: the second line of "Ode to Joy" (the first again, with
 * another end), the middle of "Twinkle", the way "Au clair de la lune" comes
 * back to its first line after the third. The other forty are in songbook.ts.
 */
import { SAINTS } from '../lesson/chords';
import { PHRASES } from '../lesson/earTune';
import { BIRTHDAY } from '../lesson/intervals';
import { BUNS, CUCKOO } from '../lesson/keeping';
import { LINE, TWINKLE } from '../lesson/pulse';
import type { Span } from '../lesson/highLow';
import { GREEN, MERRY, MERRY_SPAN, ROW } from '../lesson/minors';
import { MOON } from '../lesson/scales';
import {
  BASS_A,
  BOURREE,
  BOURREE_BASSES,
  BOURREE_SPAN,
  CANON,
  CANON_BASS,
  ELISE,
  ELISE_SPAN,
} from '../lesson/sounds';
import {
  HAVA,
  joined,
  MARCH_LINE,
  MINUET,
  MINUET_BASS,
  MINUET_SPAN,
  SAILOR,
  SAILOR_SPAN,
  THEME,
  THEME_BASSES,
  THEME_LOW,
  TURCA,
} from '../lesson/pieces';
import { CLAIR, HANS, type Sound, type Tune } from '../lesson/staff';
import { EARNED, type Said, type SongId } from './course';
import { ODE, ODE_BEATS } from './ode';
import { abc, BOOK } from './songbook';

type Line = Pick<Tune<Sound>, 'notes' | 'beats' | 'ties'>;
export interface Song {
  id: SongId;
  name: string | Said;
  /** As it is written, a line at a time; notes are half steps from the lesson's C, or from home for `home`. */
  lines: readonly Line[];
  bar?: number;
  flats?: readonly number[];
  signature?: number;
  /** Its home is where the instrument's easiest chords are, and a band plays along. */
  band?: true;
  /** Shorter notes than the course has taught by then: until it has, read without lengths, and heard with them. */
  loose?: true;
  /** How many times slower than the course's own pace it goes. */
  slow?: number;
  /** What it needs in view, if that is more than the lesson's octave. */
  span?: Span;
  /** Beats before its first whole bar, and what its beats are when they are not quarter notes (staff.ts). */
  up?: number;
  unit?: number;
  /** A bass that plays along; `low`: the key its nought is, for an instrument whose C is this one. */
  bass?: { line: Line; low: (c: number) => number };
}
const up = ({ notes, beats }: Line, by: number): Line => ({
  notes: notes.map((n) => (n === null ? null : n + by)),
  beats,
});
const twice = <T>(x: T) => [x, x];
const G = 7;
const F = 5;
const B_FLAT = [10];

const TWINKLES: Line = { notes: TWINKLE, beats: [...LINE, ...LINE] };
const JOY: Line = { notes: ODE, beats: ODE_BEATS };
const LEARNED: readonly Song[] = [
  { id: 'hans', name: 'Hänschen klein', lines: HANS },
  { id: 'buns', name: 'Hot Cross Buns', lines: [BUNS] },
  {
    id: 'joy',
    name: ['Ode to Joy', 'Ode à Alegria', 'Himno de la alegría'],
    lines: [JOY, { notes: [...ODE.slice(0, -3), 2, 0, 0], beats: ODE_BEATS }],
  },
  { id: 'cuckoo', name: 'Kuckuck, Kuckuck', lines: CUCKOO, bar: 3 },
  {
    id: 'star',
    name: ['Twinkle, Twinkle, Little Star', 'Brilha, brilha, estrelinha', 'Estrellita, ¿dónde estás?'],
    lines: [TWINKLES, { notes: twice([7, 7, 5, 5, 4, 4, 2]).flat(), beats: [...LINE, ...LINE] }, TWINKLES],
  },
  {
    id: 'moon',
    name: 'Au clair de la lune',
    lines: [up(CLAIR, G), up(CLAIR, G), MOON, up(CLAIR, G)],
    signature: 1,
  },
  {
    id: 'jacques',
    name: 'Frère Jacques',
    lines: PHRASES.map((p) => up({ notes: twice(p.notes).flat(), beats: twice(p.beats).flat() }, F)),
    flats: B_FLAT,
    signature: -1,
    span: { over: 14 },
  },
  {
    id: 'birthday',
    name: ['Happy Birthday', 'Parabéns a você', 'Cumpleaños feliz'],
    lines: BIRTHDAY,
    flats: B_FLAT,
    signature: -1,
    bar: 3,
    up: 1,
    loose: true,
  },
  { id: 'saints', name: 'When the Saints Go Marching In', lines: SAINTS, band: true },
  { id: 'merry', name: 'God Rest Ye Merry, Gentlemen', lines: MERRY, up: 1, span: MERRY_SPAN },
  { id: 'row', name: 'Row, Row, Row Your Boat', lines: ROW, bar: 3, unit: 1.5 },
  {
    id: 'green',
    name: 'Greensleeves',
    lines: GREEN,
    bar: 3,
    unit: 1.5,
    up: 0.5,
    signature: 1,
    span: { under: 1, over: 14 },
  },
  {
    id: 'bourree',
    name: ['Bourrée (Bach)', 'Bourrée (Bach)', 'Bourrée (Bach)'],
    lines: BOURREE,
    up: 1,
    unit: 2,
    span: BOURREE_SPAN,
    bass: { line: BOURREE_BASSES, low: () => BASS_A },
  },
  {
    id: 'elise',
    name: ['Für Elise (Beethoven)', 'Para Elisa (Beethoven)', 'Para Elisa (Beethoven)'],
    lines: ELISE,
    bar: 1.5,
    unit: 0.5,
    up: 0.5,
    span: ELISE_SPAN,
  },
  {
    id: 'canon',
    name: ['Canon (Pachelbel)', 'Cânone (Pachelbel)', 'Canon (Pachelbel)'],
    lines: CANON,
    span: { over: 16 },
    bass: { line: CANON_BASS, low: (c) => c - 12 },
  },
  {
    id: 'mozart',
    name: ['Sonata in A, theme in C (Mozart)', 'Sonata em Lá, tema em Dó (Mozart)', 'Sonata en la, tema en do (Mozart)'],
    lines: THEME,
    bar: 3,
    unit: 1.5,
    bass: { line: joined(THEME_BASSES), low: () => THEME_LOW },
  },
  { id: 'sailor', name: 'Drunken Sailor', lines: SAILOR, bar: 2, span: SAILOR_SPAN },
  { id: 'hava', name: 'Hava Nagila', lines: HAVA },
  {
    id: 'turca',
    name: ['Turkish March (Mozart)', 'Marcha Turca (Mozart)', 'Marcha turca (Mozart)'],
    lines: [
      { notes: TURCA.notes.slice(0, 12), beats: TURCA.beats.slice(0, 12) },
      { notes: TURCA.notes.slice(12), beats: TURCA.beats.slice(12) },
    ],
    up: TURCA.up,
    span: TURCA.span,
    bass: { line: MARCH_LINE, low: (c) => c },
  },
  {
    id: 'minuet',
    name: ['Minuet in G (Petzold)', 'Minueto em Sol (Petzold)', 'Minueto en sol (Petzold)'],
    lines: MINUET,
    bar: 3,
    signature: 1,
    span: MINUET_SPAN,
    bass: { line: joined(MINUET_BASS), low: (c) => c },
  },
];
/** A song of the book, its lines read; what is written as a flat there is one. */
const read = ([id, { lines: typed, ...song }]: [string, (typeof BOOK)[string]]): Song => {
  const lines = typed.map(abc);
  const flats = [...new Set(lines.flatMap((l) => l.flats))];
  return { id: id as SongId, ...song, lines, ...(flats.length && { flats }) };
};
const ORDER = Object.keys(EARNED);
export const SONGS: readonly Song[] = [...LEARNED, ...Object.entries(BOOK).map(read)].sort(
  (a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id),
);
/** All its lines as one tune. */
export const whole = ({ lines, bar, flats, signature, span, up, unit }: Song): Tune<Sound> => {
  const ties = lines.flatMap((l, i) => {
    const before = lines.slice(0, i).reduce((n, x) => n + x.notes.length, 0);
    return l.ties?.map((k) => k + before) ?? [];
  });
  return {
    notes: lines.flatMap((l) => l.notes),
    beats: lines.flatMap((l) => l.beats),
    ...(bar && { bar }),
    ...(flats && { flats }),
    ...(signature && { signature }),
    ...(span && { span }),
    ...(up && { up }),
    ...(unit && { unit }),
    ...(ties.length && { ties }),
  };
};
