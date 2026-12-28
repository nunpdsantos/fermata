/** The string a hand would use, and the strings that answer. */
import { describe, expect, it } from 'vitest';
import { answering, hzOf, STANDARD, stringFor, type Sounding } from '../strings';

/** Notes in order, each on the string it was given. */
function hand(notes: [midi: number, at: number, lasts?: number][]) {
  const sounding: Sounding[] = [];
  for (const [midi, at, lasts = 1] of notes)
    sounding.push({ midi, at, end: at + lasts, string: stringFor(midi, at, STANDARD, sounding) });
  return sounding.map((s) => s.string);
}

describe('the string for a note', () => {
  it('is the one nearest to the nut', () => {
    expect(hand([[40, 0], [45, 2], [50, 4], [55, 6], [59, 8], [64, 10], [67, 12], [57, 14]])).toEqual([0, 1, 2, 3, 4, 5, 5, 3]);
  }); // prettier-ignore
  it('gives an open chord its own shape, strummed or at once', () => {
    const E = [40, 47, 52, 56, 59, 64];
    for (const gap of [0, 0.018, 0.022])
      expect(hand(E.map((n, i) => [n, i * gap]))).toEqual([0, 1, 2, 3, 4, 5]);
    const C = [48, 52, 55, 60, 64];
    expect(hand(C.map((n) => [n, 0]))).toEqual([1, 2, 3, 4, 5]);
  });
  it('keeps a bass that is to go on, when the tune has another string near', () => {
    // A2 held for four beats under B2: the open A string stays, the low E's seventh fret plays.
    expect(hand([[45, 0, 4], [47, 1]])).toEqual([1, 0]);
    // But not at any price: no string is as near as the one that rings.
    expect(hand([[64, 0, 4], [76, 1]])).toEqual([5, 5]);
  }); // prettier-ignore
  it('is none when every string is taken: the note is heard all the same', () => {
    expect(hand([[40, 0], [41, 0]])).toEqual([0, undefined]);
  }); // prettier-ignore
  it('goes up the neck by itself only on the thinnest', () => {
    expect(hand([[83, 0]])).toEqual([5]);
    expect(hand([[59, 0], [62, 0], [62, 0]])).toEqual([4, 3, undefined]);
  }); // prettier-ignore
  it('follows the tuning', () => {
    expect(stringFor(38, 0, [38, 45, 50, 55, 59, 64], [])).toBe(0);
    expect(stringFor(38, 0, STANDARD, [])).toBeUndefined();
  });
});

describe('the strings that answer', () => {
  const open = STANDARD.map((midi, string) => ({ midi, string }));
  it('are those with a harmonic of the note, heard at that harmonic', () => {
    // E4 on the second string: the open first is the same note; the open A has it as its third harmonic.
    const found = answering(64, open.filter((s) => s.string !== 4)); // prettier-ignore
    expect(found.map((f) => f.string)).toEqual([5, 1]);
    for (const f of found) expect(f.hz).toBeCloseTo(hzOf(64), 6);
  });
  it('are the higher ones too, at the harmonic of the note they sound', () => {
    const [b, e] = [59, 64].map((midi) => answering(midi - 19, [{ midi }])[0]);
    for (const [f, midi] of [[b, 59], [e, 64]] as const) expect(1200 * Math.log2(f.hz / hzOf(midi))).toBeCloseTo(2, 0);
  }); // prettier-ignore
  it('are few, and none for a note that has nothing in common with them', () => {
    expect(answering(40, open.slice(1))).toHaveLength(2);
    expect(answering(61, open)).toEqual([]);
  });
});
