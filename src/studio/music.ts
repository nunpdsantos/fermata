import type { Chord, Note, ScaleType, PitchedNote } from '../core/types/music';
import { getPitchClass as pc } from '../core/constants/notes';
import { buildScale, SCALE_FORMULAS } from '../core/constants/scales';
import { buildChord } from '../core/constants/chords';
import { chordShapesForCapo } from '../core/constants/guitarChordShapes';
import { getTuningById } from '../core/constants/guitarTunings';
import { spellIntervalAbove } from '../core/utils/degreeSpelling';
import { classicalDescendingNotes, classicalDescendingType } from '../core/utils/classicalScale';
import { withGlyphs } from '../core/utils/accidentalGlyphs';
import { noteToString } from '../core/types/music';
import { readSymbol, symbolFor } from '../components/explore/progression/progressionModel';
import { inversionOfBass } from '../utils/chordSelection';
import { CIRCLE_MAJOR, CIRCLE_MINOR } from '../components/theory/circleOfFifthsConstants';
import { atMidi, midi, mod, pitch, tone } from './pitch';

export { atMidi, midi, mod, pitch, tone };
export const nameOf = (n: Note) => withGlyphs(noteToString(n));
/** The black key's other name: C♯ is D♭ too. A white key has none. */
export const otherName = (n: PitchedNote): PitchedNote | null => {
  if (!n.accidental) return null;
  const up = n.accidental === '#';
  const natural = 'CDEFGAB'[('CDEFGAB'.indexOf(n.natural) + (up ? 1 : 6)) % 7] as Note['natural'];
  return { natural, accidental: up ? 'b' : '#', octave: n.octave };
};
export const tuningFor = (id: string) => getTuningById(id).strings.map(midi);
/** The lowest and the highest note there is: of the piano, or of the guitar as it is tuned, with its capo. */
export const span = (piano: boolean, opens: readonly number[], capo: number) =>
  piano ? ([21, 108] as const) : ([opens[0] + capo, opens[5] + 22] as const);
