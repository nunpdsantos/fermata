import { describe, expect, it } from 'vitest';
import {
  BUNS,
  CELLS,
  CHORDS,
  counts,
  countsOf,
  CUCKOO,
  DANCE,
  DOTTED,
  EASY,
  FILL_REST,
  FILL_THREE,
  HARD,
  HOLE,
  HOLES,
  JOY,
  LASTS,
  LEAN,
  LENGTHS,
  MISSING,
  MIXED_UP,
  oompah,
  QUICK,
  SHARED,
  THREES,
  TURN,
  TWELVE,
  WALTZ,
  WALTZ_BAND,
} from '../lesson/keeping';
import { layOut, S } from '../lesson/layOut';
import { between, pulse, starts, sung, ticks, together } from '../lesson/pulse';
import { ASK, FIVE, judgeTune, lengthOf, PACES, turn, type Sound, type Tune } from '../lesson/staff';
import { midi } from '../music';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const LETTERS: Record<string, Sound> = { C: 0, D: 2, E: 4, F: 5, G: 7, r: null };
/** "E D C- | c c": letters, a dash for each beat after the first, small ones half as long, "r" a rest. */
const read = (line: string, bar?: number): Tune<Sound> => {
  const notes = line.split(/[\s|]+/).filter(Boolean);
  return {
    notes: notes.map((n) => LETTERS[n[0] === 'r' ? 'r' : n[0].toUpperCase()]),
    beats: notes.map((n) => (n[0] !== 'r' && n[0] === n[0].toLowerCase() ? 0.5 : n.length)),
    ...(bar && { bar }),
  };
};
const LINES = { SHARED, BUNS, HOLES, HOLE, WALTZ, TURN, LEAN, JOY, DANCE };

describe('the tunes', () => {
  // Letter by letter from the scores on Wikipedia, moved to C: "Hot Cross Buns" (en, the alternative one),
  // "Kuckuck, Kuckuck, ruft’s aus dem Wald" (de, the upper part, read by a program).
  it('are the ones they are said to be', () => {
    expect(BUNS).toEqual(read('E D C- | E D C- | c c c c d d d d | E D C-'));
    expect(CUCKOO).toEqual([
      read('G E r | G E r | D C D | C--', 3),
      read('D D E | F- D | E E F | G- E', 3),
      read('G- E | G- E | F E D | C--', 3),
    ]);
  });
  it('use only the five notes of Level 2', () => {
    for (const { notes } of Object.values(LINES))
      for (const n of notes) if (n !== null) expect(FIVE).toContain(n);
  });
  it('fill their bars, and no note is held over a bar line', () => {
    for (const [name, { notes, beats, bar = 4 }] of Object.entries(LINES)) {
      expect(notes, name).toHaveLength(beats.length);
      expect(sum(beats) % bar, name).toBe(0);
      starts(beats).forEach((from, i) =>
        expect(Math.floor(from / bar), name).toBe(Math.floor((from + beats[i] - 0.01) / bar)),
      );
    }
  });
  it('are danced to a chord with the tune’s note in it at the start of every bar', () => {
    expect(CHORDS).toHaveLength(lengthOf(DANCE) / 3);
    const from = starts(DANCE.beats);
    const inside = { C: [0, 4, 7], G7: [7, 11, 2, 5] };
    CHORDS.forEach((chord, bar) => {
      expect(inside[chord], `bar ${bar + 1}`).toContain(DANCE.notes[from.indexOf(bar * 3)]);
      const [bass, over] = WALTZ_BAND[chord];
      expect((bass + 24) % 12).toBe(inside[chord][0]);
      for (const n of over) expect(inside[chord]).toContain((n + 24) % 12);
    });
    // Bass and two chords in every bar, after the count, and nothing past the end.
    const { notes, length } = oompah(1, 3);
    expect(notes).toHaveLength(CHORDS.length * 5);
    expect(notes[0].at).toBe(3);
    expect(length).toBe(39);
    expect(Math.max(...notes.map((n) => n.at + n.duration))).toBeLessThan(length);
    // Under the tune, always.
    expect(Math.max(...notes.map((n) => midi(n.note)))).toBeLessThan(60);
  });
});

