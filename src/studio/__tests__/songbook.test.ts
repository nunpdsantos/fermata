import { describe, expect, it } from 'vitest';
import { EARNED, type SongId } from '../front/course';
import { abc, BOOK } from '../front/songbook';
import { SONGS, whole } from '../front/tunes';
import { exact } from '../lesson/pulse';
import { THIRD } from '../lesson/staff';
import { ly } from './helpers/printed';

const sum = (beats: readonly number[]) => exact(beats.reduce((a, b) => a + b, 0));
const song = (id: string) => whole(SONGS.find((s) => s.id === id)!);

describe('the songbook', () => {
  it('is read as ABC is: an eighth unless it says otherwise, signs, octaves, rests, triplets and ties', () => {
    expect(abc('C D2 ^F/ _B, z3/2 | (3CDE c- | c8')).toEqual({
      notes: [0, 2, 6, -2, null, 0, 2, 4, 12, 12],
      beats: [0.5, 1, 0.25, 0.5, 0.75, THIRD, THIRD, THIRD, 0.5, 4],
      ties: [9],
      flats: [10],
    });
  });
  it('has nothing in it that is not in the list', () => {
    expect(Object.keys(BOOK).filter((id) => !(id in EARNED))).toEqual([]);
    expect(SONGS).toHaveLength(Object.keys(EARNED).length);
    expect(SONGS).toHaveLength(60);
  });
  it.each(Object.entries(BOOK))(
    '%s: the bars end where the printed ones do',
    (_, { lines, bar = 4, up = 0 }) => {
      let at = 0;
      for (const line of lines) {
        // Whatever is written is a note, a rest, or the end of a bar.
        expect(line.replace(/(\(3)?[\^_]?[A-Ga-gz],*(\d*\/?\d*)-?/g, '').replace(/[ |]/g, '')).toBe('');
        for (const [i, part] of line.split('|').entries()) {
          // A line may stop in the middle of a bar, and the next goes on from there.
          if (i) expect((((at - up) % bar) + bar) % bar, line).toBe(0);
          at = exact(at + sum(abc(part).beats));
          const left = exact((((at - up) % bar) + bar) % bar);
          if (i && i < line.split('|').length - 1) expect(left, part).toBe(0);
        }
      }
    },
  );
  it.each(Object.keys(BOOK))('%s: what is tied is the same note, going on', (id) => {
    const { notes, ties = [] } = song(id);
    for (const i of ties) expect(notes[i]).toBe(notes[i - 1]);
  });
  /** The first bars of some of them, as the scores they were copied from have them, and how far they were moved. */
  const PRINTED: readonly (readonly [SongId, string, number, number])[] = [
    ['ducks', 'c8 d8 e8 f8 g4 g4 a8 a8 a8 a8 g2', 0, 0],
    ['auld', 'c4 f4. f8 f4 a4 g4. f8 g4 a4 f4. f8 a4 c4 d2.', 0, 0],
    ['london', 'c8. d16 c8 bes8 a8 bes8 c4 g8 a8 bes4 a8 bes8 c4', 7, -5],
    ['mananitas', 'e8 e8 a4. a8 gis8 a8 b4. gis8 a8 b8 cis4. a8 b8 cis8 d2', 2, -4],
    ['pont', 'f8 f8 f4 g8 g8 g4 a8 bes8 c8 f,8 e8 f8 g8 c,8', 3, 0],
    ['lullaby', 'g8 g8 bes4. g8 g4 bes4 r4 g8 bes8 es4 d4. c8 c4 bes4', 4, -3],
    ['korob', 'e4. gis8 b4 gis8 e8 a4. c8 e4 d8 c8 b4. c8 d4 e4 c4 a4 a2', 5, -5],
    ['romance', 'b4 b4 b4 b4 a4 g4 g4 fis4 e4 e4 g4 b4 e4 e4 e4', 6, 0],
    ['rider', 'e8 a8 e8 a8 c8 a8 c8 e8 c8 f8 e8 c8 a8 b8 gis8 c8 b8 gis8 e8', 2, 0],
    ['mountain', 'b8 cis8 d8 e8 fis8 d8 fis4 eis8 cis8 eis4 e8 c8 e4', 6, -14],
    ['joe', 'e8 fis8 g8 fis8 e8 d8 cis8 e16 e16 e8 fis8 g8 fis8 e4 e4', 7, -7],
  ];
  it.each(PRINTED)('%s begins as its printed score does', (id, line, near, by) => {
    const { notes, beats } = ly(line, near);
    const tune = song(id);
    expect(tune.notes.slice(0, notes.length)).toEqual(notes.map((n) => (n === null ? null : n + by)));
    expect(tune.beats.slice(0, beats.length)).toEqual(beats);
  });
});