export const roots = Array.from({ length: 12 }, (_, i) => atMidi(i));
export const base = (n: Note) => 55 + mod(pc(n) - 7);
export const defaultChord = buildChord(roots[0], 'major');
/** How many sharps a key signature has, by VexFlow's name for it ("Em"); flats count below nought. */
export function signsOf(key: string | undefined): number {
  const [, letter, sign, minor] = /^([A-G])([#b]?)(m?)$/.exec(key ?? 'C') ?? [];
  if (!letter) return 0;
  return 'FCGDAEB'.indexOf(letter) - 1 + (sign === '#' ? 7 : sign ? -7 : 0) - (minor ? 3 : 0);
}
export const position = (n: PitchedNote) =>
  nameOf(n) +
  (n.octave +
    (n.natural === 'B' && n.accidental.startsWith('#')
      ? -1
      : n.natural === 'C' && n.accidental.startsWith('b')
        ? 1
        : 0));

export function interpret(chord: Chord, inv = 0) {
  const bass = inversionOfBass(chord);
  const plain = { ...chord };
  if (bass !== null) delete plain.bassNote;
  const inversion = bass ?? (plain.bassNote ? 0 : Math.max(0, Math.min(inv, plain.notes.length - 1)));
  const actual = inversion ? { ...plain, bassNote: plain.notes[inversion] } : plain;
  return { plain, inversion, actual };
}
export function fromSymbol(symbol: string) {
  return interpret(readSymbol(symbol) ?? defaultChord);
}
/**
 * The chord's notes that `grip` sounds, each once and as a musician spells
 * them: the bass first, then up the chord. Open E sounds E B E G♯ B E, and
 * is E, G♯, B.
 */
export function spelledNotes(chord: Chord, grip: Voicing): Note[] {
  const at = chord.bassNote ? chord.notes.findIndex((n) => pc(n) === pc(chord.bassNote!)) : 0;
  const upTheChord =
    at < 0 ? [chord.bassNote!, ...chord.notes] : [...chord.notes.slice(at), ...chord.notes.slice(0, at)];
  return upTheChord.filter((n) => grip.notes.some((x) => pc(x) === pc(n)));
}
export const chordSymbol = (c: Chord) =>
  withGlyphs(symbolFor(c) ?? c.algorithmicDisplayName ?? noteToString(c.root));
export function fits(chord: Chord) {
  const notes = chord.notes.map(pc);
  return [CIRCLE_MAJOR, CIRCLE_MINOR].flatMap((roots, i) =>
    roots.flatMap((root) => {
      const scale = i ? 'natural_minor' : 'major';
      const pcs = buildScale(root, scale).notes.map(pc);
      return notes.every((x) => pcs.includes(x)) ? [{ root, scale: scale as ScaleType }] : [];
    }),
  );
}
export type Stop = { row: number; fret: number; n: number; finger?: number | string };
export type Voicing = { notes: PitchedNote[]; stops: Stop[]; broken?: boolean };
const asKeys = (notes: PitchedNote[]): Voicing => ({ notes, stops: [] });
export function keyboardVoicings(chord: Chord, anchor = base(chord.root)) {
  const lowest = chord.bassNote ?? chord.root;
  const start = anchor + mod(pc(lowest) - pc(chord.root));
  const all = chord.notes
    .filter((n) => pc(n) !== pc(lowest))
    .map((n) => pitch(n, start + mod(pc(n) - pc(lowest))));
  const close = [pitch(lowest, start), ...all.sort((a, b) => midi(a) - midi(b))];
  const shift = (k: number, raise = -1) =>
    close
      .map((n, i) => ({ ...n, octave: n.octave + k + (i === raise ? 1 : 0) }))
      .sort((a, b) => midi(a) - midi(b));
  const versions = [close, shift(0, 1), ...(all.length > 2 ? [shift(0, 2)] : []), shift(-1), shift(-1, 1)];
  return versions.filter((notes) => notes.every((n) => midi(n) >= 21 && midi(n) <= 108)).map(asKeys);
}
export function stepNotes(root: Note, scale: ScaleType, span: number | null, anchor = base(root)) {
  if (span !== null)
    return [
      pitch(root, anchor),
      pitch(spellIntervalAbove(root, [1, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7, 7, 8][span], span), anchor + span),
    ];
  return [
    ...buildScale(root, scale).notes.map((n, i) => pitch(n, anchor + SCALE_FORMULAS[scale][i])),
    pitch(root, anchor + 12),
  ];
}

/** The scale on screen, going down: melodic minor comes down with the notes of the natural minor, under the same hand. */
export function comingDown(up: Voicing, root: Note, scale: ScaleType, opens: number[], capo: number): Voicing {
  if (classicalDescendingType(scale) === scale) return up;
  const spelled = classicalDescendingNotes(root, scale);
  const notes = up.notes.map((n, i) => {
    const to = spelled[i % spelled.length];
    return pitch(to, midi(n) - mod(midi(n) - pc(to)));
  });
  return {
    notes,
    stops: up.stops.map((s, i) => {
      const n = midi(notes[i]);
      const row = s.fret - (s.n - n) >= capo ? s.row : s.row - 1;
      return { row, n, fret: n - opens[row] };
    }),
  };
}

// A melody can use a string twice. Keep the entire melody in one small fret range.
export function locate(notes: PitchedNote[], opens: number[], capo: number): Voicing {
  const list = notes.map((n) => {
    let value = midi(n);
    while (value < opens[0] + capo) value += 12;
    while (value > opens[5] + 22) value -= 12;
    return pitch(n, value);
  });
  const choices = list.map((note) =>
    opens
      .map((start, row) => ({ row, fret: midi(note) - start, n: midi(note) }))
      .filter((s) => s.fret >= capo && s.fret <= 22),
  );
  for (let width = 3; width <= 22; width++)
    for (let low = capo; low + width <= 22; low++) {
      const stops = choices.map((opts) => opts.find((s) => s.fret >= low && s.fret <= low + width));
      if (stops.every((s) => s !== undefined)) return { notes: list, stops };
    }
  return { notes: list, stops: choices.flatMap((opts) => opts.slice(0, 1)) };
}

/** At most this many of the library's grips lead the list, so small shapes still have room. */
const LIBRARY_GRIPS = 5;
const GRIPS = 8;

// Standard tuning: the shapes guitarists learn come first, in the order the
// app's own library gives them (the first is the chord as a songbook draws it:
// open C, not three of its notes). Then compact shapes, each pitch class once.
// Any other tuning has no library, so it is all compact shapes. A grip always
// has the asked bass lowest: never claim a different bass is an inversion.
export function guitarVoicings(chord: Chord, tuningId: string, capo: number): Voicing[] {
  const opens = tuningFor(tuningId);
  const bass = pc(chord.bassNote ?? chord.root);
  const pcs = new Set<number>(chord.notes.map(pc));
  if (chord.bassNote) pcs.add(bass);
  const spelled = [...chord.notes, ...(chord.bassNote ? [chord.bassNote] : [])];
  const grip = (stops: Stop[]): Voicing | null => {
    const sorted = [...stops].sort((a, b) => a.n - b.n);
    if (
      !sorted.length ||
      sorted[0].n % 12 !== bass ||
      sorted.some((s) => s.fret < capo || s.fret > 22 || !pcs.has(s.n % 12))
    )
      return null;
    return {
      notes: sorted.map((s) =>
        pitch(
          spelled.find((n) => pc(n) === s.n % 12)!,
          s.n,
        ),
      ),
      stops: sorted,
    };
  };
  const library: Voicing[] = [];
  if (tuningId === 'standard') {
    const { plain, inversion } = interpret(chord);
    const { shapes, bassMatched } = chordShapesForCapo(plain, inversion, capo);
    for (const e of bassMatched ? shapes : []) {
      const made = grip(
        e.shape.strings.flatMap((p, row) =>
          p.fret === null
            ? []
            : [
                {
                  row,
                  n: opens[row] + e.baseFret + p.fret,
                  fret: e.baseFret + p.fret,
                  finger: p.finger ?? undefined,
                },
              ],
        ),
      );
      if (made && library.push(made) === LIBRARY_GRIPS) break;
    }
  }
  const compact: { cost: number; made: Voicing }[] = [];
  if (pcs.size <= 6) {
    for (let first = capo; first <= 19; first++) {
      const options = opens.map((start, row) =>
        Array.from({ length: 4 }, (_, j) => ({ row, fret: first + j, n: start + first + j })).filter((s) =>
          pcs.has(s.n % 12),
        ),
      );
      function search(row: number, a: Stop[]) {
        if (a.length === pcs.size) {
          const made = grip(a);
          if (!made) return;
          const frets = a.map((s) => s.fret);
          const rows = a.map((s) => s.row);
          const cost =
            (Math.max(...rows) - Math.min(...rows) + 1 - a.length) * 7 +
            (Math.max(...frets) - Math.min(...frets)) * 1.7 +
            Math.max(...frets) +
            Math.abs(made.stops[0].n - (base(chord.root) - 12 + mod(bass - pc(chord.root)))) * 0.65;
          compact.push({ cost, made });
          return;
        }
        if (6 - row < pcs.size - a.length) return;
        search(row + 1, a);
        for (const s of options[row]) {
          if ((!a.length && s.n % 12 !== bass) || a.some((v) => v.n % 12 === s.n % 12 || v.n >= s.n))
            continue;
          if (s.fret > capo && a.filter((v) => v.fret > capo).length >= 4) continue;
          search(row + 1, [...a, s]);
        }
      }
      search(0, []);
    }
  }
  compact.sort((a, b) => a.cost - b.cost);
  const unique = new Map<string, Voicing>();
  for (const made of [...library, ...compact.map((c) => c.made)]) {
    const key = made.stops.map((s) => s.row + ':' + s.fret).join();
    if (!unique.has(key)) unique.set(key, made);
    if (unique.size === GRIPS) break;
  }
  if (unique.size) return [...unique.values()];
  const notes = keyboardVoicings(chord)[0].notes;
  return [{ ...locate(notes, opens, capo), broken: true }];
}

/**
 * The shape of `next` nearest under the hand to `from`: the same strings, the
 * fewest frets moved. Going from C to Cm it is the shape where one finger
 * moves, so the one note that changes is what is seen and heard.
 */
export function nearestGrip(from: Voicing, next: readonly Voicing[]): number {
  const cost = (v: Voicing) => {
    if (!v.stops.length) return 0;
    let sum = 0;
    for (let row = 0; row < 6; row++) {
      const a = from.stops.find((s) => s.row === row);
      const b = v.stops.find((s) => s.row === row);
      if (a && b) sum += Math.abs(a.fret - b.fret);
      else if (a || b) sum += 0.5;
    }
    return sum;
  };
  return next.reduce((best, v, i) => (cost(v) < cost(next[best]) ? i : best), 0);
}
