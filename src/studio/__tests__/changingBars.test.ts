import { describe, expect, it } from 'vitest';
import { MARK, type Mark } from '../lesson/glyphs';
import { countsOf } from '../lesson/keeping';
import { layOut } from '../lesson/layOut';
import { barAt, beatUnder, lasting, starts, sung, under } from '../lesson/pulse';
import { write } from '../lesson/spelling';
import { judgeTune, type Sound, type Tune } from '../lesson/staff';

/** 2/4, a bar of 6/8, and 2/4 again. */
const MIXED: Tune<Sound> = {
  notes: [4, 4, 4, 4, 4, 4, 4, 4],
  beats: [1, 0.5, 0.5, 1, 0.5, 1.5, 1, 1],
  bar: 2,
  changes: [
    { at: 2, bar: 3, unit: 1.5 },
    { at: 5, bar: 2 },
  ],
};
/** The fourth eighth note goes on over the bar line. */
const TIED: Tune<Sound> = {
  notes: [6, 5, 4, 6, 6, 5, 6],
  beats: [1, 1, 1, 1, 1, 1, 2],
  bar: 4,
  ties: [4],
};

describe('bars that change', () => {
  it('each beat stands in its own bar, which begins where the last one ended', () => {
    const at = (beat: number) => barAt(beat, MIXED);
    expect(at(0)).toEqual({ from: 0, bar: 2, unit: 1 });
    expect(at(1.5)).toEqual({ from: 0, bar: 2, unit: 1 });
    expect(at(2)).toEqual({ from: 2, bar: 3, unit: 1.5 });
    expect(at(4.5)).toEqual({ from: 2, bar: 3, unit: 1.5 });
    expect(at(5)).toEqual({ from: 5, bar: 2, unit: 1 });
    expect(at(7)).toEqual({ from: 7, bar: 2, unit: 1 });
    // A note before the first bar, and a line without bars.
    expect(barAt(0, { bar: 4, up: 1 }).from).toBe(-3);
    expect(barAt(1, { bar: 4, up: 1 }).from).toBe(1);
    expect(barAt(9, { bar: Infinity }).from).toBe(0);
  });
  it('the beat under it goes by quarter notes, then by eighth notes, and is loudest where a bar begins', () => {
    const all = under(7, 0, 1, MIXED);
    expect(all.length).toBe(7);
    // What ends it is told and not heard.
    const notes = all.notes.filter((n) => n.volume);
    const at = all.at.filter((b) => b !== 7);
    expect(notes.map((n) => n.at)).toEqual([0, 1, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6]);
    expect(at.filter((b) => b !== undefined)).toEqual([0, 1, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6]);
    const loud = Math.max(...notes.map((n) => n.volume!));
    expect(notes.filter((n) => n.volume === loud).map((n) => n.at)).toEqual([0, 2, 5]);
    // The screen is told of every step of the finest one, whatever is heard.
    const told = beatUnder(7, 0, 1, MIXED, 0.5).at.filter((b) => b !== undefined);
    expect(new Set(told)).toEqual(new Set(Array.from({ length: 14 }, (_, i) => i / 2)));
  });
  it('is counted by the bar that has begun, and its time signature stands where it begins', () => {
    expect(countsOf(MIXED, '&')).toEqual(['1', '2', '&', '1 (2)', '3', '4 (5 6)', '1', '2']);
    const { placed } = layOut(write(MIXED), 'plain', 'line', {
      bar: 2,
      meter: true,
      changes: MIXED.changes,
    });
    expect(placed.map((p) => p.meter && [p.meter.bar, p.meter.unit])).toEqual([
      ...[undefined, undefined, undefined, [3, 1.5], undefined, undefined, [2, undefined], undefined],
    ]);
    // Between the bar line and the note, clear of both.
    for (const p of placed.filter((x) => x.meter)) {
      expect(p.meter!.x).toBeGreaterThan(p.bar!);
      expect(p.left).toBeGreaterThan(p.meter!.x + 1.5);
    }
  });
  it('a sign lasts to the end of its bar, however long that is', () => {
    const tune = { ...MIXED, notes: [6, 6, 6, 6, 6, 6, 6, 6] };
    expect(write(tune).map((x) => !!x.sign)).toEqual([true, false, false, true, false, false, true, false]);
  });
});

describe('a tie', () => {
  it('makes one note of two: struck once, and it goes on', () => {
    expect([lasting(TIED, 3), lasting(TIED, 4), lasting(TIED, 5)]).toEqual([2, 1, 1]);
    const { notes } = sung(TIED, 60, 1);
    expect(notes.map((n) => n.volume! > 0)).toEqual([true, true, true, true, false, true, true]);
    expect(notes[3].duration).toBeCloseTo(2 * 0.96);
  });
  it('is written without a sign of its own, and its beats are counted in brackets', () => {
    const line = write(TIED);
    expect(line.map((x) => !!x.tie)).toEqual([false, false, false, false, true, false, false]);
    // F sharp, then F, E and F sharp again; over the bar line it needs no sign, and after it the last one does.
    expect(line.map((x) => x.sign)).toEqual(['♯', '♮', undefined, '♯', undefined, undefined, '♯']);
    expect(countsOf(TIED, '&')).toEqual(['1', '2', '3', '4', '(1)', '2', '3 (4)']);
  });
  it('is right when it is held, and wrong when it is struck again', () => {
    const play = (skip: readonly number[]) =>
      judgeTune(
        starts(TIED.beats).flatMap((b, i) => (skip.includes(i) ? [] : [{ t: 4 + b, n: TIED.notes[i]! }])),
        TIED,
        4,
        1,
      );
    const held = play([4]);
    expect([held.good, held.notes.every((x) => x === true)]).toEqual([true, true]);
    const again = play([]);
    expect(again.notes[4]).toBe(false);
    expect(again.order).toBe(false);
    // Left out altogether, the second of the two is not right either.
    expect(play([3, 4]).notes.slice(3, 5)).toEqual([undefined, undefined]);
  });
});

describe('ornaments on paper', () => {
  it.each(Object.keys(MARK) as Mark[])('a %s stands over its note, clear of the staff and in the picture', (mark) => {
    for (const n of [0, 7, 12, 19]) {
      const { placed, y } = layOut([{ n, beats: 2, mark }], 'plain');
      const [note] = placed;
      expect(note.markAt!).toBeGreaterThanOrEqual(5);
      expect(note.markAt!).toBeGreaterThan(note.at + 1);
      // Two spaces high at most.
      expect(y(note.markAt! + 2)).toBeGreaterThanOrEqual(0);
    }
  }); // prettier-ignore
  it('a small note has room before the big one', () => {
    const plain = { n: 7, beats: 1 };
    const four = [plain, plain, { ...plain, grace: { n: 9 } }, plain];
    const { placed } = layOut(four, 'plain');
    expect(placed[2].wide).toBeGreaterThan(placed[1].wide + 1);
    expect(placed[2].graceAt! - placed[2].at).toBeCloseTo(0.5);
  });
});

it('a chord on two staves puts each of its notes on its own', () => {
  const [chord] = layOut([{ n: -5, over: [{ n: 0 }, { n: 4 }, { n: 7 }] }], 'plain', 'line', {
    clef: 'grand',
  }).placed;
  const [low, ...high] = chord.heads.map((h) => h.base);
  expect(new Set(high)).toEqual(new Set([0]));
  expect(low).toBeLessThan(0);
});
