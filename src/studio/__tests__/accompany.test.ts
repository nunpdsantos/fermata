import { describe, expect, it } from 'vitest';
import { BIRTHDAY_CHORDS, SLEIGH, WALKING, type OwnSong } from '../lesson/accompany';
import { DUETS } from '../front/duets';
import { pressesOf, wholeOf } from '../lesson/duet';
import { KEYS, OF, under, type Place } from '../lesson/chords';
import { starts } from '../lesson/pulse';
import { lengthOf } from '../lesson/staff';
import { mod } from '../pitch';

const SONGS: Record<string, OwnSong> = { WALKING, BIRTHDAY_CHORDS, SLEIGH };
const WAYS = ['piano', 'guitar'] as const;
/** Open strings, from the lowest, as half steps from the guitar's lesson C (48). */
const OPENS = [-8, -3, 2, 7, 11, 16];
const nearest = (n: number) => {
  const row = OPENS.filter((o) => o <= n).length - 1;
  return { row, fret: n - OPENS[row] };
};
describe.each(Object.entries(SONGS))('%s', (id, song) => {
  describe.each(WAYS)('on the %s', (way) => {
    const { home } = KEYS[way];
    /** On the blues the sixth of each chord leads on to the next. */
    const inside = (place: Place) => [
      ...OF[place].map((n) => n % 12),
      ...(id === 'WALKING' ? [mod(OF[place][0] + 9)] : []),
    ];
    it('is as long as the song, and every note belongs to the chord of its bar', () => {
      const { tune } = song.whole[way];
      expect(lengthOf(tune)).toBe(song.line.beats.reduce((a, b) => a + b, 0));
      const changes = starts(song.line.beats);
      starts(tune.beats).forEach((at, i) => {
        const place = song.line.chords[changes.filter((b) => b <= at).length - 1];
        expect(inside(place), `note ${i + 1}, chord ${place}`).toContain(mod(tune.notes[i] - home));
      });
      expect(mod(tune.notes.at(-1)! - home)).toBe(0);
    });
    it('has every chord of the song in it once before, and a finger for each note', () => {
      const { tune } = song.once[way];
      const bar = tune.bar!;
      expect(new Set(song.chords)).toEqual(new Set(song.line.chords));
      starts(tune.beats).forEach((at, i) =>
        expect(inside(song.chords[Math.floor(at / bar)])).toContain(mod(tune.notes[i] - home)),
      );
      for (const own of [song.once[way], song.whole[way]]) {
        expect(own.under).toHaveLength(own.tune.notes.length);
        expect(own.on?.length ?? own.under.length).toBe(own.tune.notes.length);
      }
    });
    it('lies under one hand', () => {
      const { tune, under: fingers, on } = song.whole[way];
      if (way === 'piano') {
        // The left hand: within a bar, a higher finger number is a lower key.
        tune.notes.forEach((n, i) => {
          if (!i) return;
          const [before, now] = [+fingers[i - 1], +fingers[i]];
          const sameBar =
            Math.floor(starts(tune.beats)[i] / tune.bar!) ===
            Math.floor(starts(tune.beats)[i - 1] / tune.bar!);
          if (sameBar)
            expect(Math.sign(n - tune.notes[i - 1]), `note ${i + 1}`).toBe(Math.sign(before - now));
        });
        return;
      }
      tune.notes.forEach((n, i) => {
        const { row, fret } = nearest(n);
        expect(fret, `note ${i + 1}`).toBeLessThanOrEqual(4);
        // An open string has no finger, and a fretted one has: the third fret the third, and so on, within one place.
        expect(on![i] === '0', `note ${i + 1}`).toBe(fret === 0);
        // The thumb has the three low strings, the fingers the others.
        expect(fingers[i] === 'p', `note ${i + 1}`).toBe(row < 3);
      });
    });
  });
  it('has the tune over it, from its beginning to its end', () => {
    const { line } = song;
    expect(line.tune).toBeDefined();
    expect(line.chords.flatMap((_, i) => under(line, i).notes).length).toBeGreaterThan(20);
  });
});

describe('the same songs for two hands', () => {
  const pressed = (id: string, hand: 'left' | 'right') =>
    pressesOf(wholeOf(DUETS.find((d) => d.id === id)!.lines), [hand]);
  it.each([
    ['hands-birthday', BIRTHDAY_CHORDS],
    ['hands-jingle', SLEIGH],
  ])('%s has the left hand of its lesson', (id, song) => {
    // Written an octave lower in the lesson, whose C is the bass clef's.
    expect(pressed(id, 'left').map((p) => p.n + 12)).toEqual(song.whole.piano.tune.notes);
  });
  it.each(['hands-birthday', 'hands-jingle'])('%s never has one hand over the other', (id) => {
    const highest = Math.max(...pressed(id, 'left').map((p) => p.n));
    const lowest = Math.min(...pressed(id, 'right').map((p) => p.n));
    expect(highest).toBeLessThan(lowest);
  });
  it.each(['thumb-birthday', 'thumb-jingle'])('%s stands on notes of its chords', (id) => {
    const { line } = id === 'thumb-birthday' ? BIRTHDAY_CHORDS : SLEIGH;
    const bar = id === 'thumb-birthday' ? 1 : 2;
    const up = id === 'thumb-birthday' ? 1 : 0;
    const changes = starts(line.beats);
    for (const { at, n } of pressed(id, 'left')) {
      const place = line.chords[changes.filter((b) => b <= (at - up) / bar).length - 1];
      expect(OF[place].map(mod), `${at}`).toContain(mod(n));
    }
  });
});
