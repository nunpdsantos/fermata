import { describe, it, expect } from 'vitest';
import { getPitchClass as pc } from '../../core/constants/notes';
import { buildChord, CHORD_FORMULAS } from '../../core/constants/chords';
import { SCALE_FORMULAS } from '../../core/constants/scales';
import type { ChordQuality, ScaleType } from '../../core/types/music';
import { readSymbol, moveBy } from '../../components/explore/progression/progressionModel';
import {
  guitarVoicings,
  keyboardVoicings,
  interpret,
  midi,
  tuningFor,
  roots,
  stepNotes,
  locate,
  fromSymbol,
} from '../music';
import { GUITAR_TUNINGS } from '../../core/constants/guitarTunings';

describe('Studio connects the same musical data to sound, staff and board', () => {
  it('keeps the key spelling while moving a song', () => {
    let root = roots[0],
      symbols = ['C', 'G', 'Am', 'F'];
    for (let i = 0; i < 4; i++) ({ root, symbols } = moveBy(root, 'major', symbols, 1));
    expect(symbols).toEqual(['E', 'B', 'C#m', 'A']);
  });
  it('distinguishes true slash bass and chord inversions', () => {
    expect(fromSymbol('C/F').inversion).toEqual(0);
    expect(fromSymbol('Cmaj7/E').inversion).toEqual(1);
    for (const symbol of [
      'C/F',
      'Cmaj7/E',
      'Bbmaj9',
      'Cadd9',
      'G7b9',
      'F#m11',
      'G7b9#11',
      'Cmaj7/B',
      'Dm7b5',
    ]) {
      const c = readSymbol(symbol)!;
      expect(c).toBeTruthy();
      expect(keyboardVoicings(c).every((v) => pc(v.notes[0]) === pc(c.bassNote ?? c.root))).toBe(true);
    }
  });
  it('preserves the bass and ordered pitches for every quality, key and inversion', () => {
    const bad: string[] = [];
    for (const root of roots)
      for (const quality of Object.keys(CHORD_FORMULAS) as ChordQuality[]) {
        const c = buildChord(root, quality);
        for (const i of c.notes.keys()) {
          const { actual } = interpret(c, i);
          const want = pc(c.notes[i]);
          const guitar = guitarVoicings(actual, 'standard', 0);
          for (const { notes, stops, broken } of [...keyboardVoicings(actual), ...guitar]) {
            if (pc(notes[0]) !== want || notes.some((n, j) => j > 0 && midi(n) < midi(notes[j - 1])))
              bad.push(quality + ' bass ' + i);
            if (stops.length && !broken && new Set(stops.map((s) => s.row)).size !== stops.length)
              bad.push('strings');
            if (stops.some((s, j) => s.n !== midi(notes[j]) || s.fret + tuningFor('standard')[s.row] !== s.n))
              bad.push('frets');
          }
        }
      }
    expect(bad.slice(0, 10)).toEqual([]);
  }, 30000);
  it('locates all scales with the capo and alternative tunings', () => {
    for (const t of GUITAR_TUNINGS)
      for (const scale of Object.keys(SCALE_FORMULAS) as ScaleType[]) {
        const opens = tuningFor(t.id);
        for (const capo of [0, 5, 9]) {
          const g = locate(stepNotes(roots[0], scale, null, 60), opens, capo);
          expect(g.stops.length).toBe(g.notes.length);
          expect(g.stops.every((s, i) => s.fret >= capo && s.fret <= 22 && s.n === midi(g.notes[i]))).toBe(
            true,
          );
        }
      }
  });
});
