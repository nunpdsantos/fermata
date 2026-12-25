/**
 * Exercises made fresh each time, pure: rhythms, notes to name, lines and tunes
 * to read. Everything is drawn from what a step is about and what came before
 * it, and drawn again until it is good to play: make.test.ts holds thousands of
 * them against the rules written here. Notes are half steps from the lesson's C.
 */
import { exact, starts } from '../lesson/pulse';
import { signed } from '../lesson/spelling';
import { THIRD, type Sound, type Tune } from '../lesson/staff';
import type { Span } from '../lesson/highLow';
import type { ReadStep, RhythmStep } from './skills';

export type Random = () => number;
/** The same number gives the same exercises (mulberry32). */
export function seeded(seed: number): Random {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
/** The same note in any octave. */
export const pc = (n: number) => ((n % 12) + 12) % 12;
export const one = <T>(list: readonly T[], rnd: Random): T => list[Math.floor(rnd() * list.length)];
export function shuffled<T>(list: readonly T[], rnd: Random): T[] {
  const all = [...list];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}
/** Drawn again until it keeps the rules. */
export function until<T>(make: () => T, good: (x: T) => boolean): T {
  let x = make();
  for (let i = 0; i < 3000 && !good(x); i++) x = make();
  return x;
}
/** So many of them, no two alike; `make` is told which one it is. */
export function several<X>(count: number, make: (i: number) => X): X[] {
  const all: X[] = [];
  const said = new Set<string>();
  for (let i = 0; i < count; i++) {
    const x = until(
      () => make(i),
      (y) => !said.has(JSON.stringify(y)),
    );
    said.add(JSON.stringify(x));
    all.push(x);
  }
  return all;
}

// ---- Rhythm. ----

/** Notes that belong together, by their beats; below nought, a rest. */
export type Cell = readonly number[];
interface Figures {
  bar: number;
  unit?: number;
  /** What the step is about: in every one of its rhythms. */
  fresh: readonly Cell[];
  known: readonly Cell[];
}
const T: Cell = [THIRD, THIRD, THIRD];
const FOUR: Cell = [0.25, 0.25, 0.25, 0.25];
/** What each step's rhythms are made of; where there are two kinds, they take turns. */
export const FIGURES: Record<RhythmStep, readonly Figures[]> = {
  long: [{ bar: 4, fresh: [[2], [4]], known: [[1], [1]] }],
  rests: [{ bar: 4, fresh: [[-1], [-1], [-2]], known: [[1], [1], [2]] }],
  eighths: [{ bar: 4, fresh: [[0.5, 0.5]], known: [[1], [1], [2]] }],
  three: [{ bar: 3, fresh: [[3], [2]], known: [[1], [1], [0.5, 0.5]] }],
  dot: [
    { bar: 4, fresh: [[1.5, 0.5]], known: [[1], [2], [0.5, 0.5]] },
    { bar: 3, fresh: [[1.5, 0.5]], known: [[1], [2]] },
  ],
  sixteenths: [
    { bar: 4, fresh: [FOUR, [0.5, 0.25, 0.25], [0.25, 0.25, 0.5]], known: [[1], [1], [0.5, 0.5]] },
  ],
  off: [
    {
      bar: 4,
      fresh: [
        [0.75, 0.25],
        [0.5, 1, 0.5],
        [-0.5, 0.5],
      ],
      known: [[1], [1], [0.5, 0.5]],
    },
  ],
  triplets: [
    { bar: 4, fresh: [T], known: [[1], [1], [2]] },
    {
      bar: 3,
      unit: 1.5,
      fresh: [
        [0.5, 0.5, 0.5],
        [1, 0.5],
      ],
      known: [[1.5], [1.5], [3]],
    },
  ],
};
const long = (cell: Cell) => exact(cell.reduce((a, b) => a + Math.abs(b), 0));
/** A cell as long as the bar begins it, one of two beats in a bar of four begins its first or its second half, and so on. */
const fits = (cell: Cell, at: number, { bar, unit = 1 }: Figures) =>
  at + long(cell) <= bar && (long(cell) <= unit || bar === 3 || at % long(cell) === 0);
const same = (a: Cell, b: Cell) => a.join() === b.join();

const tuneOf = (beats: Cell, { bar, unit }: Pick<Figures, 'bar' | 'unit'>): Tune<Sound> => ({
  notes: beats.map((b) => (b < 0 ? null : 4)),
  beats: beats.map(Math.abs),
  bar,
  ...(unit && { unit }),
});
/** The beats on which something is struck. */
export const onsets = ({ notes, beats }: Tune<Sound>) => starts(beats).filter((_, i) => notes[i] !== null);
/** One rhythm of so many bars; `plain`: it may do without what the step is about. */
export function rhythm(figures: Figures, bars: number, rnd: Random, plain = false): Tune<Sound> {
  const { bar, fresh, known, unit = 1 } = figures;
  const make = () => {
    const cells: Cell[] = [];
    for (let b = 0; b < bars; b++)
      for (let at = 0; at < bar; at = exact(at + long(cells.at(-1)!)))
        cells.push(
          one(
            [...(rnd() < 0.5 ? fresh : known), ...known].filter((c) => fits(c, at, figures)),
            rnd,
          ),
        );
    return cells;
  };
  const good = (cells: Cell[]) => {
    const all = cells.flat();
    const kinds = new Set(cells.map((c) => c.join()));
    return (
      (plain || cells.some((c) => fresh.some((f) => same(f, c)))) &&
      // It begins with a note, and comes to rest on one that lasts.
      all[0] > 0 &&
      (all.at(-1)! >= unit || (bars === 1 && Math.abs(all.at(-1)!) >= 1)) &&
      all.every((x, i) => !(x < 0 && all[i + 1] < 0)) &&
      kinds.size > 1 &&
      all.filter((x) => x > 0).length >= bars + 1 &&
      all.length <= bars * 7
    );
  };
  return tuneOf(until(make, good).flat(), figures);
}
const turnOf = (step: RhythmStep, i: number) => FIGURES[step][i % FIGURES[step].length];

/** The rhythms to tap: two bars each. */
export const taps = (step: RhythmStep, rnd: Random, count = 3): Tune<Sound>[] =>
  several(count, (i) => rhythm(turnOf(step, i), 2, rnd));

/** Two bars to tell apart by ear, and which of them is heard: something is struck in one where it is not in the other. */
export function pairs(step: RhythmStep, rnd: Random, count = 4) {
  const right = shuffled(
    Array.from({ length: count }, (_, i) => (i % 2) as 0 | 1),
    rnd,
  );
  return several(count, (i) => {
    const figures = turnOf(step, i);
    const [a, b] = until(
      () => {
        const both = [rhythm(figures, 1, rnd), rhythm(figures, 1, rnd, rnd() < 0.5)] as const;
        return rnd() < 0.5 ? both : ([both[1], both[0]] as const);
      },
      ([a, b]) => {
        const [x, y] = [onsets(a), onsets(b)];
        const apart = [...x.filter((n) => !y.includes(n)), ...y.filter((n) => !x.includes(n))].length;
        return apart > 0 && apart < 4;
      },
    );
    return { from: [a, b] as const, right: right[i] };
  });
}

/** A line with one part hidden, and what it could be. */
export interface Gap {
  /** The figures in order, the hidden ones together. */
  cells: readonly Cell[];
  gap: number;
  options: readonly Cell[];
  bar: number;
  unit?: number;
  /** Only the ear tells: every answer would fill the bar. */
  byEar: boolean;
}
/** Single figures, one of which fills the bar: counting is enough. */
const COUNTED: Partial<Record<RhythmStep, readonly Cell[]>> = {
  long: [[1], [2], [4]],
  rests: [[-1], [-2], [-4]],
  three: [[1], [2], [3]],
  dot: [[0.5], [1], [1.5], [2]],
};
/** Whole beats that sound different, of which three are offered. */
const HEARD: Partial<Record<RhythmStep, readonly { bar: number; unit?: number; from: readonly Cell[] }[]>> = {
  eighths: [{ bar: 4, from: [[1], [0.5, 0.5], [-1]] }],
  sixteenths: [{ bar: 4, from: [[0.5, 0.5], FOUR, [0.5, 0.25, 0.25], [0.25, 0.25, 0.5]] }],
  off: [{ bar: 4, from: [[0.5, 0.5], [0.75, 0.25], [-0.5, 0.5], [1]] }],
  triplets: [
    { bar: 4, from: [[1], [0.5, 0.5], T] },
    { bar: 3, unit: 1.5, from: [[1.5], [1, 0.5], [0.5, 0.5, 0.5]] },
  ],
};
export function gaps(step: RhythmStep, rnd: Random, count = 4): Gap[] {
  const options = COUNTED[step];
  if (options) {
    // Each answer comes round before any comes again.
    const asked = shuffled(options, rnd);
    return several(count, (i) => {
      const want = asked[i % asked.length];
      const { bar, fresh, known } = turnOf(step, step === 'dot' ? 0 : i);
      const from = [...fresh, ...known].flat().map((b) => [b]);
      const cells = until(
        () => {
          const all: Cell[] = [];
          const make = [want, ...shuffled(from, rnd)];
          let left = bar;
          for (const c of make)
            if (long(c) <= left) {
              all.push(c);
              left = exact(left - long(c));
            }
          return shuffled(all, rnd);
        },
        (all) => {
          const at = starts(all.map(long));
          return (
            long(all.map(long)) === bar &&
            all.filter((c) => c[0] < 0).length <= 1 &&
            // Nothing of a beat or more begins off the beat, and two beats begin with one that counts.
            all.every((c, k) => (long(c) >= 1 ? at[k] % 1 === 0 : true)) &&
            all.every((c, k) => long(c) !== 2 || bar === 3 || at[k] % 2 === 0 || step === 'dot')
          );
        },
      );
      return {
        cells,
        gap: cells.findIndex((c) => same(c, want)),
        options: options.filter((c) => long(c) <= bar),
        bar,
        byEar: false,
      };
    });
  }
  return several(count, (i) => {
    const kinds = HEARD[step]!;
    const { bar, unit, from } = kinds[i % kinds.length];
    const want = from[(i + Math.floor(rnd() * 2)) % from.length];
    const cells = until(
      () => [one(from, rnd), ...shuffled([want, one(from, rnd), one(from, rnd)], rnd)],
      // Four beats of which no three are alike.
      (all) => all[0][0] > 0 && all.every((c) => all.filter((x) => same(x, c)).length < 3),
    );
    const others = shuffled(
      from.filter((c) => !same(c, want)),
      rnd,
    ).slice(0, 2);
    return {
      cells,
      gap: 1 + cells.slice(1).findIndex((c) => same(c, want)),
      options: from.filter((c) => same(c, want) || others.includes(c)),
      bar,
      ...(unit && { unit }),
      byEar: true,
    };
  });
}

/** How long is this: one figure, or a few together. */
export interface Value {
  show: Cell;
  unit?: number;
  /** Counted in beats, or in 6/8 in eighth notes. */
  inEighths?: boolean;
  options: readonly number[];
  right: number;
}
/** Figures by themselves and together, and the lengths the answers are taken from. */
const VALUES: Record<RhythmStep, { alone: readonly number[]; sums: readonly Cell[]; from: readonly number[] }> = {
  long: { alone: [1, 2, 4], sums: [[2, 1], [2, 2], [1, 2, 1], [1, 1], [4, 1]], from: [1, 2, 3, 4, 5] },
  rests: { alone: [-1, -2, -4], sums: [[1, -1], [2, -2], [2, -1], [1, -1, 1]], from: [1, 2, 3, 4, 5] },
  eighths: { alone: [0.5, 1, 2], sums: [[0.5, 0.5], [1, 0.5, 0.5], [0.5, 0.5, 2]], from: [0.5, 1, 1.5, 2, 3] },
  three: { alone: [3, 2, 1], sums: [[3, 1], [2, 1], [3, 3], [3, 2]], from: [1, 2, 3, 4, 5, 6] },
  dot: { alone: [1.5, 3, 0.5], sums: [[1.5, 0.5], [1.5, 0.5, 1], [1, 1.5]], from: [0.5, 1, 1.5, 2, 2.5, 3] },
  sixteenths: {
    alone: [0.25, 0.5, 1],
    sums: [[0.25, 0.25], [0.5, 0.25, 0.25], FOUR, [1, ...FOUR]],
    from: [0.25, 0.5, 1, 1.5, 2],
  },
  off: {
    alone: [0.75, 0.5, 0.25],
    sums: [[0.75, 0.25], [0.5, 1, 0.5], [0.75, 0.25, 1]],
    from: [0.25, 0.5, 0.75, 1, 1.5, 2],
  },
  triplets: { alone: [], sums: [T, [1, ...T], [...T, ...T], [0.5, 0.5]], from: [0.5, 1, 1.5, 2, 3] },
}; // prettier-ignore
/** The four lengths nearest the right one, in order. */
const near = (right: number, from: readonly number[]) =>
  [...from]
    .sort((a, b) => Math.abs(a - right) - Math.abs(b - right) || a - b)
    .slice(0, 4)
    .sort((a, b) => a - b);
export function values(step: RhythmStep, rnd: Random): Value[] {
  const { alone, sums, from } = VALUES[step];
  const card = (show: Cell): Value => ({ show, options: near(long(show), from), right: long(show) });
  const together = shuffled(sums, rnd).slice(0, 2);
  if (step !== 'triplets') return [...shuffled(alone, rnd).map((b) => card([b])), ...together.map(card)];
  const inSix = shuffled<Cell>([[1.5], [1], [3], [1, 0.5]], rnd).slice(0, 3);
  return [
    ...together.map(card),
    ...inSix.map((show) => ({
      show,
      unit: 1.5,
      inEighths: true,
      options: near(long(show) * 2, [1, 2, 3, 4, 6]),
      right: long(show) * 2,
    })),
  ];
}
/** What a step is about, heard before anything is asked: two bars. */
export const HEAR: Record<RhythmStep, readonly Tune<Sound>[]> = {
  long: [tuneOf([1, 1, 2, 4], { bar: 4 })],
  rests: [tuneOf([1, -1, 1, -1, 2, -2], { bar: 4 })],
  eighths: [tuneOf([1, 1, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 2], { bar: 4 })],
  three: [tuneOf([1, 1, 1, 2, 1, 3], { bar: 3 })],
  dot: [tuneOf([1, 0.5, 0.5, 2, 1.5, 0.5, 2], { bar: 4 })],
  sixteenths: [tuneOf([1, 0.5, 0.5, ...FOUR, 1, ...FOUR, 1, 2], { bar: 4 })],
  off: [tuneOf([1, 0.75, 0.25, 1, 1, 0.5, 1, 0.5, 2], { bar: 4 })],
  triplets: [tuneOf([1, 0.5, 0.5, ...T, 1, ...T, 1, 2], { bar: 4 })],
};

// ---- Reading. ----

/** Where a step's notes are: what there is, what is new in it, and what of the instrument has to be in view. */
export interface Notes {
  pool: readonly number[];
  fresh: readonly number[];
  span?: Span;
  signature?: number;
  bass?: boolean;
  /** The note a tune comes home to; a line only ends well there. */
  home: number;
  /** How far one note may be from the one before, in notes of the pool. */
  leap: number;
}
const WHITE = [0, 2, 4, 5, 7, 9, 11];
export const major = (home: number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((n) => WHITE.includes(pc(n - home)));
const key = (signature: number, home: number, from: number): Notes => {
  const pool = major(home, from, from + 12);
  return {
    pool,
    fresh: pool.filter((n) => signed(signature).includes(pc(n))),
    span: { under: -from, over: from + 12 },
    signature,
    home,
    leap: 2,
  };
};
export const OCTAVE = major(0, 0, 12);
export const NOTES: Record<ReadStep, readonly Notes[]> = {
  five: [{ pool: [0, 2, 4, 5, 7], fresh: [2, 4, 5], home: 0, leap: 1 }],
  octave: [{ pool: OCTAVE, fresh: [9, 11, 12], home: 0, leap: 1 }],
  skips: [{ pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 4 }],
  black: [{ pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 2 }],
  far: [
    {
      pool: major(0, 12, 24),
      fresh: [17, 19, 21, 23, 24],
      span: { under: -12, over: 24 },
      home: 12,
      leap: 2,
    },
    { pool: major(0, -5, 7), fresh: [-5, -3, -1], span: { under: 5, over: 7 }, home: 0, leap: 2 },
  ],
  bass: [
    { pool: OCTAVE, fresh: [0, 5, 7, 9, 12], bass: true, home: 0, leap: 2 },
    {
      pool: major(0, -5, 7),
      fresh: [-5, -3, -1, 0],
      span: { under: 5, over: 7 },
      bass: true,
      home: 0,
      leap: 2,
    },
  ],
  keys: [key(1, 7, 2), key(-1, 5, 0), key(2, 2, 2), key(-2, 10, 5)],
  sight: [{ pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 3 }, key(1, 7, 2), key(-1, 5, 0)],
};
/** One of a step's kinds after another, beginning with any of them. */
const kindsOf = (step: ReadStep, rnd: Random) => {
  const from = Math.floor(rnd() * NOTES[step].length);
  return (i: number) => NOTES[step][(from + i) % NOTES[step].length];
};

/** A line as the learner is given it. */
export type Line = Pick<Tune, 'notes' | 'flats' | 'signature' | 'bass' | 'span'>;
export const dress = ({ signature, bass, span }: Notes) => ({
  ...(signature && { signature }),
  ...(bass && { bass }),
  ...(span && { span }),
});
/** What a black key is called in a key: the flats of its signature. */
export const flatsOf = (signature = 0) => (signature < 0 ? signed(signature) : undefined);

const chord = ({ home }: Notes) => [0, 4, 7].map((n) => pc(home + n));
/** From one note to the next: mostly a step, now and then the same or a skip. */
export function walk(count: number, { pool, leap }: Notes, skips: number, rnd: Random): number[] {
  let at = Math.floor(rnd() * pool.length);
  return Array.from({ length: count }, (_, i) => {
    if (i) {
      const by = rnd() < skips ? 2 + Math.floor(rnd() * (leap - 1)) : rnd() < 0.12 ? 0 : 1;
      const way = rnd() < 0.5 ? -1 : 1;
      at = at + by * way >= 0 && at + by * way < pool.length ? at + by * way : at - by * way;
      at = Math.max(0, Math.min(pool.length - 1, at));
    }
    return pool[at];
  });
}
/**
 * Is it good to sing? Never three the same, nor two in turns; a wide leap turns
 * back, and none is a tritone; it does not only run one way, and it comes home
 * from the note beside home, or from its fifth.
 */
export function sings(notes: readonly number[], { pool, home, leap }: Notes): boolean {
  const at = notes.map((n) => pool.indexOf(n));
  const by = at.slice(1).map((x, i) => x - at[i]);
  return (
    by.every((d) => Math.abs(d) <= leap) &&
    by.every((d, i) => d || by[i + 1] !== 0) &&
    by.every((d, i) => Math.abs(d) < 3 || i + 1 === by.length || by[i + 1] * d <= 0) &&
    by.every((d, i) => !d || i + 5 > by.length || by.slice(i, i + 5).some((x) => x * d <= 0)) &&
    new Set(notes).size >= Math.min(4, pool.length) &&
    notes.every((n, i) => n !== notes[i + 2] || notes[i + 1] !== notes[i + 3] || n === notes[i + 1]) &&
    notes.every((n, i) => !i || Math.abs(n - notes[i - 1]) !== 6) &&
    pc(notes.at(-1)! - home) === 0 &&
    (Math.abs(by.at(-1)!) === 1 || pc(notes.at(-2)! - home) === 7)
  );
}
/** Eight notes to find one by one. */
export function line(step: ReadStep, rnd: Random, i = 0): Line {
  const kind = kindsOf(step, rnd)(i);
  if (step === 'black') return withBlack(rnd);
  const notes = until(
    () => walk(8, kind, step === 'skips' ? 0.6 : kind.leap > 1 ? 0.25 : 0, rnd),
    (all) =>
      sings(all, kind) &&
      new Set(all.filter((n) => kind.fresh.includes(n))).size >= Math.min(2, kind.fresh.length) &&
      (step !== 'skips' || all.slice(1).filter((n, k) => Math.abs(n - all[k]) > 2).length >= 3),
  );
  return { notes, ...dress(kind), ...(flatsOf(kind.signature) && { flats: flatsOf(kind.signature) }) };
}
/** Black keys that lead by a half step to the note after them: sharps up, flats down. */
const LEAD = { up: [1, 6, 8], down: [3, 8, 10] } as const;
function withBlack(rnd: Random, count = 8): Line {
  const up = rnd() < 0.5;
  const [kind] = NOTES.black;
  const leads: readonly number[] = up ? LEAD.up : LEAD.down;
  const notes = until(
    () => {
      const all = walk(count, kind, 0.2, rnd);
      return all.map((n, i) => {
        const to = all[i + 1];
        const black = to === undefined ? n : to + (up ? -1 : 1);
        return i > 0 && leads.includes(black) && Math.abs(all[i - 1] - black) < 5 && rnd() < 0.8 ? black : n;
      });
    },
    (all) => {
      const black = all.filter((n) => !OCTAVE.includes(n));
      return (
        black.length >= 2 &&
        black.length <= 3 &&
        // Each goes where it leads, and nothing is said three times.
        all.every((n, i) => OCTAVE.includes(n) || all[i + 1] === n + (up ? 1 : -1)) &&
        all.every((n, i) => n !== all[i + 1] || n !== all[i + 2]) &&
        all.every((n, i) => i === 0 || Math.abs(n - all[i - 1]) <= 5) &&
        new Set(all).size >= 5 &&
        [0, 12].includes(all.at(-1)!) &&
        all.at(-2) !== all.at(-1)
      );
    },
  );
  return { notes, ...(up ? {} : { flats: LEAD.down }) };
}

/** Bars a tune is written in, and how it ends. */
export const EASY: Record<number, { bars: readonly Cell[]; ends: readonly Cell[] }> = {
  4: { bars: [[1, 1, 1, 1], [1, 1, 2], [2, 1, 1], [2, 2]], ends: [[4], [1, 1, 2]] },
  3: { bars: [[1, 1, 1], [2, 1]], ends: [[3]] },
}; // prettier-ignore
export const FULL: typeof EASY = {
  4: {
    bars: [
      [1, 1, 1, 1], [1, 1, 2], [0.5, 0.5, 1, 1, 1], [1, 1, 0.5, 0.5, 1], [1.5, 0.5, 1, 1], [1.5, 0.5, 2], [1, 0.5, 0.5, 2],
    ],
    ends: [[4], [1, 1, 2]],
  },
  3: { bars: [[1, 1, 1], [2, 1], [1, 0.5, 0.5, 1], [1.5, 0.5, 1]], ends: [[3]] },
}; // prettier-ignore
/** The tunes to read as they go by: four bars that ask, and answer. */
export function tunes(step: ReadStep, rnd: Random, count = 2): Tune[] {
  const kind = kindsOf(step, rnd);
  return several(count, (i) => {
    const bar = step === 'sight' && rnd() < 0.4 ? 3 : 4;
    const { bars, ends } = (step === 'sight' ? FULL : EASY)[bar];
    const how = kind(i);
    const { notes, beats } = until(
      () => {
        const first = one(bars, rnd);
        // The third bar often says the first one's rhythm again.
        const all = [first, one(bars, rnd), rnd() < 0.6 ? first : one(bars, rnd), one(ends, rnd)];
        const beats = all.flat();
        const black = step === 'black' ? withBlack(rnd, beats.length) : null;
        return { all, beats, notes: black ?? walk(beats.length, how, how.leap > 1 ? 0.22 : 0, rnd) };
      },
      ({ all, beats, notes }) => {
        const line = Array.isArray(notes) ? (notes as number[]) : (notes as Line).notes;
        const half = all[0].length + all[1].length - 1;
        return (
          beats.length >= (step === 'sight' ? 10 : 8) &&
          beats.length <= 15 &&
          (step === 'black' || sings(line, how)) &&
          chord(how).includes(pc(line[0])) &&
          // Half-way it is not home yet.
          pc(line[half] - how.home) !== 0 &&
          (step === 'black' || line.some((n) => how.fresh.includes(n)))
        );
      },
    );
    const played = Array.isArray(notes) ? { notes: notes as number[] } : (notes as Line);
    return {
      ...dress(how),
      ...(flatsOf(how.signature) && { flats: flatsOf(how.signature) }),
      ...played,
      beats,
      bar,
    };
  });
}
/** One note to name, and the names to choose from; or one to find among some. */
export interface Named {
  note: number;
  from: readonly number[];
  flats?: readonly number[];
  signature?: number;
  bass?: boolean;
}
/** Notes one after another, the new ones more often, never the same twice running; with their neighbours, no name twice. */
export function names(step: ReadStep, rnd: Random, count: number, inOrder: boolean): Named[] {
  const kind = kindsOf(step, rnd);
  let last: number | undefined;
  return Array.from({ length: count }, (_, i) => {
    const { pool, fresh, bass, signature } = kind(i);
    const black = step === 'black' && i % 3 !== 2;
    const sharp = rnd() < 0.5;
    const flats = black && !sharp ? LEAD.down : flatsOf(signature);
    const note: number = until(
      () => (black ? one(sharp ? LEAD.up : LEAD.down, rnd) : one(rnd() < 0.7 ? fresh : pool, rnd)),
      (n) => n !== last,
    );
    last = note;
    const all = [...pool, ...(black ? [note] : [])].filter((n) => n === note || pc(n) !== pc(note));
    // Two of the notes near it, not always one on each side: the middle name is not a safe guess.
    const nearest = all
      .filter((n) => n !== note)
      .sort((a, b) => Math.abs(a - note) - Math.abs(b - note))
      .slice(0, 4);
    // In a key, the plain note its sign is written on: is the signature remembered?
    const plain = signature && !WHITE.includes(pc(note)) ? [note + (signature < 0 ? 1 : -1)] : [];
    const kept = [note, ...plain];
    for (const n of shuffled(nearest, rnd))
      if (kept.length < 3 && !kept.some((k) => pc(k) === pc(n))) kept.push(n);
    return {
      note,
      from: inOrder ? kept.sort((a, b) => a - b) : shuffled(kept, rnd),
      ...(flats && { flats }),
      ...(signature && { signature }),
      ...(bass && { bass }),
    };
  });
}
/** Two notes: the same, a step apart, or a skip. */
export function ways(rnd: Random, count = 6): (readonly [number, number])[] {
  const by = shuffled([0, 1, 1, 2, 2, 3], rnd);
  return several(count, (i) => {
    const way = by[i % by.length] * (rnd() < 0.5 ? -1 : 1);
    const at = until(
      () => Math.floor(rnd() * OCTAVE.length),
      (x) => x + way >= 0 && x + way < OCTAVE.length,
    );
    return [OCTAVE[at], OCTAVE[at + way]] as const;
  });
}
