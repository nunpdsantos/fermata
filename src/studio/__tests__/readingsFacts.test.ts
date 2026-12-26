import { describe, expect, it } from 'vitest';
import { ODE } from '../front/ode';
import { BOOK } from '../front/songbook';
import * as R from '../lesson/readings';
import { TWINKLE } from '../lesson/pulse';
import { MAJOR } from '../lesson/scales';
import { ASK, lengthOf, stepOf, turn, type Clef } from '../lesson/staff';
import { joined } from '../lesson/pieces';
import { midi, mod } from '../music';
import { ly } from './helpers/printed';
import { between, moved, printed, sum, whole, within } from './helpers/facts';

const white = (n: number) => MAJOR.includes(mod(n));

describe('two staves', () => {
  it('the notes to count from are where the two clefs point, and middle C between them', () => {
    // F on the bass clef's line, G on the treble one's: seven letters either side of C.
    expect(R.POSTS.map((n) => stepOf(n))).toEqual([-4, 0, 4]);
    within([...R.POSTS, ...R.WHICH_CLEF, ...R.ACROSS, ...joined(R.ANSWERED).notes], R.GRAND_SPAN);
    // Middle C could be in either clef: it is not asked about.
    expect(R.WHICH_CLEF).not.toContain(0);
    expect(R.WHICH_CLEF.filter((n) => n < 0)).toHaveLength(4);
  });
  it('a note to name is among its answers, once, and they are neighbours', () => {
    for (const { note, from } of [...R.NAME_BOTH, ...R.NAME_ALTO]) {
      expect(from.filter((n) => n === note)).toHaveLength(1);
      expect(new Set(from.map(mod)).size).toBe(3);
      for (const n of from) expect(white(n)).toBe(true);
    }
  });
  it('"Frère Jacques" is answered an octave lower', () => {
    printed({ notes: [0, 2, 4, 0], beats: [1, 1, 1, 1] }, "c'4 d' e' c'", undefined, 0);
    for (const { notes, beats } of R.ANSWERED) {
      const half = notes.length / 2;
      expect(notes.slice(half)).toEqual(notes.slice(0, half).map((n) => n! - 12));
      expect(beats.slice(half)).toEqual(beats.slice(0, half));
      expect(sum(beats)).toBe(8);
    }
  });
});

describe('the C clef', () => {
  it('has one middle C among every four notes, and the two clefs take turns', () => {
    for (const { notes } of R.WHERE_C) {
      expect(notes.filter((n) => n === 12)).toHaveLength(1);
      expect(new Set(notes).size).toBe(4);
    }
    const places = R.WHERE_C.map(({ notes }) => notes.indexOf(12));
    expect(new Set(places).size).toBe(4);
    for (const clef of ['alto', 'tenor'] as Clef[])
      expect(R.WHERE_C.filter((x) => x.clef === clef)).toHaveLength(3);
  });
  it('the tunes are the known ones', () => {
    expect(R.VIOLA.notes).toEqual(ODE.map((n) => n + 12));
    expect(R.TENOR_STAR.notes).toEqual(TWINKLE);
    for (const tune of [R.VIOLA, R.TENOR_STAR]) {
      whole(tune);
      within(tune.notes, tune.span);
    }
    within(R.ALTO_LINE, R.ALTO_LINE_SPAN);
  });
});

describe('sixths', () => {
  it('a third turned over is one: major from minor, minor from major', () => {
    for (const { low, high } of R.UPSIDE) {
      expect([3, 4]).toContain(high - low);
      expect(high - low + (low + 12 - high)).toBe(12);
      expect([8, 9]).toContain(low + 12 - high);
      within([low + 12], R.SIXTH_SPAN);
    }
  });
  it('is six letters wide, and minor on the white keys when both half steps are inside', () => {
    for (const [low, high] of [...R.SIXTHS_HEARD, ...R.SIXTHS_SEEN]) expect([8, 9]).toContain(high - low);
    for (const [low, high] of R.SIXTHS_SEEN) {
      expect([white(low), white(high)]).toEqual([true, true]);
      expect(stepOf(high) - stepOf(low)).toBe(5);
      const inside = [4, 11].filter((n) => {
        const at = low + mod(n - low);
        return at >= low && at + 1 <= high;
      });
      expect(inside.length === 2, `${low}–${high}`).toBe(high - low === 8);
    }
    for (const list of [R.SIXTHS_HEARD, R.SIXTHS_SEEN])
      expect(list.filter(([a, b]) => b - a === 8).length).toBeGreaterThanOrEqual(3);
  });
  it('"My Bonnie", and it begins with a major one', () => {
    const lines = [
      "d4 b' a g a g e d b2 b",
      "d4 b' a g g fis g a2. a2",
      "d4 b' a g a g e d b2 b",
      'd4 e a g fis e fis g2. g2',
    ];
    lines.forEach((l, i) => printed(R.BONNIE[i], l, 4, -7 + 12));
    expect(between(R.BONNIE[0].notes.slice(0, 2) as number[])).toEqual([9]);
    const all = joined(R.BONNIE);
    within(all.notes, R.BONNIE_SPAN);
    whole({ ...all, bar: 3, up: 1 });
    // Tied: the same note going on.
    for (const i of R.tiesOf(R.BONNIE)) expect(all.notes[i]).toBe(all.notes[i - 1]);
    expect(R.tiesOf(R.BONNIE)).toHaveLength(4);
  });
});

