import { describe, expect, it } from 'vitest';
import { intervalBetween } from '../../core/utils/degreeSpelling';
import {
  ALL,
  AULD,
  between,
  BIRTHDAY,
  CLOSE,
  COUNTS,
  CUCKOOS,
  DOWN,
  FAR,
  FIND_IT,
  FOURTH_FIFTH,
  HOME,
  JUMP,
  JUMPS,
  JUMPY,
  LEAPS,
  LOOK,
  MAJORS,
  MINORS,
  NEAR_FAR,
  sizeOf,
  SMALL,
  STARLIGHT,
  THIRDS,
  WHITE_THIRDS,
  WIDE,
  WIDE_HEARD,
  WIDE_SEEN,
  type Pair,
} from '../lesson/intervals';
import { CUCKOO } from '../lesson/keeping';
import { layOut } from '../lesson/layOut';
import { starts, TWINKLE } from '../lesson/pulse';
import { FLATS, MAJOR } from '../lesson/scales';
import { spell, write } from '../lesson/spelling';
import { ASK, onLine, turn } from '../lesson/staff';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const up = ([a, b]: Pair): Pair => (a < b ? [a, b] : [b, a]);
const steps = (pair: Pair) => up(pair)[1] - up(pair)[0];
/** The app's own name for it: "M3", "P5". An octave it calls a unison. */
const named = (pair: Pair) => {
  const [a, b] = up(pair);
  return b - a === 12 ? 'P8' : intervalBetween(spell(a, FLATS), spell(b, FLATS)).short;
};
const PAIRS = {
  COUNTS, LOOK, JUMPS, NEAR_FAR, MAJORS, MINORS, THIRDS, WHITE_THIRDS, LEAPS, FOURTH_FIFTH, WIDE, WIDE_HEARD, WIDE_SEEN, CLOSE, FAR, DOWN, FIND_IT,
}; // prettier-ignore

describe('how far apart', () => {
  it('is counted with both ends, as the rest of the app names it', () => {
    for (const [name, pairs] of Object.entries(PAIRS))
      for (const pair of pairs) {
        expect(named(pair).slice(1), name + pair).toBe(String(sizeOf(pair)));
        for (const n of pair) expect(n >= 0 && n <= 12, name).toBe(true);
      }
    for (const pair of COUNTS) expect(between(pair)).toHaveLength(sizeOf(pair));
    expect(between([0, 7])).toEqual([0, 2, 4, 5, 7]);
  });
  it('asks for white keys, wherever it says so', () => {
    for (const pair of [...COUNTS, ...JUMPS, ...LEAPS, ...WIDE, ...WHITE_THIRDS])
      for (const n of pair) expect(MAJOR).toContain(n);
  });
  it('never means a fourth or a fifth that is not perfect', () => {
    for (const [name, pairs] of Object.entries(PAIRS))
      for (const pair of pairs) if ([4, 5, 8].includes(sizeOf(pair))) expect(named(pair)[0], name).toBe('P');
  });
});

describe('thirds', () => {
  it('are major with four half steps and minor with three', () => {
    for (const pair of MAJORS) expect([named(pair), steps(pair)]).toEqual(['M3', 4]);
    for (const pair of MINORS) expect([named(pair), steps(pair)]).toEqual(['m3', 3]);
    for (const pair of THIRDS) expect(named(pair)).toMatch(/3$/);
  });
  it('on the white keys are minor exactly when E–F or B–C is inside', () => {
    for (const [a, b] of WHITE_THIRDS) {
      const inside = [
        [4, 5],
        [11, 12],
      ].some(([x, y]) => x >= a && y <= b);
      expect(named([a, b])).toBe(inside ? 'm3' : 'M3');
    }
  });
  it('are what two cuckoos sing, one of each kind; the one of Level 3 sings the minor one', () => {
    const calls: Pair[] = [
      [CUCKOOS[0], CUCKOOS[1]],
      [CUCKOOS[4], CUCKOOS[5]],
    ];
    expect(calls.map(named)).toEqual(['M3', 'm3']);
    expect(CUCKOO[0].notes.slice(0, 2)).toEqual(calls[1]);
    expect(CUCKOO[2].notes.slice(0, 4)).toEqual([...calls[1], ...calls[1]]);
  });
});

