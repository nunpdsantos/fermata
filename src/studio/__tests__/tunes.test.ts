import { describe, expect, it } from 'vitest';
import { EARNED, LEVELS, type SongId } from '../front/course';
import { ODE } from '../front/ode';
import { BOOK } from '../front/songbook';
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
    // Those for two hands are in a list of their own; duets.test.ts looks after them.
    const alone = Object.entries(EARNED).filter(([id]) => !/^(hands|thumb)-/.test(id));
    expect(SONGS.map((s) => s.id)).toEqual(alone.map(([id]) => id));
    const order = LEVELS.flatMap((l) => l.lessons.map((x) => x.open));
    const at = alone.map(([, id]) => order.indexOf(id));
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
    // Three of them have lines that begin now earlier in the bar, now later; songbook.test.ts looks after its own.
    if (!BOOK[s.id] && !['merry', 'green', 'elise'].includes(s.id))
      for (const line of s.lines) expect(lengthOf(line) % (s.loose ? 3 : bar)).toBe(0);
    // Whole bars in all, or those after what comes before the first.
    if (!s.loose) expect([0, s.up ?? 0]).toContain(lengthOf(whole(s)) % bar);
    const notes = whole(s).notes.filter((n) => n !== null);
    const { under = 0, over = 12 } = s.span ?? {};
    expect(Math.min(...notes)).toBeGreaterThanOrEqual(-under);
    expect(Math.max(...notes)).toBeLessThanOrEqual(over);
    // No more of the instrument than it needs.
    expect(!s.span || Math.max(...notes) === over || Math.min(...notes) === -under).toBe(true);
    // The key signature says every black key there is.
    // In minor, all but the notes raised on the way home, and the same ones as they were: in E minor C and D
    // sharp, in A minor F and G sharp; and the D sharp "Für Elise" and the "Turkish March" have. In the scale of
    // "Hava Nagila" the third is raised too: G sharp, from E. "Old Joe Clark" is in D without its C sharp, but for one
    // note on the way; the "Mountain King" goes from A minor to E major and back; the "Moonlight Sonata" has the F natural of its Neapolitan
    // chord. A natural after one of them, in the same bar, is written too.
    const raised: Partial<Record<SongId, number[]>> = {
      green: [1, 3],
      bourree: [5, 6, 7, 8],
      elise: [2, 3, 8],
      hava: [8],
      turca: [3, 8],
      romance: [3],
      peces: [3],
      korob: [3],
      rider: [8],
      ocells: [2, 3, 8],
      mountain: [2, 3, 6, 8, 10],
      moonlight: [3, 5],
      joe: [1],
      vito: [8],
    };
    if (!s.band)
      expect(write(whole(s)).filter((x) => x.sign && !raised[s.id]?.includes((x.n! + 12) % 12))).toEqual([]);
  });
});
