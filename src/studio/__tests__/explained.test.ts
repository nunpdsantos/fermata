import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { readChords } from '../../components/explore/progression/progressionModel';
import { SCALE_FORMULAS } from '../../core/constants/scales';
import type { Note, ScaleType } from '../../core/types/music';
import i18n from '../../i18n';
import { useAppStore } from '../../state/store';
import { explained, explainedPlay, numerals, type Shown } from '../explained';
import { BAND, FIVE, OWN } from '../front/band';
import { fromSymbol, midi, stepNotes, tone } from '../music';
import { subjects } from '../session';
import { useWords } from '../words';

/** What "Explain this" says is so, in the three languages: held against what everybody knows, not against its own sums. */
const LANGS = ['en', 'pt', 'es'] as const;
const words = () => renderHook(() => useWords()).result.current;
const C: Note = { natural: 'C', accidental: '' };
const shown = (more: Partial<Shown>): Shown => ({
  topic: 'chords',
  piano: true,
  asking: false,
  name: 'C major',
  notes: [tone(60)],
  key: C,
  scale: 'major',
  interval: 7,
  chord: fromSymbol('C').actual,
  bass: 'C is in the bass. Root position.',
  chords: readChords(['C', 'G', 'Am', 'F']),
  chordsKey: { root: C, mode: 'major' },
  fit: 'All four chords fit C major.',
  ...more,
});
const say = (more: Partial<Shown>) => explained(words(), shown(more)).now.join('\n').replaceAll('\u00a0', ' ');
const note = (name: string): Note => ({ natural: name[0] as Note['natural'], accidental: (name[1] ?? '') as Note['accidental'] });
const scale = (root: string, type: ScaleType) =>
  say({ topic: 'scales', key: note(root), scale: type, notes: stepNotes(note(root), type, null) });
const key = (root: string, type: ScaleType = 'major') => say({ topic: 'keys', key: note(root), scale: type });

afterEach(async () => {
  await i18n.changeLanguage('en');
  useAppStore.setState({ showSolfege: false });
});

