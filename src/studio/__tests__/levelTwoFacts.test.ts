import { describe, expect, it } from 'vitest';
import { staffPlace, staffPosition } from '../../components/notation/staffDescription';
import { ODE, ODE_BEATS } from '../front/ode';
import { layOut } from '../lesson/layOut';
import { starts, ticks } from '../lesson/pulse';
import {
  ASK,
  BAR,
  CLAIR,
  FILL,
  FIVE,
  FOLLOW,
  GUIDED,
  GUIDES,
  guidesFor,
  HANS,
  HEARD,
  HIGHER,
  judgeTune,
  LINES,
  MIXED,
  NAME_IT,
  NEAR_BY,
  onLine,
  PACES,
  PAIRS,
  SKIPS,
  stepOf,
  turn,
  WHERE,
  WHICH,
  WHOLE,
  wayOf,
  type Tune,
} from '../lesson/staff';
import { midi, tone } from '../music';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** "G E E- | C----": letters, and a dash for each beat after the first. */
const read = (line: string): Tune => {
  const notes = line.split(/[\s|]+/).filter(Boolean);
  return {
    notes: notes.map((n) => ({ C: 0, D: 2, E: 4, F: 5, G: 7 })[n[0]]!),
    beats: notes.map((n) => n.length),
  };
};

describe('the staff', () => {
  it('puts every white key where the app’s own staves do', () => {
    for (const n of [0, 2, 4, 5, 7, 9, 11, 12, 14]) {
      const step = stepOf(n);
      expect([n, staffPlace(staffPosition(tone(60 + n), 'treble'))]).toEqual([
        n,
        step === 0
          ? { kind: 'ledgerBelow', n: 1 }
          : step === 1
            ? { kind: 'spaceBelowStaff' }
            : onLine(n)
              ? { kind: 'line', n: step / 2 }
              : { kind: 'space', n: (step - 1) / 2 },
      ]);
    }
  });
  it('has G on the second line, where the clef curls', () => {
    expect(stepOf(7)).toBe(4);
    expect(layOut([{ n: 7 }], 'plain').placed[0].at).toBe(1);
  });
  it('offers notes to count from as far up as the music goes, and in the bass clef the one between the dots', () => {
    expect(guidesFor(FIVE)).toEqual([0, 7]);
    expect(guidesFor([0, null, 12])).toEqual([0, 7, 12]);
    expect(guidesFor([17, 24])).toEqual([0, 7, 12, 24]);
    expect(guidesFor([5], 'bass')).toEqual([0, 5]);
    // F stands on the fourth line of the bass clef.
    expect(layOut([{ n: 5 }], 'plain', 'line', { clef: 'bass', guides: [5] }).guides).toEqual([3]);
    // Named beside the clef, they move the music along, not up or down.
    const [plain, helped] = [[], [0, 7]].map((guides) => layOut([{ n: 4 }], 'plain', 'line', { guides }));
    expect(helped.guides).toEqual([-1, 1]);
    expect(helped.height).toBe(plain.height);
    expect(helped.clef).toBeGreaterThan(plain.clef);
  });
  it('higher in sound is higher on the staff, one place at a time', () => {
    expect(FIVE.map((n) => stepOf(n))).toEqual([0, 1, 2, 3, 4]);
    expect(FIVE.map(onLine)).toEqual([true, false, true, false, true]);
  });
});