describe('what is asked', () => {
  /** More than one answer right each time through, and two not in turns. */
  const mixed = <T>(list: readonly T[], answer: (x: T) => unknown) => {
    for (let runs = 0; runs < 4; runs++) {
      const right = Array.from({ length: ASK }, (_, i) => answer(turn(list, runs, i)));
      expect(new Set(right).size).toBeGreaterThan(1);
    }
    if (new Set(list.map(answer)).size > 2) return;
    const first = Array.from({ length: ASK }, (_, i) => answer(turn(list, 0, i)));
    expect(first.slice(1).every((x, i) => x !== first[i])).toBe(false);
  };
  it('two rhythms to tell apart are not the same, and last as long', () => {
    for (const list of [QUICK, DOTTED, MIXED_UP]) {
      for (const { from } of list) {
        const [a, b] = from.map(({ notes, beats }) =>
          beats.map((n, i) => (notes[i] === null ? -n : n)).join(),
        );
        expect(a).not.toBe(b);
        expect(from.map(lengthOf)).toEqual([4, 4]);
      }
      mixed(list, (x) => x.right);
    }
    // What the second line asks: where are the quick ones, is one of them longer.
    for (const { from } of QUICK) expect(from.some((t) => t.beats.includes(0.5))).toBe(true);
    for (const { from } of DOTTED) expect(from.some((t) => t.beats.includes(1.5))).toBe(true);
  });
  it('a bar is filled by one length only', () => {
    for (const [list, bar, sizes] of [
      [FILL_REST, 4, [1, 2, 4]],
      [FILL_THREE, 3, [1, 2, 3]],
    ] as const) {
      for (const { bar: beats, gap } of list) {
        const others = sum(beats.filter((_, i) => i !== gap));
        expect(sizes.filter((n) => others + n === bar)).toEqual([beats[gap]]);
      }
      mixed(list, (x) => x.bar[x.gap]);
    }
  });
  it('three or four: as long to hear, and only the strong beats tell', () => {
    mixed(THREES, (n) => n);
    const [a, b] = ([3, 4] as const).map((group) => pulse({ beats: TWELVE, group }));
    expect((TWELVE % 3) + (TWELVE % 4)).toBe(0);
    expect(a.length).toBe(b.length);
    const strong = (s: typeof a) =>
      s.notes.flatMap((n, i) => (n.volume === 0.8 && midi(n.note) === 60 ? [s.at[i]] : []));
    expect([strong(a), strong(b)]).toEqual([
      [0, 3, 6, 9],
      [0, 4, 8],
    ]);
  });
  it('every length asked for is on a button, and the dot is asked about', () => {
    for (const n of LASTS) expect(LENGTHS).toContain(n);
    mixed(LASTS, (n) => n);
    expect(LASTS.slice(0, ASK).filter((n) => n % 1 || n === 3).length).toBeGreaterThan(1);
  });
  it('the echoes are bars of four, and the harder ones have a rest or a dot', () => {
    for (const t of [...EASY, ...HARD]) expect(lengthOf(t)).toBe(4);
    for (const t of HARD) expect(t.notes.includes(null) || t.beats.includes(1.5)).toBe(true);
    for (const t of EASY) expect(t.notes.includes(null) || t.beats.includes(1.5)).toBe(false);
  });
  it('the hidden beat is one of the three on the buttons', () => {
    for (const cell of CELLS) expect(sum(cell.map(Math.abs))).toBe(1);
    for (const { beats, gap } of MISSING) {
      expect(beats).toHaveLength(4);
      expect(CELLS[beats[gap]]).toBeDefined();
    }
    mixed(MISSING, (x) => x.beats[x.gap]);
  });
});

