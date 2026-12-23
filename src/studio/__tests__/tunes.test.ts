import { describe, expect, it } from 'vitest';
import { EARNED, LEVELS, type SongId } from '../front/course';
import { ODE } from '../front/ode';
import { SONGS, whole } from '../front/tunes';
import { SONG } from '../lesson/chords';
import { SUNG } from '../lesson/earTune';
import { ALL } from '../lesson/intervals';
import { BUNS, DANCE } from '../lesson/keeping';
import { WHOLE, lengthOf } from '../lesson/staff';
import { write } from '../lesson/spelling';

const song = (id: SongId) => SONGS.find((s) => s.id === id)!;
/** The letters of a tune, with the octave left out, as a score would be read aloud. */
const letters = (id: SongId) =>
  whole(song(id)).notes.map((n) => 'C C# D D# E F F# G G# A Bb B'.split(' ')[((n! % 12) + 12) % 12]);

describe('the songs of the course', () => {
  it('are each in the list once, and come in the order of the lessons that earn them', () => {
    expect(SONGS.map((s) => s.id)).toEqual(Object.keys(EARNED));
    const order = LEVELS.flatMap((l) => l.lessons!.map((x) => x.open));
    const at = Object.values(EARNED).map((id) => order.indexOf(id));
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(at[0]).toBeGreaterThan(-1);
  });
  it('are whole: what the lessons play, line after line', () => {
    expect(whole(song('hans'))).toMatchObject(WHOLE);
    expect(whole(song('buns'))).toMatchObject(BUNS);
    expect(whole(song('cuckoo'))).toMatchObject(DANCE);
    expect(whole(song('saints'))).toMatchObject(SONG);
    expect(whole(song('birthday'))).toMatchObject(ALL);
    const jacques = whole(song('jacques'));
    expect(jacques.notes).toEqual(SUNG.notes.map((n) => n + 5));
    expect(jacques.beats).toEqual(SUNG.beats);
  });
  // Wikipedia's scores, read on 23 December 2026: "Twinkle" (English), "Ode to Joy" (English, in G), "Au clair de la lune" (French, in C).
  it('"Twinkle" has its middle, twice, and its first line again', () => {
    expect(letters('star').join(' ')).toBe(
      'C C G G A A G F F E E D D C G G F F E E D G G F F E E D C C G G A A G F F E E D D C',
    );
    expect(lengthOf(whole(song('star')))).toBe(48);
  });
  it('"Ode to Joy" has two lines, and the second ends at home', () => {
    const { notes, beats } = whole(song('joy'));
    expect(notes.slice(0, 15)).toEqual([...ODE]);
    expect(letters('joy').slice(15).join(' ')).toBe('E E F G G F E D C C D E D C C');
    expect(beats.slice(15)).toEqual(beats.slice(0, 15));
  });
  it('"Au clair de la lune" stands in G, its third line apart', () => {
    const line = 'G G G A B A G B A A G';
    expect(letters('moon').join(' ')).toBe([line, line, 'A A A A E E A G F# E D', line].join(' '));
    expect(lengthOf(whole(song('moon')))).toBe(64);
  });
  it.each(SONGS.map((s) => [s.id, s] as const))('%s: its lines are whole bars, within its reach', (_, s) => {
    const bar = s.bar ?? 4;
    // The song begins before its first bar, and so does each of its lines.
    for (const line of s.lines) expect(lengthOf(line) % (s.loose ? 3 : bar)).toBe(0);
    const notes = whole(s).notes.filter((n) => n !== null);
    expect(Math.min(...notes)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...notes)).toBeLessThanOrEqual(s.over ?? 12);
    expect(s.over === undefined || Math.max(...notes) === s.over).toBe(true);
    // The key signature says every black key there is.
    if (!s.band) expect(write(whole(s)).filter((n) => n.sign)).toEqual([]);
  });
});