describe('fourths, fifths and wider', () => {
  it('a fourth is five half steps and a fifth is seven', () => {
    for (const pair of [...LEAPS, ...FOURTH_FIFTH]) expect(steps(pair)).toBe(sizeOf(pair) === 4 ? 5 : 7);
  });
  it('a fifth goes from line to line or from space to space, a fourth never does', () => {
    for (const pair of FOURTH_FIFTH) expect(onLine(pair[0]) === onLine(pair[1])).toBe(sizeOf(pair) === 5);
  });
  it('begin the tunes they are known by', () => {
    // "Auld Lang Syne" as printed in F: c4 | f4. f8 f4 a4 | g4. f8 g4 a4
    expect(AULD.notes.map((n) => 'C.D.EF.G.A'[n]).join('')).toBe('CFFFAGFGA');
    expect(AULD.beats).toEqual([1, 1.5, 0.5, 1, 1, 1.5, 0.5, 1, 1]);
    expect(named([AULD.notes[0], AULD.notes[1]])).toBe('P4');
    expect(STARLIGHT.notes).toEqual(TWINKLE.slice(0, 7));
    expect(named([STARLIGHT.notes[1], STARLIGHT.notes[2]])).toBe('P5');
  });
  it('a tune that starts before its first bar has its bar lines where they belong', () => {
    expect(sum(AULD.beats)).toBe(AULD.up! + 8);
    const { placed } = layOut(write(AULD), 'plain', 'line', { up: AULD.up });
    const from = starts(AULD.beats);
    expect(placed.flatMap((x, i) => (x.bar ? [from[i]] : []))).toEqual([1, 5]);
  });
  it('every jump of "The Entertainer" is that sixth', () => {
    const jumps = JUMPY.notes.slice(3).map((n, i): Pair => [JUMPY.notes[i + 2], n]);
    for (const pair of jumps) expect(up(pair)).toEqual(JUMP);
    expect(sizeOf(JUMP)).toBe(6);
  });
});

describe('the tune to work out', () => {
  it('is the printed one, moved from G to F', () => {
    // d8. d16 | e4 d g | fis2 · d8. d16 | e4 d a' | g2 · d8. d16 | d'4 b g | fis e · c'8. c16 | b4 g a | g2
    const G = { d: 0, e: 2, 'f♯': 4, g: 5, a: 7, b: 9, c: 10, D: 12 } as Record<string, number>;
    const read = (line: string) => line.split(' ').map((x) => G[x]);
    expect(BIRTHDAY.map((l) => l.notes)).toEqual(
      ['d d e d g f♯', 'd d e d a g', 'd d D b g f♯ e', 'c c b g a g'].map(read),
    );
    expect(sum(ALL.beats)).toBe(4 * 6);
    for (const { notes, beats } of BIRTHDAY) expect([beats.length, sum(beats)]).toEqual([notes.length, 6]);
  });
  it('holds the jumps its screens name, and ends at home', () => {
    const jumps = BIRTHDAY.map(({ notes }) => notes.slice(1).map((n, i): Pair => [notes[i], n]).filter((p) => sizeOf(p) > 1)); // prettier-ignore
    expect(jumps[0].map(sizeOf).filter((s) => s > 2)).toEqual([4]);
    expect(jumps[1].map(sizeOf).filter((s) => s > 2)).toEqual([5]);
    expect(jumps[2].slice(0, 3).map(sizeOf)).toEqual([8, 3, 3]);
    expect(ALL.notes.at(-1)).toBe(HOME);
  });
  it('needs no signs but the one at the start', () => {
    const line = write({ notes: ALL.notes, flats: FLATS, signature: -1 });
    expect(line.filter((x) => x.sign)).toEqual([]);
    expect(line.filter((x) => x.flat)).toHaveLength(2);
  });
});

describe('the questions', () => {
  it('offer the right answer, and more than one of them comes up in every four', () => {
    const lists: [string, readonly Pair[], readonly number[]][] = [
      ['LOOK', LOOK, SMALL],
      ['NEAR_FAR', NEAR_FAR, [2, 5]],
      ['FOURTH_FIFTH', FOURTH_FIFTH, [4, 5]],
      ['WIDE_HEARD', WIDE_HEARD, [3, 6, 8]],
      ['WIDE_SEEN', WIDE_SEEN, [6, 7, 8]],
      ['CLOSE', CLOSE, [2, 3, 5]],
      ['FAR', FAR, [4, 5, 8]],
      ['DOWN', DOWN, [2, 3, 5]],
    ];
    for (const [name, list, sizes] of lists) {
      for (const pair of list) expect(sizes, name + pair).toContain(sizeOf(pair));
      expect(new Set(list.map(sizeOf)), name).toEqual(new Set(sizes));
      for (let runs = 0; runs < 6; runs++) {
        const four = Array.from({ length: ASK }, (_, i) => sizeOf(turn(list, runs, i)));
        expect(new Set(four).size, name + runs).toBeGreaterThan(1);
      }
    }
    for (const list of [THIRDS, WHITE_THIRDS])
      for (let runs = 0; runs < 6; runs++) {
        const four = Array.from({ length: ASK }, (_, i) => steps(turn(list, runs, i)));
        expect(new Set(four).size).toBe(2);
      }
  });
  it('go down where they say down, and up everywhere else by ear', () => {
    for (const [a, b] of DOWN) expect(b).toBeLessThan(a);
    for (const [a, b] of [...CLOSE, ...FAR, ...NEAR_FAR, ...WIDE_HEARD, ...FIND_IT])
      expect(b).toBeGreaterThan(a);
  });
});