describe('counting', () => {
  it('says every beat once, the held and the silent ones in brackets', () => {
    expect(counts(SHARED, '&')).toEqual(['1', '2', '3', '&', '4', '&']);
    expect(counts(HOLE, '&')).toEqual(['1', '2', '3', '(4)', '1', '2', '3', '(4)']);
    expect(counts(TURN, '&')).toEqual(['1', '2', '3', '1', '2', '3']);
    expect(counts(LEAN, '&')).toEqual(['1 (2)', '&', '3 (4)']);
    expect(countsOf(LEAN, '&')).toEqual(counts(LEAN, '&'));
  });
  it('6/8 in eighth notes; four to a beat only where a beat begins', () => {
    const notes = [4, 4, 4, 4];
    expect(countsOf({ notes, beats: [1, 0.5, 0.5, 1], bar: 3, unit: 1.5 }, '&')).toEqual([
      '1 (2)',
      '3',
      '4',
      '5 (6)',
    ]);
    expect(countsOf({ notes: [...notes, 4], beats: [0.25, 0.25, 0.25, 0.25, 1] }, '&')).toEqual([
      '1',
      '',
      '',
      '',
      '2',
    ]);
  });
});

describe('on paper', () => {
  const written = ({ notes, beats }: Tune<Sound>) => notes.map((n, i) => ({ n, beats: beats[i] }));
  it('two that share a beat share a beam, and no others', () => {
    const beams = (t: Tune<Sound>) => layOut(written(t), 'plain').placed.map((p) => 'beam' in p && p.beam);
    expect(beams(SHARED)).toEqual([false, false, 'start', 'end', 'start', 'end']);
    expect(beams(LEAN)).toEqual([false, false, false]);
    for (const [a, b] of [[0, 1]]) {
      const { placed } = layOut(
        [
          { n: 0, beats: 0.5 },
          { n: 7, beats: 0.5 },
        ],
        'plain',
      );
      // The beam slopes, but both stems keep a fair length.
      for (const p of [placed[a], placed[b]]) expect(p.tip - p.at).toBeGreaterThanOrEqual(2.9);
    }
  });
  it('a bar line comes after three beats when there are three, and room for the time signature before them', () => {
    const { placed, clef } = layOut(written(WALTZ), 'plain', 'line', { bar: 3, meter: true });
    const from = starts(WALTZ.beats);
    expect(placed.map((p) => p.bar !== undefined)).toEqual(from.map((b) => b > 0 && b % 3 === 0));
    expect(placed[0].left - clef).toBeGreaterThan(2);
  });
  it('the wider a note, the longer it lasts', () => {
    const wide = (beats: number) =>
      layOut(
        [
          { n: 4, beats },
          { n: 4, beats },
        ],
        'plain',
        'sign',
      ).placed[0].wide;
    const lengths = [0.5, 1, 1.5, 2, 3, 4].map(wide);
    expect(lengths.map((x, i) => i === 0 || x >= lengths[i - 1] - 0.13)).toEqual(Array(6).fill(true));
  });
  it('a flag ends before the next note begins', () => {
    const { placed } = layOut(written({ notes: [4, 4, 4, 4], beats: [1.5, 0.5, 0.5, 0.5] }), 'plain', 'sign');
    const head = ({ left, wide }: (typeof placed)[number]) => (left + wide / 2) * S;
    // Its stem stands 5.9 to the right of the head's middle, the flag is 10.6 wide, the next head starts 6.4 before its own.
    expect(head(placed[2]) - 6.4).toBeGreaterThan(head(placed[1]) + 5.9 + 10.6);
  });
});