describe('what is asked', () => {
  const all = [...FOLLOW, ...GUIDED, ...MIXED.flat(), ...SKIPS, ...CLAIR.notes, ...WHOLE.notes, ...ODE];
  it('asks to play only the five notes', () => {
    expect([...new Set(all)].sort((a, b) => a - b)).toEqual([...FIVE]);
    expect(GUIDES).toEqual([0, 7]);
    expect(new Set(GUIDED)).toEqual(new Set(GUIDES));
    expect(new Set([...GUIDES, ...NEAR_BY.map((x) => x.to)])).toEqual(new Set(FIVE));
  });
  it('one step above, one step below: the next place on the staff', () => {
    for (const { from, to } of NEAR_BY) expect(wayOf(from, to)).toBe('step');
  });
  it('follows by steps before it skips, and a skip goes from line to line or space to space', () => {
    for (const [i, n] of FOLLOW.entries()) if (i) expect(wayOf(FOLLOW[i - 1], n)).toBe('step');
    const skips = SKIPS.slice(1).filter((n, i) => wayOf(SKIPS[i], n) === 'skip');
    expect(skips).toHaveLength(6);
    for (const [a, b] of [...PAIRS, ...HEARD]) {
      const way = wayOf(a, b);
      expect(['step', 'skip']).toContain(way);
      expect(onLine(a) === onLine(b)).toBe(way === 'skip');
      // By ear: a skip is always the wider of the two.
      expect(Math.abs(a - b) > 2).toBe(way === 'skip');
    }
  });
  it('has both answers right somewhere, each time through', () => {
    const check = <T>(list: readonly T[], yes: (x: T) => boolean) => {
      for (let runs = 0; runs < 4; runs++) {
        const asked = Array.from({ length: ASK }, (_, i) => turn(list, runs, i));
        const right = asked.map(yes);
        expect(new Set(right).size).toBe(2);
        expect(new Set(asked).size).toBeGreaterThan(1);
      }
      // Right, left, right, left would soon be answered without looking.
      const first = Array.from({ length: ASK }, (_, i) => yes(turn(list, 0, i)));
      expect(first.slice(1).every((x, i) => x !== first[i])).toBe(false);
    };
    const step = ([a, b]: readonly [number, number]) => wayOf(a, b) === 'step';
    check(HIGHER, ([a, b]) => b > a);
    check(LINES, onLine);
    check(WHICH, (n) => n === 0);
    check(PAIRS, step);
    check(HEARD, step);
  });
  it('offers the right answer once, and only notes already met', () => {
    for (const { note, from } of [...NAME_IT, ...WHERE]) {
      expect(from.filter((n) => n === note)).toHaveLength(1);
      expect(new Set(from).size).toBe(3);
      for (const n of from) expect(FIVE).toContain(n);
    }
    expect(new Set(NAME_IT.map((x) => x.note))).toEqual(new Set(FIVE));
    expect(new Set(WHERE.map((x) => x.note))).toEqual(new Set(FIVE));
  });
  it('a bar holds four beats, and only one length fills the gap', () => {
    for (const { bar, gap } of FILL) {
      expect(sum(bar)).toBe(BAR);
      const rest = sum(bar.filter((_, i) => i !== gap));
      expect([1, 2, 4].filter((n) => rest + n === BAR)).toEqual([bar[gap]]);
    }
  });
});

describe('the tunes', () => {
  // Letter by letter from the scores on Wikipedia: "Au clair de la lune" (fr), "Hänschen klein" (en and de).
  it('are the ones they are said to be', () => {
    expect(CLAIR).toEqual(read('C C C D | E- D- | C E D D | C---'));
    expect(HANS).toEqual(
      [
        'G E E- | F D D- | C D E F | G G G-',
        'G E E- | F D D- | C E G G | C---',
        'D D D D | D E F- | E E E E | E F G-',
        'G E E- | F D D- | C E G G | C---',
      ].map(read),
    );
    expect(WHOLE.notes).toHaveLength(49);
  });
  it('fill their bars: no note is held over a bar line', () => {
    for (const { notes, beats } of [CLAIR, ...HANS]) {
      expect(notes).toHaveLength(beats.length);
      expect(sum(beats)).toBe(4 * BAR);
      starts(beats).forEach((from, i) =>
        expect(Math.floor(from / BAR)).toBe(Math.floor((from + beats[i] - 0.01) / BAR)),
      );
    }
    expect(sum(ODE_BEATS)).toBe(16);
  });
});

