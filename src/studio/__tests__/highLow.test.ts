import { describe, expect, it } from 'vitest';
import { GUITAR_TUNINGS } from '../../core/constants/guitarTunings';
import { MAX_CAPO_FRET } from '../../state/capo';
import { midi, tuningFor } from '../music';
import {
  fretsFor,
  HIGH,
  LOW,
  lowestC,
  moveTo,
  OCTAVE,
  PAIRS,
  placed,
  SLICE,
  speed,
  TUNE,
  wavePath,
} from '../lesson/highLow';

/** What the lesson "Low and high" says, and that every instrument can show it. */
const standard = tuningFor('standard');

describe('the notes', () => {
  it('starts with two notes far apart, the second higher', () => {
    expect(HIGH - LOW).toBe(9);
  });
  it('asks about pairs that come closer, ending on neighbours', () => {
    expect(PAIRS.map((level) => [...new Set(level.map(([a, b]) => Math.abs(a - b)))])).toEqual([
      [9],
      [5],
      [2],
      [1],
    ]);
    for (const n of PAIRS.flat(2)) expect(n >= 0 && n <= OCTAVE).toBe(true);
  });
  it('never gives the answer away by always going the same way', () => {
    for (const run of [0, 1, 2]) {
      const ups = PAIRS.map((level) => level[run][1] > level[run][0]);
      expect(new Set(ups).size, `time ${run + 1}`).toBe(2);
    }
    for (const level of PAIRS) expect(new Set(level.map(([a, b]) => b > a)).size).toBe(2);
  });
  it('is the first line of the tune: a jump up, a step up, a step back down', () => {
    expect(TUNE.map((n) => 'C C♯D D♯E F F♯G G♯A '.slice(n * 2, n * 2 + 2).trim()).join(' ')).toBe(
      'C C G G A A G',
    );
    expect(TUNE.slice(1).map((n, i) => moveTo(TUNE[i], n))).toEqual([
      'same',
      'higher',
      'same',
      'higher',
      'same',
      'lower',
    ]);
    expect([TUNE[2] - TUNE[1], TUNE[4] - TUNE[3], TUNE[6] - TUNE[5]]).toEqual([7, 2, -2]);
  });
});

describe('on the guitar', () => {
  it('uses the first position in standard tuning', () => {
    expect(lowestC(false, standard, 0)).toBe(48);
    expect(fretsFor(48, standard, 0)).toEqual([0, 4]);
    const tune = placed(
      TUNE.map((n) => 48 + n),
      standard,
      [0, 4],
    );
    expect(tune.stops.map((s) => `${6 - s.row}:${s.fret}`)).toEqual(['5:3', '3:0', '3:2']);
  });
  it('shows a note in every place it can be played', () => {
    const b = placed([59], standard, [0, 4]);
    expect(b.stops.map((s) => `${6 - s.row}:${s.fret}`)).toEqual(['3:4', '2:0']);
    expect(b.notes.map(midi)).toEqual([59, 59]);
  });
  it.each(GUITAR_TUNINGS.map((t) => t.id))(
    '%s, with any capo: the octave is in view, thinner strings sound higher',
    (id) => {
      const opens = tuningFor(id);
      for (let i = 1; i < 6; i++) expect(opens[i]).toBeGreaterThan(opens[i - 1]);
      for (let capo = 0; capo <= MAX_CAPO_FRET; capo++) {
        const low = lowestC(false, opens, capo);
        const frets = fretsFor(low, opens, capo);
        expect(frets[1] - frets[0]).toBeLessThanOrEqual(8);
        for (let n = low; n <= low + OCTAVE; n++) {
          const at = placed([n], opens, frets).stops;
          expect(at.length, `${id} capo ${capo} note ${n}`).toBeGreaterThan(0);
          for (const s of at) expect(opens[s.row] + s.fret).toBe(n);
        }
      }
    },
  );
});

describe('the wave', () => {
  it('repeats as often as the note does, and twice as often an octave up', () => {
    expect(speed(69)).toBe(440);
    expect(Math.round(speed(60))).toBe(262);
    expect(speed(72) / speed(60)).toBeCloseTo(2);
  });
  it('draws exactly that many turns in its slice of time', () => {
    for (const n of [48, 60, 72]) {
      const ys = [...wavePath(n, 300, 56).matchAll(/[ML][\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]) - 28);
      const crossings = ys.slice(1).filter((y, i) => ys[i] * y < 0 || (y === 0 && i < ys.length - 2)).length;
      expect(Math.abs(crossings / 2 - speed(n) * SLICE), String(n)).toBeLessThan(0.75);
      expect(Math.max(...ys.map(Math.abs))).toBeLessThanOrEqual(26);
    }
  });
});