describe('Explain this', () => {
  it('counts the steps of a scale, and says what sets it apart from the major one', () => {
    expect(scale('C', 'major')).toContain('C · D · E · F · G · A · B · C.');
    expect(scale('C', 'major')).toContain('whole · whole · half · whole · whole · whole · half.');
    expect(scale('C', 'major')).not.toContain('Beside the major scale');
    expect(scale('A', 'natural_minor')).toContain('whole · half · whole · whole · half · whole · whole.');
    expect(scale('A', 'natural_minor')).toContain('1 2 ♭3 4 5 ♭6 ♭7');
    expect(scale('A', 'harmonic_minor')).toContain('half · one and a half · half.');
    expect(scale('G', 'pentatonic_major')).toContain('G · A · B · D · E · G.');
    // The one that comes down another way than it goes up.
    expect(scale('C', 'melodic_minor')).toContain('On the way down two notes are a half step lower: B♭ and A♭, as in the natural minor.');
    expect(scale('A', 'melodic_minor')).toContain('G and F, as in');
    expect(scale('C', 'harmonic_minor')).not.toContain('On the way down');
  });
  it('every scale there is adds up to an octave, in every language', async () => {
    const size: Record<string, number> = {
      half: 1, whole: 2, 'one and a half': 3, 'two whole': 4,
      'meio-tom': 1, tom: 2, 'tom e meio': 3, 'dois tons': 4,
      semitono: 1, tono: 2, 'tono y medio': 3, 'dos tonos': 4,
    };
    for (const lang of LANGS) {
      await i18n.changeLanguage(lang);
      for (const type of Object.keys(SCALE_FORMULAS) as ScaleType[]) {
        const [, steps] = scale('C', type).split('\n');
        const row = steps.slice(steps.indexOf(': ') + 2, -1).split(' · ');
        expect(row.reduce((sum, s) => sum + size[s], 0), `${lang} ${type}: ${steps}`).toBe(12);
      }
    }
  });
  it('knows the signs of a key and the one that shares its notes', () => {
    for (const [root, type, signs, other] of [
      ['C', 'major', 'It has no sharps and no flats.', 'A minor'],
      ['G', 'major', 'It has 1 sharp: F♯.', 'E minor'],
      ['D', 'major', 'It has 2 sharps: F♯ · C♯.', 'B minor'],
      ['E', 'major', 'It has 4 sharps: F♯ · C♯ · G♯ · D♯.', 'C♯ minor'],
      ['F', 'major', 'It has 1 flat: B♭.', 'D minor'],
      ['Ab', 'major', 'It has 4 flats: B♭ · E♭ · A♭ · D♭.', 'F minor'],
      ['A', 'natural_minor', 'It has no sharps and no flats.', 'C major'],
      ['C', 'natural_minor', 'It has 3 flats: B♭ · E♭ · A♭.', 'E♭ major'],
      ['F#', 'natural_minor', 'It has 3 sharps: F♯ · C♯ · G♯.', 'A major'],
    ] as const) {
      expect(key(root, type), root + type).toContain(signs);
      expect(key(root, type), root + type).toContain(`${other} has the same notes`);
    }
  });
  it('builds a chord up from its root, and says which note makes it major or minor', () => {
    const chord = (symbol: string) => say({ chord: fromSymbol(symbol).actual, name: symbol });
    expect(chord('C')).toContain('Up from C: 4 half steps to E, 7 to G.');
    expect(chord('C')).toContain('E is what makes it major.');
    expect(chord('Am')).toContain('Up from A: 3 half steps to C, 7 to E.');
    expect(chord('Am')).toContain('C is what makes it minor.');
    expect(chord('G7')).toContain('G7 has 4 notes: G · B · D · F.');
    expect(chord('G7')).toContain('4 half steps to B, 7 to D, 10 to F.');
    expect(chord('G7')).not.toMatch(/makes it (major|minor)/);
    expect(chord('Bdim')).toContain('3 half steps to D, 6 to F.');
  });
  it('gives chords their numbers only when they are the key’s own', () => {
    const inKey = (symbols: string[], root: string, mode: 'major' | 'minor') => numerals(readChords(symbols), { root: note(root), mode });
    expect(inKey(['C', 'G', 'Am', 'F'], 'C', 'major')).toEqual(['I', 'V', 'vi', 'IV']);
    expect(inKey(['G', 'Em', 'C', 'D'], 'G', 'major')).toEqual(['I', 'vi', 'IV', 'V']);
    expect(inKey(['Am', 'F', 'C', 'G'], 'A', 'minor')).toEqual(['i', 'VI', 'III', 'VII']);
    expect(inKey(['C', 'E'], 'C', 'major')).toBeNull();
    expect(inKey(['C', 'G7'], 'C', 'major')).toBeNull();
  });
  it('says the pitch and both names of a black key', () => {
    expect(say({ topic: 'notes', notes: [tone(69)] })).toContain('A4 makes the air shake about 440 times a second.');
    expect(say({ topic: 'notes', notes: [tone(61)] })).toMatch(/It has two names, (C♯ and D♭|D♭ and C♯):/);
    expect(say({ topic: 'notes', notes: [tone(60)] })).not.toContain('two names');
    expect(say({ topic: 'intervals', notes: [tone(60), tone(67)], interval: 7 })).toContain('From C up to G: 7 half steps.');
  });
  it('tells what it says of the band and of one’s own song', () => {
    // The five notes are in G major, and the two left out are C and F♯.
    const major = new Set(stepNotes(note('G'), 'major', null, 67).map((n) => midi(n) % 12));
    for (const n of FIVE) expect(major.has(n)).toBe(true);
    expect([...major].filter((n) => !FIVE.includes(n)).sort((a, b) => a - b)).toEqual([0, 6]);
    for (const c of [...BAND, ...OWN]) for (const n of fromSymbol(c).actual.notes) expect(major.has(midi({ ...n, octave: 4 }) % 12)).toBe(true);
    expect(explainedPlay(words(), 'along').now.join(' ').replaceAll('\u00a0', ' ')).toContain('G Em C D');
  });
  it('answers nothing while a question is open, and leaves nothing out in any language, on either instrument', async () => {
    for (const lang of LANGS) {
      await i18n.changeLanguage(lang);
      for (const solfege of [false, true])
        for (const piano of [true, false]) {
          useAppStore.setState({ showSolfege: solfege });
          for (const topic of subjects) {
            const notes = topic === 'intervals' ? [tone(60), tone(67)] : stepNotes(C, 'major', null, 60);
            const about = explained(words(), shown({ topic, piano, notes }));
            const all = [...about.now, ...about.ever];
            expect(about.now.length, `${lang} ${topic}`).toBeGreaterThan(0);
            for (const line of all) {
              expect(line, `${lang} ${topic}`).toMatch(/[.:]$/);
              expect(line).not.toMatch(/undefined|NaN|null|\s\s/);
              if (!piano && topic !== 'keys') expect(line, 'a guitar has no keys to press').not.toMatch(/\bkey to\b|black or white|branca|blanca|tecla|piano/);
            }
            expect(explained(words(), shown({ topic, piano, notes, asking: true })).now).toEqual([]);
          }
        }
    }
  });
});
