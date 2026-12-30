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
  atMidi,
  nameOf,
  stepNotes,
  comingDown,
  locate,
  fromSymbol,
  otherName,
  signsOf,
  span,
  tone,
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

describe('a scale coming down', () => {
  const opens = tuningFor('standard');
  it('melodic minor comes down with the notes of the natural minor, spelled so', () => {
    const a = atMidi(9);
    const up = { notes: stepNotes(a, 'melodic_minor', null, 57), stops: [] };
    expect(comingDown(up, a, 'melodic_minor', opens, 0).notes.map((n) => [nameOf(n), midi(n)])).toEqual([
      ['A', 57], ['B', 59], ['C', 60], ['D', 62], ['E', 64], ['F', 65], ['G', 67], ['A', 69],
    ]);
  });
  it('any other scale comes down as it went up', () => {
    for (const scale of (Object.keys(SCALE_FORMULAS) as ScaleType[]).filter((s) => s !== 'melodic_minor')) {
      const up = locate(stepNotes(roots[2], scale, null, 50), opens, 0);
      expect(comingDown(up, roots[2], scale, opens, 0)).toBe(up);
    }
  });
  it('on the neck: a real place for each note, in every key, tuning and capo, the shared notes where they were', () => {
    for (const t of GUITAR_TUNINGS)
      for (const root of roots)
        for (const capo of [0, 3, 7]) {
          const strings = tuningFor(t.id);
          const up = locate(stepNotes(root, 'melodic_minor', null, 48), strings, capo);
          const down = comingDown(up, root, 'melodic_minor', strings, capo);
          expect(down.stops.every((s, i) => s.n === midi(down.notes[i]) && s.row >= 0 && s.fret >= capo && s.fret <= 22 && strings[s.row] + s.fret === s.n)).toBe(true);
          expect(down.stops.map((s, i) => s.n === up.stops[i].n && s.row === up.stops[i].row)).toEqual(up.stops.map((_, i) => i !== 5 && i !== 6));
        }
  });
});

describe('what a screen says about notes', () => {
  it('counts the signs of a key by its name: sharps above nought, flats below', () => {
    const keys = {
      C: 0,
      G: 1,
      D: 2,
      'F#': 6,
      F: -1,
      Bb: -2,
      Cb: -7,
      Am: 0,
      Em: 1,
      'F#m': 3,
      Dm: -1,
      Cm: -3,
      'G#m': 5,
    };
    for (const [key, signs] of Object.entries(keys)) expect(signsOf(key), key).toBe(signs);
    expect(signsOf(undefined)).toBe(0);
  });
  it("knows a black key's other name, the same key, and a white key has none", () => {
    for (let n = 21; n <= 108; n++) {
      const note = tone(n);
      const other = otherName(note);
      if (!note.accidental) expect(other).toBeNull();
      else {
        expect(midi(other!)).toBe(n);
        expect(other!.natural).not.toBe(note.natural);
      }
    }
  });
  it('knows where each instrument ends, with its tuning and its capo', () => {
    expect(span(true, [], 0)).toEqual([21, 108]);
    expect(span(false, tuningFor('standard'), 0)).toEqual([40, 86]);
    expect(span(false, tuningFor('drop-d'), 2)).toEqual([40, 86]);
  });
});
