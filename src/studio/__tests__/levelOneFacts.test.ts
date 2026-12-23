import { describe, expect, it } from 'vitest';
import { buildScale } from '../../core/constants/scales';
import { rhythmSchedule } from '../../core/utils/rhythm';
import { ODE } from '../front/ode';
import { ECHOES, ONCE, OVER, PHRASES, SUNG, UNDER } from '../lesson/earTune';
import { fretsFor, lowestC, placed, TUNE } from '../lesson/highLow';
import { ASKED, BOTH, FIND, SAY, SEVEN, UP } from '../lesson/names';
import { GAP, held, heldFor, judge, LINE, MAKE, pace, pulse, starts, TWINKLE } from '../lesson/pulse';
import { midi, mod, tuningFor } from '../music';
import { getPitchClass } from '../../core/constants/notes';

const beats = (n: number) => Array.from({ length: n }, (_, i) => 2 + i * GAP);
const white = [0, 2, 4, 5, 7, 9, 11];
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('tapping with a beat', () => {
  it('is on it with an ordinary hand, and through headphones that answer late', () => {
    const uneven = [0.03, -0.05, 0.02, 0.06, -0.04, 0, 0.05, -0.02];
    for (const delay of [0, 0.08, 0.16]) {
      const result = judge(
        beats(8).map((t, i) => t + uneven[i] + delay),
        beats(8),
      );
      expect(result).toMatchObject({ kept: 8, good: true });
    }
  });
  it('is not on it between the beats, twice as fast, half as fast or not at all', () => {
    const tries = {
      between: beats(8).map((t) => t + GAP / 2),
      double: beats(8).flatMap((t) => [t, t + GAP / 2]),
      half: beats(8).filter((_, i) => i % 2 === 0),
      none: [],
    };
    for (const [name, taps] of Object.entries(tries))
      expect([name, judge(taps, beats(8)).good]).toEqual([name, false]);
  });
  it('one beat in four missed or one stray tap is still a beat kept', () => {
    expect(judge(beats(8).slice(2), beats(8)).good).toBe(true);
    expect(judge([...beats(8), beats(8)[3] + GAP / 2].sort(), beats(8)).good).toBe(true);
  });
  it('the strong beat is the first of four and no other', () => {
    const wanted = (b: number) => b % 4 === 0;
    const all = beats(16);
    expect(
      judge(
        all.filter((_, i) => wanted(i)),
        all,
        { wanted },
      ),
    ).toMatchObject({ kept: 4, asked: 4, good: true });
    expect(judge(all, all, { wanted }).good).toBe(false);
    expect(
      judge(
        all.filter((_, i) => i % 4 === 2),
        all,
        { wanted },
      ).good,
    ).toBe(false);
  });
  it('alone, a small change of speed is kept and named, a wandering hand is not', () => {
    const with4 = beats(4);
    const alone = (rate: number) => [
      ...with4,
      ...Array.from({ length: 8 }, (_, i) => with4[3] + (i + 1) * GAP * rate),
    ];
    expect(judge(alone(1), beats(12), { silent: 4 })).toMatchObject({ kept: 12, good: true });
    const fast = judge(alone(0.93), beats(12), { silent: 4 });
    expect(fast.good).toBe(true);
    expect(fast.drift).toBeLessThan(-0.35);
    const slow = judge(alone(1.07), beats(12), { silent: 4 });
    expect(slow.good).toBe(true);
    expect(slow.drift).toBeGreaterThan(0.35);
    const wander = [...with4, ...[0.6, 1.9, 2.4, 3.8, 4.3, 5.8, 6.2].map((b) => with4[3] + b * GAP)];
    expect(judge(wander, beats(12), { silent: 4 }).good).toBe(false);
  });
  it('makes a beat of eight even taps, and says what is in the way of one', () => {
    const every = (gap: number, n = MAKE) => Array.from({ length: n }, (_, i) => i * gap);
    expect(pace(every(0.6, 7)).is).toBe('more');
    expect(pace(every(0.6)).is).toBe(100);
    expect(pace(every(0.2)).is).toBe('fast');
    expect(pace(every(2)).is).toBe('slow');
    expect(pace([0, 0.6, 1.2, 1.8, 2.1, 3, 3.6, 4.2]).is).toBe('uneven');
    // Only the last eight count, so a bad start does no harm.
    expect(pace([0, 0.2, 1.4, ...every(0.5).map((t) => t + 2)]).is).toBe(120);
  });
});