describe('played with the beat', () => {
  const gap = PACES[0];
  type Change = (t: number, n: number, i: number) => [number, number] | null;
  const judged = (tune: Tune<Sound>, change: Change, from = 4 * gap) =>
    judgeTune(
      starts(tune.beats).flatMap((b, i) => {
        const n = tune.notes[i];
        const x = n === null ? null : change(from + b * gap, n, i);
        return x ? [{ t: x[0], n: x[1] }] : [];
      }),
      tune,
      from,
      gap,
    );
  it('is good a little off the beat, the short notes too, and nothing is asked of a rest', () => {
    for (const tune of [BUNS, HOLES, WALTZ, JOY, DANCE, ...EASY, ...HARD])
      for (const late of [0, 0.08, 0.15]) {
        const r = judged(tune, (t, n, i) => [t + late + [0.06, -0.07, 0.03, 0.08][i % 4], n]);
        expect(r).toMatchObject({ good: true, order: true });
        expect(r.notes).toEqual(tune.notes.map((n) => (n === null ? undefined : true)));
      }
  });
  it('a tap on every beat is not a rhythm with short notes or silences in it', () => {
    for (const tune of [BUNS, HOLES, DANCE, ...EASY, ...HARD]) {
      const beats = Array.from({ length: lengthOf(tune) }, (_, i) => ({ t: (i + 4) * gap, n: 0 }));
      expect(judgeTune(beats, tune, 4 * gap, gap, 'rhythm').good).toBe(false);
    }
  });
  it('what the lesson teaches cannot be among the few notes let off', () => {
    const at = (b: number) => 4 * gap + b * gap;
    // Every eighth note between the beats left out; plain beats where the dot should be.
    for (const tune of [BUNS, JOY]) {
      const onBeats = starts(tune.beats).filter((b) => Number.isInteger(b));
      expect(
        judgeTune(
          onBeats.map((b) => ({ t: at(b), n: 0 })),
          tune,
          at(0),
          gap,
          'rhythm',
        ).good,
      ).toBe(false);
    }
    // One note played for another each time it comes.
    const wrong = judged(JOY, (t, n) => [t, n === JOY.notes[0] ? n + 1 : n]);
    expect(wrong.good).toBe(false);
    // One slip is still let off.
    expect(judged(JOY, (t, n, i) => [t, i === 3 ? n + 2 : n]).good).toBe(true);
  });
  it('shows what was played in a silence', () => {
    const { notes, beats } = HOLE;
    const all = starts(beats).map((b, i) => ({ t: (b + 4) * gap, n: notes[i] ?? 0 }));
    const r = judgeTune(all, HOLE, 4 * gap, gap, 'rhythm');
    expect(r.notes).toEqual(notes.map((n) => n !== null));
  });
  it('one good echo is not another', () => {
    const list = [...EASY, ...HARD];
    for (const a of list)
      for (const b of list) {
        const taps = starts(a.beats).flatMap((x, i) =>
          a.notes[i] === null ? [] : [{ t: x * gap + 4 * gap, n: 4 }],
        );
        expect(judgeTune(taps, b, 4 * gap, gap, 'rhythm').good, `${a.beats} for ${b.beats}`).toBe(a === b);
      }
  });
});

describe('several things at once', () => {
  it('come in order, and the screen hears of every half beat', () => {
    const s = together(ticks(8, 4, 1), between(8, 4, 1), sung(HOLE, 60, 1));
    expect(s.notes.map((n) => n.at)).toEqual([...s.notes.map((n) => n.at)].sort((a, b) => a - b));
    expect(between(8, 4, 1).at).toEqual(Array.from({ length: 12 }, (_, i) => i - 3.5));
    expect(between(8, 4, 1).notes.every((n) => n.volume === 0)).toBe(true);
    expect(s.length).toBe(12);
  });
  it('a rest is told to the screen and not heard', () => {
    const { notes, at } = sung(HOLE, 60);
    expect(at).toEqual(HOLE.notes.map((_, i) => i));
    expect(notes.map((n) => n.volume! > 0)).toEqual(HOLE.notes.map((n) => n !== null));
  });
  it('the count of three is stronger on every third', () => {
    const { notes } = ticks(6, 3, 1, 3);
    const loud = notes.filter((n) => n.volume).map((n) => n.volume! > 0.4);
    expect(loud).toEqual([true, false, false, true, false, false, true, false, false]);
  });
});
