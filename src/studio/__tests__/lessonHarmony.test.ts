import { describe, expect, it } from 'vitest';
import { getPitchClass as pc } from '../../core/constants/notes';
import { chordSymbol, fromSymbol, guitarVoicings, midi, nameOf } from '../music';
import { KEYS } from '../lesson/chords';
import {
  ALL_CHORDS,
  brought,
  chipAt,
  CHOICES,
  EAR,
  FAMILY,
  FITS,
  gathered,
  HAND,
  handful,
  KEY_NOTES,
  keyNoteFor,
  LINE,
  NEW_SONG,
  notesOf,
  outside,
  SONG,
  strummed,
} from '../lesson/harmony';

/** What the lesson "Your chords live in a key" says, against the engine. */
const names = (symbol: string) => notesOf(symbol).map(nameOf).join(' ');
const shape = (symbol: string) => {
  const stops = guitarVoicings(fromSymbol(symbol).actual, 'standard', 0)[0].stops;
  return Array.from({ length: 6 }, (_, row) => stops.find((s) => s.row === row)?.fret ?? 'x').join('');
};

describe('the song', () => {
  it('is G D Am, G D C, the last chord of each half held twice as long', () => {
    expect(SONG.join(' ')).toBe('G D Am Am G D C C');
    expect(LINE.join(' ')).toBe('G D Am G D C');
    expect(FAMILY.join(' ')).toBe('G D Am C');
    expect(SONG.map((_, i) => chipAt(i))).toEqual([0, 1, 2, 2, 3, 4, 5, 5]);
    expect(chipAt(SONG.length)).toBe(0);
  });
  it.each([
    ['G', '320003'],
    ['D', 'xx0232'],
    ['Am', 'x02210'],
    ['C', 'x32010'],
    ['Em', '022000'],
  ])('%s is the shape every beginner learns', (symbol, frets) => {
    expect(shape(symbol)).toBe(frets);
  });
});

describe('four chords, seven notes', () => {
  it('fills G major, and the fourth chord brings nothing new', () => {
    expect(KEY_NOTES.map(nameOf).join(' ')).toBe('G A B C D E F♯');
    expect(FAMILY.map((_, i) => brought(i).map(nameOf).join(' '))).toEqual(['G B D', 'F♯ A', 'C E', '']);
    expect([0, 1, 2, 3, 4].map((n) => gathered(n).filter(Boolean).length)).toEqual([0, 3, 5, 7, 7]);
    for (const c of FAMILY) expect(outside(c)).toEqual([]);
  });
});

describe('the strangers', () => {
  it.each(EAR[0])('round one: $chords shares no note with the rest', ({ chords, at }) => {
    const rest = chords.filter((_, i) => i !== at);
    expect(rest).toEqual(FAMILY.filter((_, i) => i !== at));
    const heard = new Set(rest.flatMap((c) => notesOf(c).map(pc)));
    expect(notesOf(chords[at]).some((n) => heard.has(pc(n)))).toBe(false);
  });
  it.each(EAR[1])('round two: $chords has one note moved', ({ chords, at }) => {
    expect(chords.filter((_, i) => i !== at)).toEqual(FAMILY.filter((_, i) => i !== at));
    const [out, ...more] = outside(chords[at]);
    expect(more).toEqual([]);
    const usual = notesOf(FAMILY[at]);
    // The sentence: "One note moved, C to C♯".
    expect(usual.map(nameOf)).toContain(nameOf(keyNoteFor(out)));
    expect(usual.filter((n) => !notesOf(chords[at]).some((m) => pc(m) === pc(n)))).toHaveLength(1);
  });
});

describe('the last question', () => {
  it('has one right answer, and each wrong one a note the key has otherwise', () => {
    expect(CHOICES.filter((c) => !outside(c).length)).toEqual([FITS]);
    expect(names('Em')).toBe('E G B');
    expect(outside('E').map(nameOf)).toEqual(['G♯']);
    expect(nameOf(keyNoteFor(outside('E')[0]))).toBe('G');
    expect(outside('F').map(nameOf)).toEqual(['F']);
    expect(nameOf(keyNoteFor(outside('F')[0]))).toBe('F♯');
    expect(NEW_SONG.join(' ')).toBe('G D Em C');
  });
});

describe('what sounds', () => {
  it('has a shape for every chord the course asks the guitar for', () => {
    for (const c of Object.values(KEYS.guitar.at)) expect(ALL_CHORDS, c).toContain(c);
  });
  it('stays in one octave on the piano, every note of the chord once', () => {
    for (const c of ALL_CHORDS) {
      const keys = handful(c).map(midi);
      expect(Math.min(...keys), c).toBeGreaterThanOrEqual(HAND[0]);
      expect(Math.max(...keys), c).toBeLessThan(HAND[1]);
      expect(new Set(keys.map((k) => k % 12)), c).toEqual(new Set(notesOf(c).map(pc)));
    }
  });
  it('writes D♭ with a flat', () => expect(chordSymbol(fromSymbol('Db').actual)).toBe('D♭'));
  const chords = [handful('G'), handful('Am')];
  it.each([true, false])('counts four, then changes chord every two beats (guitar: %s)', (guitar) => {
    const cycle = strummed({ chords, bpm: 60, guitar, plain: true, countIn: true });
    expect(cycle.chordStarts).toEqual([4, 6]);
    expect(cycle.length).toBe(8);
    expect(cycle.chordAt.filter((x) => x !== undefined)).toEqual([-4, -3, -2, -1, 0, 1]);
    const starts = cycle.notes.map((n) => n.at);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });
  it('comes to rest on the last chord', () => {
    const cycle = strummed({ chords, bpm: 60, guitar: true, end: handful('G') });
    expect(cycle.chordAt.filter((x) => x !== undefined)).toEqual([0, 1, 2]);
    expect(cycle.length).toBe(7);
    // The last note handed over is the last to sound: the end is told from it.
    expect(cycle.notes.at(-1)!.at).toBe(Math.max(...cycle.notes.map((n) => n.at)));
  });
});
