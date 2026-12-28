/** Which recording a note takes, and what makes it the note asked for. */
import { describe, expect, it } from 'vitest';
import { closest, rateOf, shelfDb, strengthFor, Takes, unpacked, type Row, type Wanted } from '../recordings';
import { guitarSet, NUMBERS, pianoSet } from './fake';

const guitar = unpacked(guitarSet({ strengths: 3 }));
const found = (want: Wanted, set = guitar) => closest(want, set.recordings)!.file;

describe('the recording nearest to what is asked for', () => {
  it('is the one of that string and that fret, not of another string with the same note', () => {
    expect(found({ midi: 64, string: 5, strength: 1 })).toBe('5.00b1');
    expect(found({ midi: 64, string: 4, strength: 1 })).toBe('4.05b1');
    expect(found({ midi: 64, string: 3, strength: 1 })).toBe('3.09b1');
  });
  it('is the same note played harder or softer before the next note, and the next note before one far away', () => {
    const without = (gone: string[]) =>
      closest({ midi: 64, string: 5, strength: 1 }, guitar.recordings, (r) => !gone.includes(r.file))!.file;
    expect(without(['5.00b1'])).toMatch(/^5\.00[ac]1$/);
    expect(without(['5.00a1', '5.00b1', '5.00c1'])).toBe('5.01b1');
  });
  it('reaches below and above what was recorded: other tunings, the last frets, a keyboard with more keys', () => {
    expect(found({ midi: 38, string: 0, strength: 0 })).toBe('0.00a1');
    expect(found({ midi: 90, string: 5, strength: 0 })).toBe('5.12a1');
    const low = closest({ midi: 38, string: 0, strength: 0 }, guitar.recordings)!;
    expect(rateOf(38, low)).toBeCloseTo(2 ** (-2 / 12), 12);
  });
  it('with no string to go by, is on the thinnest that has the note', () => {
    expect(found({ midi: 64, strength: 0 })).toBe('5.00a1');
  });
  it('of a piano recorded every third key is never more than one key away', () => {
    const piano = unpacked(pianoSet());
    for (let midi = 21; midi <= 108; midi++)
      expect(Math.abs(closest({ midi, strength: 0 }, piano.recordings)!.midi - midi)).toBeLessThanOrEqual(1);
  });
});

describe('in tune', () => {
  it('a recording that is sharp is played that much lower', () => {
    const [r] = guitar.recordings;
    expect(rateOf(r.midi, { ...r, cents: 12 })).toBeCloseTo(2 ** (-12 / 1200), 12);
    expect(rateOf(r.midi + 1, { ...r, cents: -5 })).toBeCloseTo(2 ** (105 / 1200), 12);
  });
});

describe('from soft to strong without a step', () => {
  const { strengths } = guitar;
  it('the recording changes half way between two strengths', () => {
    expect(strengthFor(0.1, strengths)).toBe(0);
    expect(strengthFor(0.47, strengths)).toBe(0);
    expect(strengthFor(0.48, strengths)).toBe(1);
    expect(strengthFor(1, strengths)).toBe(2);
  });
  it('and what is heard, recording and filter together, goes up evenly through the change', () => {
    const heard = (loudness: number) => {
      const s = strengthFor(loudness, strengths);
      const r = guitar.recordings.find((x) => x.strength === s)!;
      return r.brightDb + shelfDb(loudness, r, guitar, NUMBERS);
    };
    let before = heard(0.05);
    for (let v = 0.06; v <= 1.0001; v += 0.01) {
      const now = heard(v);
      expect(now).toBeGreaterThanOrEqual(before);
      expect(now - before).toBeLessThan(0.5);
      before = now;
    }
  });
  it('a stand-in of another strength is brought to the same tone, but never bent out of shape', () => {
    const [soft] = guitar.recordings;
    expect(shelfDb(0.65, soft, guitar, NUMBERS)).toBe(7);
    expect(shelfDb(0.3, soft, guitar, NUMBERS)).toBeCloseTo(0, 12);
  });
  it('one strength alone is darker when soft and brighter when strong', () => {
    const one = unpacked(guitarSet());
    expect(shelfDb(0.1, one.recordings[0], one, NUMBERS)).toBeCloseTo(-2, 12);
    expect(shelfDb(0.6, one.recordings[0], one, NUMBERS)).toBeCloseTo(3, 12);
  });
  it('each note goes by its own recordings: the thick strings change less than the thin ones', () => {
    const rows = guitarSet({ strengths: 2 }).rows.map((r): Row => [
      r[0],
      r[1],
      r[2],
      r[3],
      r[4],
      r[5],
      r[6],
      r[3] * (r[2] === 0 ? 2 : 6),
    ]);
    const set = unpacked({ ...guitarSet({ strengths: 2 }), rows });
    const soft = (string: number) => set.recordings.find((r) => r.string === string && r.strength === 0)!;
    expect(shelfDb(0.65, soft(0), set, NUMBERS)).toBeCloseTo(2, 12);
    expect(shelfDb(0.65, soft(5), set, NUMBERS)).toBeCloseTo(6, 12);
  });
});

describe('never the same recording twice running', () => {
  const want = { midi: 64, string: 5, strength: 0 };
  const played = (
    set: ReturnType<typeof unpacked>,
    by: { againS: number; borrow: number },
    times: number[],
  ) => {
    const takes = new Takes();
    return times.map((at) => {
      const r = takes.next(want, set, at, by);
      takes.played(want, r, at);
      return r.file;
    });
  };
  it('takes of one note go round', () => {
    const files = played(unpacked(guitarSet({ takes: 3 })), { againS: 0, borrow: 0 }, [0, 1, 2, 3, 60]);
    expect(files).toEqual(['5.00a1', '5.00a2', '5.00a3', '5.00a1', '5.00a2']);
  });
  it('with one take, a neighbour on the same string stands in while the note is still in the ear', () => {
    const set = unpacked(guitarSet());
    const files = played(set, { againS: 4, borrow: 1 }, [0, 0.5, 1, 1.5, 20]);
    expect(files).toEqual(['5.00a1', '5.01a1', '5.00a1', '5.01a1', '5.00a1']);
  });
  it('and goes round the same way every time: nothing is left to chance', () => {
    const run = () => played(unpacked(guitarSet({ takes: 2 })), { againS: 4, borrow: 1 }, [0, 1, 2, 3, 4, 5]);
    expect(run()).toEqual(run());
  });
});
