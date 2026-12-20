import type { Chord, Note, ScaleType, PitchedNote, PitchClass } from '../core/types/music';
import { getPitchClass as pc, getSimplestSpelling } from '../core/constants/notes';
import { buildScale, SCALE_FORMULAS } from '../core/constants/scales';
import { buildChord } from '../core/constants/chords';
import {
  arrangeShapesForBass,
  getChordShapesWithFallback,
  lowestSoundingPitchClass,
} from '../core/constants/guitarChordShapes';
import { getTuningById } from '../core/constants/guitarTunings';
import { spellIntervalAbove } from '../core/utils/degreeSpelling';
import { withGlyphs } from '../core/utils/accidentalGlyphs';
import { noteToString } from '../core/types/music';
import { readSymbol, symbolFor } from '../components/explore/progression/progressionModel';
import { inversionOfBass } from '../utils/chordSelection';
import { CIRCLE_MAJOR, CIRCLE_MINOR } from '../components/theory/circleOfFifthsConstants';

export const mod = (n: number) => ((n % 12) + 12) % 12;
export const nameOf = (n: Note) => withGlyphs(noteToString(n));
export const atMidi = (m: number) => getSimplestSpelling(mod(m) as PitchClass);
export const midi = (n: PitchedNote) => 12 * (1 + n.octave) + pc(n);
export const pitch = (n: Note, m: number): PitchedNote => ({ ...n, octave: Math.floor(m / 12) - 1 });
export const tone = (m: number) => pitch(atMidi(m), m);
export const tuningFor = (id: string) => getTuningById(id).strings.map(midi);
export const roots = Array.from({ length: 12 }, (_, i) => atMidi(i));
export const base = (n: Note) => 55 + mod(pc(n) - 7);
export const defaultChord = buildChord(roots[0], 'major');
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

// Compact, one occurrence per pitch class first. A full grip from the catalogue
// can double chord tones or omit a fifth. Never claim a different bass is an inversion.
export function guitarVoicings(chord: Chord, tuningId: string, capo: number): Voicing[] {
  const opens = tuningFor(tuningId);
  const bass = pc(chord.bassNote ?? chord.root);
  const pcs = new Set<number>(chord.notes.map(pc));
  const out: { cost: number; grip: Voicing }[] = [];
  function add(stops: Stop[], library = false) {
    const sorted = [...stops].sort((a, b) => a.n - b.n);
    if (
      !sorted.length ||
      sorted[0].n % 12 !== bass ||
      sorted.some((s) => s.fret < capo || s.fret > 22 || !pcs.has(s.n % 12))
    )
      return;
    const frets = sorted.map((s) => s.fret);
    const missing = pcs.size - new Set(sorted.map((s) => s.n % 12)).size;
    const width = Math.max(...frets) - Math.min(...frets);
    const gaps =
      Math.max(...sorted.map((s) => s.row)) - Math.min(...sorted.map((s) => s.row)) + 1 - sorted.length;
    const cost =
      missing * 50 +
      gaps * 7 +
      width * 1.7 +
      Math.max(...frets) +
      Math.abs(sorted[0].n - (base(chord.root) - 12 + mod(bass - pc(chord.root)))) * 0.65 +
      (library ? 1 : 0);
    const notes = sorted.map((s) =>
      pitch(
        chord.notes.find((n) => pc(n) === s.n % 12)!,
        s.n,
      ),
    );
    out.push({ cost, grip: { notes, stops: sorted } });
  }
  if (pcs.size <= 6) {
    for (let first = capo; first <= 19; first++) {
      const options = opens.map((start, row) =>
        Array.from({ length: 4 }, (_, j) => ({ row, fret: first + j, n: start + first + j })).filter((s) =>
          pcs.has(s.n % 12),
        ),
      );
      function search(row: number, a: Stop[]) {
        if (a.length === pcs.size) {
          add(a);
          return;
        }
        if (6 - row < pcs.size - a.length) return;
        search(row + 1, a);
        for (const s of options[row]) {
          if ((!a.length && s.n % 12 !== bass) || a.some((v) => v.n % 12 === s.n % 12 || v.n >= s.n)) continue;
          if (s.fret > capo && a.filter((v) => v.fret > capo).length >= 4) continue;
          search(row + 1, [...a, s]);
        }
      }
      search(0, []);
    }
  }
  if (tuningId === 'standard') {
    const shapes = arrangeShapesForBass(
      getChordShapesWithFallback(chord),
      chord,
      bass,
      nameOf(chord.bassNote ?? chord.root),
    ).shapes;
    for (const e of shapes) {
      if (lowestSoundingPitchClass(e) !== bass) continue;
      add(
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
        true,
      );
    }
  }
  const unique = new Map<string, Voicing>();
  for (const { grip } of out.sort((a, b) => a.cost - b.cost)) {
    const key = grip.notes.map(midi).join();
    if (!unique.has(key)) unique.set(key, grip);
    if (unique.size === 8) break;
  }
  if (unique.size) return [...unique.values()];
  const notes = keyboardVoicings(chord)[0].notes;
  return [{ ...locate(notes, opens, capo), broken: true }];
}