describe('quick notes', () => {
  it('every rhythm fills its bar, and no two answers are the same', () => {
    for (const { from } of [...R.GALLOPS, ...R.TRIPLETS]) {
      for (const tune of from) expect(sum(tune.beats)).toBeCloseTo(4, 9);
      expect(from[0].beats).not.toEqual(from[1].beats);
    }
    for (const list of [R.GALLOPS, R.TRIPLETS]) expect(new Set(list.map((x) => x.right)).size).toBe(2);
    for (const tap of [...R.QUICK_TAPS, ...R.THREE_TAPS]) whole(tap);
  });
  it('the hidden beat is one of the three to choose from, each asked for', () => {
    for (const [gaps, cells] of [
      [R.QUICK_GAPS, R.QUICK_CELLS],
      [R.THREE_GAPS, R.THREE_CELLS],
    ] as const) {
      for (const cell of cells) expect(sum(cell)).toBeCloseTo(1, 9);
      const right = gaps.map(({ beats, gap }) => cells.indexOf(beats[gap]));
      expect([...new Set(right)].sort()).toEqual([0, 1, 2]);
      for (const { beats } of gaps) expect(sum(beats.flat())).toBeCloseTo(4, 9);
    }
  });
  it('the ways to part a beat differ in nothing else', () => {
    expect(R.LEANING.notes).toEqual(R.EVEN.notes);
    expect(R.LEANING.beats.slice(0, 2)).toEqual([0.75, 0.25]);
    expect(R.PARTED.map((t) => t.beats.filter((b) => b < 1).length / 3)).toEqual([2, 3, 4]);
    for (const t of [...R.PARTED, R.HOOFS, R.EVEN, R.LEANING]) whole(t);
  });
  it('the songs are those of the songbook, and Beethoven’s bass is under them', () => {
    expect(BOOK.susanna.lines.slice(0, 2).map(R.line)).toEqual(R.SUSANNA);
    expect(joined(R.MOONLIGHT).notes).toEqual(Array(8).fill([-1, 4, 7]).flat());
    whole({ ...joined(R.SUSANNA), ...R.SUSANNA_BAR });
    const { notes, length } = R.moonBass(1, 4);
    expect(length).toBeCloseTo(4 + sum(joined(R.MOONLIGHT).beats), 9);
    // E and its octave, then D, a third below C sharp minor's own C sharp and B.
    expect(notes.map((n) => midi(n.note))).toEqual([40, 52, 38, 50]);
  });
});

describe('off the beat', () => {
  /** A beat nothing begins on, inside the bar. */
  const over = (beats: readonly number[]) =>
    [2, 3, 4].some((b) => !R.beginsOn({ notes: [], beats }).includes(b));
  it('is a note that begins between two beats and goes on over the next', () => {
    for (const { tune, off } of R.OFFS) {
      expect(sum(tune.beats)).toBe(4);
      expect(over(tune.beats), tune.beats.join()).toBe(off);
    }
    expect([R.ON_BEAT, R.OFF_BEAT].map((t) => over(t.beats))).toEqual([false, true]);
    expect(R.OFF_BEAT.notes).toEqual(R.ON_BEAT.notes);
    const answers = R.BEGINS.map(({ tune, beat }) => R.beginsOn(tune).includes(beat));
    expect(answers.filter(Boolean)).toHaveLength(4);
    for (const tap of R.OFF_TAPS) expect(sum(tap.beats) % 4).toBe(0);
  });
  it('"The Entertainer", its lower notes and its left hand, twice as long on paper', () => {
    // "~" is a tie: "c16 ~ | c4 ~ c16".
    const [one, two] = R.RAGTIME;
    printed(one, "d'16 dis' e' c''8 e'16 c''8 e'16 c'' c''4 c''16", undefined, 0, 2);
    printed({ ...two, beats: two.beats.map((b, i) => (i < two.beats.length - 1 ? b : 3)) }, "c''16 d'' dis'' e'' c'' d'' e''8 b'16 d''8 c''4.", undefined, 0, 2); // prettier-ignore
    const all = R.RAGTIME_TUNE;
    expect(lengthOf(all) - all.up!).toBe(R.STRIDE.length);
    within(all.notes, all.span);
    for (const i of all.ties!) expect(all.notes[i]).toBe(all.notes[i - 1]);
    // The print, an octave to each letter from middle C; where it doubles a bass note, the upper one.
    const bass = ['c', 'g,', 'f,', 'e,', 'g,', 'g,', 'c', 'c'].map((n) => ly(n).notes[0]! + 60);
    expect(R.STRIDE.filter((c) => c.length === 1).map(([n]) => n)).toEqual(bass);
    for (const [i, chord] of [['c', 'e', 'g'], ['c', 'g', 'bes'], ['c', 'a'], ['c', 'g']].entries())
      expect(R.STRIDE[i * 2 + 1].map(mod).sort()).toEqual(chord.map((n) => mod(ly(n).notes[0]!)).sort()); // prettier-ignore
  });
});

it('every list of questions is long enough, and turns round', () => {
  for (const list of [R.WHICH_CLEF, R.NAME_BOTH, R.WHERE_C, R.NAME_ALTO, R.SIXTHS_HEARD, R.SIXTHS_SEEN, R.GALLOPS, R.QUICK_GAPS, R.TRIPLETS, R.THREE_GAPS, R.OFFS, R.BEGINS] as (readonly unknown[])[]) {
    const seen = new Set([0, 1, 2].flatMap((run) => Array.from({ length: ASK }, (_, i) => turn(list, run, i))));
    expect(seen.size).toBe(list.length);
  } // prettier-ignore
  expect(moved([1, null], 2)).toEqual([3, null]);
});