describe('a line on the page', () => {
  const written = ({ notes, beats }: Tune) => notes.map((n, i) => ({ n, beats: beats[i] }));
  it('has a bar line after every four beats, and notes that do not run into each other', () => {
    for (const tune of [CLAIR, ...HANS]) {
      const { placed, width } = layOut(written(tune), 'plain');
      const from = starts(tune.beats);
      expect(placed.map((p) => p.bar !== undefined)).toEqual(from.map((b) => b > 0 && b % BAR === 0));
      placed.forEach((p, i) => {
        const before = placed[i - 1];
        if (before) expect(p.left).toBeGreaterThanOrEqual(before.left + before.wide - 1e-9);
        if (p.bar) expect(p.bar).toBeLessThan(p.left);
        // Wide enough for the head and what is written under it.
        expect(p.wide).toBeGreaterThan(1.9);
      });
      const last = placed.at(-1)!;
      expect(last.left + last.wide).toBeLessThan(width);
    }
  });
  it('a page has every line as long as the others', () => {
    for (const under of ['plain', 'eight'] as const)
      expect(new Set(HANS.map((l) => layOut(written(l), under, 'whole').width.toFixed(6))).size).toBe(1);
  });
});

describe('a tune played with the beat', () => {
  const gap = PACES[0];
  const beats = Array.from({ length: 16 }, (_, i) => (i + BAR) * gap);
  const play = (tune: Tune, change: (t: number, n: number, i: number) => [number, number] | null) =>
    starts(tune.beats).flatMap((b, i) => {
      const x = change(beats[b], tune.notes[i], i);
      return x ? [{ t: x[0], n: x[1] }] : [];
    });
  const judged = (tune: Tune, change: Parameters<typeof play>[1], how?: 'rhythm') =>
    judgeTune(play(tune, change), tune, beats[0], gap, how);
  it('is good when the notes are right and near their beats, on a slow phone too', () => {
    for (const tune of [CLAIR, HANS[0]])
      for (const late of [0, 0.08, 0.15]) {
        const r = judged(tune, (t, n, i) => [t + late + [0.1, -0.12, 0.05, 0.14][i % 4], n]);
        expect(r).toMatchObject({ good: true, order: true, kept: tune.notes.length });
        expect(r.notes.every((x) => x === true)).toBe(true);
      }
  });
  it('is not good with a third of the notes wrong, and shows which', () => {
    const r = judged(HANS[0], (t, n, i) => [t, i % 3 ? n : n + 2]);
    expect(r.good).toBe(false);
    expect(r.order).toBe(false);
    expect(r.notes.map((x) => x === true)).toEqual(HANS[0].notes.map((_, i) => i % 3 !== 0));
  });
  it('tells right notes out of time from wrong ones', () => {
    const r = judged(CLAIR, (_, n, i) => [beats[0] + i * gap * 1.45, n]);
    expect(r).toMatchObject({ good: false, order: true });
  });
  it('forgives one note in four left out, not half of them', () => {
    expect(judged(HANS[0], (t, n, i) => (i % 5 === 4 ? null : [t, n])).good).toBe(true);
    const half = judged(HANS[0], (t, n, i) => (i % 2 ? null : [t, n]));
    expect(half.good).toBe(false);
    expect(half.notes[1]).toBeUndefined();
  });
  it('on the drum only the lengths count: a tap on every beat is not the tune', () => {
    expect(judged(CLAIR, (t) => [t, 0], 'rhythm').good).toBe(true);
    const each = beats.map((t) => ({ t, n: 0 }));
    expect(judgeTune(each, CLAIR, beats[0], gap, 'rhythm').good).toBe(false);
    expect(judgeTune([], CLAIR, beats[0], gap, 'rhythm').good).toBe(false);
  });
  it('goes by to a tick of four, the first stronger, and no slower than fifty a minute', () => {
    const { notes, at, length } = ticks(16, BAR, gap);
    const heard = notes.filter((n) => n.volume);
    expect(heard).toHaveLength(20);
    expect(at[0]).toBe(-4);
    expect(length).toBeCloseTo(20 * gap);
    expect(heard.filter((n) => midi(n.note) === midi(tone(84)))).toHaveLength(5);
    expect(PACES.map((g) => Math.round(60 / g))).toEqual([72, 60, 50]);
  });
});