describe('what a beat sounds like', () => {
  it('counts in, marks the first of four, and hands over silence', () => {
    const { notes, at, length } = pulse({ beats: 8, lead: 4, group: 4 });
    expect(length).toBeCloseTo(12 * GAP);
    expect(at.filter((b) => b !== undefined).slice(0, 2)).toEqual([-4, -3]);
    const loud = new Set(notes.flatMap((n, i) => (n.volume! >= 0.8 && at[i] !== undefined ? [at[i]] : [])));
    expect([...loud]).toEqual([-4, 0, 4]);
    const quiet = pulse({ beats: 12, lead: 4, silent: 4 });
    const heard = quiet.notes.flatMap((n, i) => (n.volume ? [quiet.at[i]] : []));
    expect(heard).toEqual([-4, -3, -2, -1, 0, 1, 2, 3]);
    expect(quiet.at.filter((b) => b !== undefined)).toHaveLength(16);
  });
  it('a tap on the last beat has the whole beat to arrive in', () => {
    const { notes, length } = pulse({ beats: 8, lead: 4 });
    expect(notes.at(-1)!.at).toBeCloseTo(length);
    expect(notes.at(-1)!.volume).toBe(0);
  });
  it('the tune is written as the lesson counts it', () => {
    const { events } = rhythmSchedule({ time: '4/4', notes: 'q q q q | q q h', bpm: 60 });
    const notes = events.filter((e) => e.kind !== 'count');
    expect(notes.map((e) => Math.round(e.at - notes[0].at))).toEqual(starts(LINE));
    expect(sum(LINE)).toBe(8);
    expect(TWINKLE).toHaveLength(2 * LINE.length);
    expect(TWINKLE.slice(0, 7)).toEqual(TUNE);
  });
  it.each([1, 2, 4])('a note of %i beats is over when that many clicks have gone', (size) => {
    const { notes, at } = held(size, 5);
    const long = notes.filter((n) => n.volume === 0.75);
    expect(long).toHaveLength(2);
    expect(long[0].duration / GAP).toBeCloseTo(size);
    expect(at.filter((b) => b !== undefined)).toEqual([0, 1, 2, 3, 4]);
  });
  it('a held note is too short, right or too long by half a beat', () => {
    expect([1.4, 1.7, 2, 2.4, 2.6].map((b) => heldFor(b * GAP, 2))).toEqual([
      'short',
      'right',
      'right',
      'right',
      'long',
    ]);
  });
});

describe('names', () => {
  it('are the seven of the scale of C, and C again an octave up', () => {
    const scale = buildScale({ natural: 'C', accidental: '' }, 'major').notes.map(getPitchClass);
    expect(scale.slice(0, 7)).toEqual(SEVEN);
    expect(UP).toEqual([...SEVEN, 12]);
    expect(BOTH.map((n) => mod(n))).toEqual([0, 0]);
  });
  it('C, and no other white key, has two black keys just to its right', () => {
    const black = (n: number) => !white.includes(mod(n));
    const twoRight = white.filter(
      (n) => black(n + 1) && !black(n + 2) && black(n + 3) && !black(n + 4) && !black(n + 5) && !black(n - 1),
    );
    expect(twoRight).toEqual([0]);
  });
  it('every other name is asked for once, and every question holds its answer', () => {
    for (const order of FIND) expect([...order].sort((a, b) => a - b)).toEqual(SEVEN.slice(1));
    for (const { note, from } of SAY) {
      expect(from).toContain(note);
      expect(new Set(from).size).toBe(3);
    }
    expect(ASKED).toBeLessThanOrEqual(SAY.length);
  });
});

describe('the tune by ear', () => {
  it('has four phrases of four beats, all from the scale of C', () => {
    expect(PHRASES.map((p) => sum(p.beats))).toEqual([4, 4, 4, 4]);
    for (const p of PHRASES) expect(p.notes).toHaveLength(p.beats.length);
    expect([...ONCE, ...ODE, ...ECHOES.flat()].every((n) => white.includes(mod(n)))).toBe(true);
    expect(SUNG.notes).toHaveLength(2 * ONCE.length);
    expect(sum(SUNG.beats)).toBe(32);
    expect([Math.min(...ONCE), Math.max(...ONCE)]).toEqual([-UNDER, OVER]);
  });
  it('stands under the hand on the guitar at every capo', () => {
    const opens = tuningFor('standard');
    for (let capo = 0; capo <= 9; capo++) {
      const low = lowestC(false, opens, capo, UNDER);
      const frets = fretsFor(low, opens, capo);
      const notes = [...new Set(ONCE)].map((n) => low + n);
      const shown = new Set(placed(notes, opens, frets).notes.map(midi));
      expect([capo, notes.filter((n) => !shown.has(n))]).toEqual([capo, []]);
    }
  });
});
