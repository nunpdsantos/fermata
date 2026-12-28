/**
 * Exercises made fresh each time, pure: rhythms, notes to name, lines and tunes
 * to read. Everything is drawn from what a step is about and what came before
 * it, and drawn again until it is good to play: make.test.ts holds thousands of
 * them against the rules written here. Notes are half steps from the lesson's C.
 */
import { countedIn, exact, starts } from '../lesson/pulse';
import { signed } from '../lesson/spelling';
import { THIRD, type Clef, type OneClef, type Sound, type Tune } from '../lesson/staff';
import type { Span } from '../lesson/highLow';
import type { LineStep, RhythmStep } from './skills';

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
/** Drawn again until it keeps the rules: the hardest to find takes some hundreds of times, now and then three thousand. */
export function until<T>(make: () => T, good: (x: T) => boolean): T {
  let x = make();
  for (let i = 0; i < 30000 && !good(x); i++) x = make();
  return x;
}
/** So many of them, no two alike unless there are no more; `make` is told which one it is. */
export function several<X>(count: number, make: (i: number) => X): X[] {
  const all: X[] = [];
  const said = new Set<string>();
  for (let i = 0; i < count; i++) {
    let x = make(i);
    for (let k = 0; k < 400 && said.has(JSON.stringify(x)); k++) x = make(i);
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
  /** Bars to tap, when that is not two, and bars to tell apart, when it is not one. */
  taps?: number;
  told?: number;
  /** One note or two are tied to the one before. */
  tied?: boolean;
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
  mixed: [
    {
      bar: 4,
      fresh: [
        [0.25, 0.5, 0.25],
        [0.25, 0.75],
        [0.75, 0.25],
      ],
      known: [[1], [1], [0.5, 0.5]],
    },
  ],
  silent: [
    { bar: 4, fresh: [[-0.5, 0.5], [-0.5, 0.25, 0.25], [-1]], known: [[1], [1], [0.5, 0.5]] },
    {
      bar: 3,
      unit: 1.5,
      fresh: [
        [-0.5, 0.5, 0.5],
        [1, -0.5],
      ],
      known: [[1.5], [1.5], [0.5, 0.5, 0.5]],
    },
  ],
  compound: [
    {
      bar: 4.5,
      unit: 1.5,
      fresh: [
        [0.5, 0.5, 0.5],
        [1, 0.5],
        [0.5, 1],
      ],
      known: [[1.5], [1.5]],
    },
    {
      bar: 6,
      unit: 1.5,
      fresh: [
        [0.5, 0.5, 0.5],
        [1, 0.5],
        [0.5, 1],
      ],
      known: [[1.5], [1.5]],
      // A bar of 12/8 is as long as two of 6/8.
      taps: 1,
    },
  ],
  hands: [{ bar: 4, fresh: [[0.5, 0.5]], known: [[1], [1], [2]] }],
  quick: [
    {
      bar: 3,
      unit: 1.5,
      fresh: [
        [0.5, 0.25, 0.25, 0.5],
        [0.5, 0.5, 0.25, 0.25],
        [0.25, 0.25, 0.5, 0.5],
        [0.75, 0.25, 0.5],
      ],
      known: [[1.5], [1, 0.5], [0.5, 0.5, 0.5]],
    },
  ],
  halves: [
    { bar: 4, unit: 2, fresh: [[1, 1], [3, 1]], known: [[2], [2]], told: 2 },
    { bar: 6, unit: 2, fresh: [[1, 1], [4]], known: [[2], [2]] },
  ],
  small: [{ bar: 1.5, unit: 0.5, fresh: [[0.25, 0.25], [1]], known: [[0.5], [0.5]], taps: 4, told: 2 }],
  meters: [
    { bar: 1.5, unit: 0.5, fresh: [[0.25, 0.25], [1]], known: [[0.5], [0.5]], taps: 4, told: 2 },
    { bar: 6, unit: 3, fresh: [[1, 1, 1], [2, 1]], known: [[3], [3]] },
  ],
  both: [{ bar: 4, fresh: [[0.5, 0.5]], known: [[1], [1], [2]] }],
  ties: [{ bar: 4, fresh: [[0.5, 0.5]], known: [[1], [1], [2]], tied: true }],
  across: [
    {
      bar: 4,
      fresh: [
        [0.5, 1, 1, 0.5],
        [0.5, 1, 1, 1, 0.5],
        [0.25, 0.5, 0.5, 0.5, 0.25],
        [0.75, 0.75, 0.5],
      ],
      known: [[1], [1], [2], [0.5, 0.5]],
    },
  ],
  // Made bar by bar, from `METERS`.
  beat: [],
  bars: [],
}; // prettier-ignore
const long = (cell: Cell) => exact(cell.reduce((a, b) => a + Math.abs(b), 0));
/** A cell as long as the bar begins it, one of two beats in a bar of four begins its first or its second half, and so on. */
const fits = (cell: Cell, at: number, { bar, unit = 1 }: Figures) =>
  at + long(cell) <= bar && (long(cell) <= unit || bar === 3 * unit || at % long(cell) === 0);
const same = (a: Cell, b: Cell) => a.join() === b.join();

const tuneOf = (beats: Cell, { bar, unit, ties }: Pick<Tune, 'bar' | 'unit' | 'ties'>): Tune<Sound> => ({
  notes: beats.map((b) => (b < 0 ? null : 4)),
  beats: beats.map(Math.abs),
  bar,
  ...(unit && { unit }),
  ...(ties && { ties }),
});
/** The beats on which something is struck. */
export const onsets = ({ notes, beats, ties }: Tune<Sound>) =>
  starts(beats).filter((_, i) => notes[i] !== null && !ties?.includes(i));
/** Notes that can be tied to the one before: over a bar line, or from an eighth note into the middle of the bar. Elsewhere one longer note says the same. */
const tieable = (beats: Cell, bar: number) => {
  const at = starts(beats);
  return beats.flatMap((_, i) => {
    if (!i || i === beats.length - 1) return [];
    return at[i] % bar === 0 || (at[i] % 2 === 0 && beats[i - 1] === 0.5) ? [i] : [];
  });
};
/** One rhythm of so many bars; `plain`: it may do without what the step is about. */
export function rhythm(figures: Figures, bars: number, rnd: Random, plain = false): Tune<Sound> {
  const { bar, fresh, known, unit = 1, tied } = figures;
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
      all.length <= bars * 7 &&
      (!tied || tieable(all, bar).length > 0)
    );
  };
  const beats = until(make, good).flat();
  const ties = tied && shuffled(tieable(beats, bar), rnd).slice(0, bars > 1 && rnd() < 0.5 ? 2 : 1);
  return tuneOf(beats, {
    bar,
    unit: figures.unit,
    // No note is tied on both sides.
    ...(ties && { ties: ties.filter((i) => !ties.includes(i - 1)).sort((a, b) => a - b) }),
  });
}

/** Bars that take turns: how long each is, and what is felt in it. */
type Meter = Pick<Figures, 'bar' | 'unit'>;
const TWO: Meter = { bar: 2 };
const THREE: Meter = { bar: 3 };
const QUARTERS: Meter = { bar: 4 };
const SIX: Meter = { bar: 3, unit: 1.5 };
export type Changing = 'beat' | 'bars';
export const isChanging = (step: RhythmStep): step is Changing => step === 'beat' || step === 'bars';
export const METERS: Record<Changing, readonly (readonly Meter[])[]> = {
  // An eighth note lasts the same in both: it is what is felt that changes.
  beat: [[TWO, TWO, SIX, TWO], [SIX, SIX, TWO, SIX], [TWO, SIX, TWO, SIX]],
  bars: [[THREE, THREE, TWO, THREE], [THREE, TWO, THREE, TWO], [TWO, TWO, THREE, TWO], [QUARTERS, THREE, QUARTERS]],
}; // prettier-ignore
/** What each of them can hold. */
const HOLDS: Record<Changing, (meter: Meter) => readonly Cell[]> = {
  beat: ({ unit }) => (unit ? [[0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [1, 0.5], [1.5]] : [[0.5, 0.5], [0.5, 0.5], [1], [2]]),
  bars: () => [[1], [1], [0.5, 0.5], [2], [1.5, 0.5]],
}; // prettier-ignore
/** Bars one after another, each in its own metre: its time signature stands where it is not that of the bar before. */
export function changing(step: Changing, meters: readonly Meter[], rnd: Random): Tune<Sound> {
  const fill = ({ bar, unit }: Meter) => {
    const cells: Cell[] = [];
    for (let at = 0; at < bar; at = exact(at + long(cells.at(-1)!)))
      cells.push(
        one(
          HOLDS[step]({ bar, unit }).filter((c) => at + long(c) <= bar && (long(c) < 2 || bar === 3 || at % 2 === 0)),
          rnd,
        ),
      );
    return cells.flat();
  };
  const bars = until(
    () => meters.map(fill),
    (all) =>
      all.flat().length <= 16 &&
      all.at(-1)!.at(-1)! >= (meters.at(-1)!.unit ?? 1) &&
      all.every((bar, i) => bar.length > 1 || i === all.length - 1) &&
      all.every((bar, i) => bar.join() !== all[i + 1]?.join()) &&
      // Where the beat changes, the eighth notes that stay the same are heard on both sides.
      (step === 'bars' || all.every((bar, i) => i === all.length - 1 || bar.filter((b) => b === 0.5).length > 1)),
  );
  const at = starts(bars.map(long));
  const changes = meters.flatMap(({ bar, unit }, i) =>
    i && (bar !== meters[i - 1].bar || unit !== meters[i - 1].unit)
      ? [{ at: at[i], bar, ...(unit && { unit }) }]
      : [],
  );
  return { ...tuneOf(bars.flat(), meters[0]), changes };
} // prettier-ignore
/** Two bars of one metre, then two of another: which to which was it? */
const ORDERS: Record<Changing, readonly (readonly [Meter, Meter])[]> = {
  beat: [[TWO, SIX], [SIX, TWO], [THREE, SIX]],
  bars: [[TWO, THREE], [THREE, TWO], [THREE, QUARTERS]],
}; // prettier-ignore
export const orders = (step: Changing, rnd: Random, count = 4) => {
  const asked = [...shuffled([0, 1, 2], rnd), ...shuffled([0, 1, 2], rnd)];
  return several(count, (i) => {
    const [a, b] = ORDERS[step][asked[i]];
    return { tune: changing(step, [a, a, b, b], rnd), options: ORDERS[step], right: asked[i] };
  });
};
/** One bar whose time signature is to be told: the beats are there to count, and in 6/8 the beams go by threes. */
const ALONE: Record<Changing, readonly Meter[]> = { beat: [TWO, THREE, SIX], bars: [TWO, THREE, QUARTERS] };
export const metered = (step: Changing, rnd: Random, count = 5) => {
  const asked = [...shuffled([0, 1, 2], rnd), ...shuffled([0, 1, 2], rnd)];
  return several(count, (i) => {
    const meter = ALONE[step][asked[i]];
    const tune = until(
      () => changing(step, [meter], rnd),
      ({ beats }) => beats.length > 2,
    );
    return { tune, options: ALONE[step], right: asked[i] };
  });
};
const turnOf = (step: RhythmStep, i: number) => FIGURES[step][i % FIGURES[step].length];

/** The rhythms to tap: two bars each, or about as much. */
export const taps = (step: RhythmStep, rnd: Random, count = 3): Tune<Sound>[] =>
  several(count, (i) => {
    if (isChanging(step)) return changing(step, METERS[step][i % METERS[step].length], rnd);
    const figures = turnOf(step, i);
    return rhythm(figures, figures.taps ?? 2, rnd);
  });

/** Two rhythms to tell apart by ear, and which of them is heard: something is struck in one where it is not in the other. */
export function pairs(step: RhythmStep, rnd: Random, count = 4) {
  const right = shuffled(
    Array.from({ length: count }, (_, i) => (i % 2) as 0 | 1),
    rnd,
  );
  return several(count, (i) => {
    const figures = turnOf(step, i);
    const { told = 1 } = figures;
    const [a, b] = until(
      () => {
        const first = rhythm(figures, told, rnd);
        // The same without its tie: one note more is struck.
        const plain = figures.tied && rnd() < 0.6 ? { ...first, ties: undefined } : undefined;
        const both = [first, plain ?? rhythm(figures, told, rnd, rnd() < 0.5)] as const;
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
  mixed: [
    {
      bar: 4,
      from: [
        [0.5, 0.5],
        [0.25, 0.5, 0.25],
        [0.75, 0.25],
        [0.25, 0.75],
      ],
    },
  ],
  silent: [
    { bar: 4, from: [[-0.5, 0.5], [0.5, 0.5], [-1], [1]] },
    {
      bar: 3,
      unit: 1.5,
      from: [
        [-0.5, 0.5, 0.5],
        [0.5, 0.5, 0.5],
        [1, -0.5],
      ],
    },
  ],
  compound: [
    { bar: 4.5, unit: 1.5, from: [[1.5], [1, 0.5], [0.5, 1], [0.5, 0.5, 0.5]] },
    { bar: 6, unit: 1.5, from: [[1.5], [1, 0.5], [0.5, 1], [0.5, 0.5, 0.5]] },
  ],
  quick: [
    {
      bar: 3,
      unit: 1.5,
      from: [
        [0.5, 0.5, 0.5],
        [0.5, 0.25, 0.25, 0.5],
        [0.25, 0.25, 0.5, 0.5],
        [0.75, 0.25, 0.5],
      ],
    },
  ],
  halves: [
    { bar: 4, unit: 2, from: [[2], [1, 1], [0.5, 0.5, 1], [-2]] },
    { bar: 6, unit: 2, from: [[2], [1, 1], [0.5, 0.5, 1], [-2]] },
  ],
  small: [{ bar: 1.5, unit: 0.5, from: [[0.5], [0.25, 0.25], [-0.5]] }],
  meters: [
    { bar: 1.5, unit: 0.5, from: [[0.5], [0.25, 0.25], [-0.5]] },
    { bar: 6, unit: 3, from: [[3], [2, 1], [1, 2], [1, 1, 1]] },
  ],
  across: [
    {
      bar: 4,
      from: [
        [0.75, 0.75, 0.5],
        [0.25, 0.5, 0.5, 0.5, 0.25],
        [0.5, 1, 0.5],
        [1, 0.5, 0.5],
      ],
    },
  ],
};
export function gaps(step: RhythmStep, rnd: Random, count = 4): Gap[] {
  const options = COUNTED[step];
  if (!options && !HEARD[step]) return [];
  if (options) {
    // Each answer comes round before any comes again.
    const asked = shuffled(options, rnd);
    const turn = (i: number) => turnOf(step, step === 'dot' ? 0 : i);
    // Nobody begins with an empty bar: the note that fills it alone comes later.
    if (asked.length > 1 && long(asked[0]) === turn(0).bar) asked.push(asked.shift()!);
    return several(count, (i) => {
      const want = asked[i % asked.length];
      const { bar, fresh, known } = turn(i);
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
      () => {
        // Three beats to a bar: one of them; else two bars of two, or one of four.
        const more = Array.from({ length: bar === 3 * (unit ?? 1) ? 1 : 2 }, () => one(from, rnd));
        return [one(from, rnd), ...shuffled([want, ...more], rnd)];
      },
      // Of the beats no three are alike, and no silence comes after another.
      (all) =>
        all[0][0] > 0 &&
        all.every((c) => all.filter((x) => same(x, c)).length < 3) &&
        all.every((c, k) => !k || c[0] > 0 || all[k - 1].at(-1)! > 0),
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
  /** Beats in a bar, where the time signature says which note is one. */
  bar?: number;
  options: readonly number[];
  right: number;
  /** Each is tied to the one before. */
  tied?: boolean;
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
  mixed: {
    alone: [0.25, 0.75, 0.5],
    sums: [[0.25, 0.5, 0.25], [0.25, 0.75], [0.75, 0.25, 1], [0.5, 0.25]],
    from: [0.25, 0.5, 0.75, 1, 1.5, 2],
  },
  silent: {
    alone: [-0.5, -1, 0.5],
    sums: [[-0.5, 0.5], [-0.5, 0.25, 0.25], [1, -0.5, 0.5], [0.5, -0.5, 1]],
    from: [0.25, 0.5, 1, 1.5, 2, 3],
  },
  compound: { alone: [], sums: [[1.5, 1.5], [1, 0.5, 1.5], [0.5, 0.5, 0.5], [1.5, 0.5], [3, 1.5], [0.5, 1], [3]], from: [1, 2, 3, 4, 6, 9] },
  hands: { alone: [], sums: [], from: [] },
  both: { alone: [], sums: [], from: [] },
  beat: { alone: [], sums: [], from: [] },
  bars: { alone: [], sums: [], from: [] },
  ties: { alone: [], sums: [[1, 0.5], [2, 0.5], [2, 1], [0.5, 1], [2, 2], [0.5, 0.5], [1, 2]], from: [0.5, 1, 1.5, 2, 2.5, 3, 4] },
  across: {
    alone: [],
    sums: [[0.5, 1, 0.5], [0.5, 1, 1, 0.5], [0.75, 0.75, 0.5], [0.25, 0.5, 0.25], [0.5, 1], [0.25, 0.5, 0.5, 0.5, 0.25]],
    from: [1, 1.5, 2, 2.5, 3, 4],
  },
  quick: {
    alone: [],
    sums: [[0.5, 0.25, 0.25], [0.5, 0.25, 0.25, 0.5], [0.25, 0.25], [1, 0.25, 0.25], [0.75, 0.25, 0.5], [0.25, 0.25, 0.5], [1.5, 0.5, 0.25, 0.25]],
    from: [1, 2, 3, 4, 5, 6],
  },
  halves: { alone: [2, 1, 4], sums: [[1, 1], [3, 1], [2, 4], [2, 1, 1], [4, 1, 1]], from: [0.5, 1, 1.5, 2, 3, 4] },
  small: { alone: [0.5, 1, 1.5], sums: [[0.25, 0.25], [1, 0.5], [0.5, 0.25, 0.25]], from: [1, 2, 3, 4, 6] },
  meters: { alone: [0.5, 1, 1.5], sums: [[0.25, 0.25], [1, 0.5], [0.5, 0.25, 0.25]], from: [1, 2, 3, 4, 6] },
}; // prettier-ignore
/** The four lengths nearest the right one, in order. */
const near = (right: number, from: readonly number[]) =>
  [...from]
    .sort((a, b) => Math.abs(a - right) - Math.abs(b - right) || a - b)
    .slice(0, 4)
    .sort((a, b) => a - b);
/** In 6/8 and its like, how many eighth notes. */
const inEighths = (show: Cell, from: readonly number[]): Value => ({
  show,
  unit: 1.5,
  inEighths: true,
  options: near(long(show) * 2, from),
  right: long(show) * 2,
});
export function values(step: RhythmStep, rnd: Random): Value[] {
  const { alone, sums, from } = VALUES[step];
  const card = (show: Cell): Value => ({ show, options: near(long(show), from), right: long(show) });
  const together = shuffled(sums, rnd).slice(0, 2);
  if (step === 'compound' || step === 'quick')
    return shuffled(sums, rnd)
      .slice(0, 5)
      .map((show) => inEighths(show, from));
  if (step === 'ties' || step === 'across')
    return shuffled(sums, rnd)
      .slice(0, 5)
      .map((show) => ({ ...card(show), ...(step === 'ties' && { tied: true }) }));
  if (step === 'halves' || step === 'meters' || step === 'small') {
    /** By what the lower number says: in 2/2 a half note is one beat. */
    const by = (show: Cell, bar: number, unit: number): Value => {
      const right = long(show) / countedIn(unit);
      return { show, unit, bar, options: near(right, from), right };
    };
    const in68 = shuffled<Cell>([[3], [2, 1], [1, 1, 1], [3, 1]], rnd).slice(0, 2);
    if (step === 'small')
      return shuffled([...alone.map((b) => [b]), ...together], rnd).map((show) => by(show, 1.5, 0.5));
    return step === 'halves'
      ? [...shuffled(alone, rnd).map((b) => by([b], 4, 2)), ...together.map((show) => by(show, 6, 2))]
      : [
          ...shuffled([...alone.map((b) => [b]), one(sums, rnd)], rnd).map((show) => by(show, 1.5, 0.5)),
          ...in68.map((show) => by(show, 6, 3)),
        ];
  }
  if (step !== 'triplets') return [...shuffled(alone, rnd).map((b) => card([b])), ...together.map(card)];
  const inSix = shuffled<Cell>([[1.5], [1], [3], [1, 0.5]], rnd).slice(0, 3);
  return [...together.map(card), ...inSix.map((show) => inEighths(show, [1, 2, 3, 4, 6]))];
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
  mixed: [tuneOf([1, 0.25, 0.5, 0.25, 1, 1, 0.25, 0.5, 0.25, 1, 2], { bar: 4 })],
  silent: [tuneOf([1, -0.5, 0.5, 1, 1, -0.5, 0.5, -0.5, 0.5, 2], { bar: 4 })],
  compound: [tuneOf([1.5, 0.5, 0.5, 0.5, 1, 0.5, 1.5, 1.5, 1.5], { bar: 4.5, unit: 1.5 })],
  hands: [tuneOf([1, 1, 0.5, 0.5, 1], { bar: 4 })],
  both: [tuneOf([1, 1, 0.5, 0.5, 1], { bar: 4 })],
  quick: [tuneOf([0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.5, 0.5, 0.25, 0.25, 0.5, 1.5], { bar: 3, unit: 1.5 })],
  halves: [tuneOf([2, 2, 2, 1, 1, 3, 1, 4], { bar: 4, unit: 2 })],
  small: [tuneOf([0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 1.5], { bar: 1.5, unit: 0.5 })],
  meters: [tuneOf([0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.5, 1, 0.5, 1.5], { bar: 1.5, unit: 0.5 })],
  ties: [tuneOf([1, 1, 1, 0.5, 0.5, 1, 1, 2], { bar: 4, ties: [5] })],
  across: [tuneOf([1, 1, 1, 1, 0.5, 1, 1, 1, 0.5, 4], { bar: 4 })],
  beat: [
    {
      ...tuneOf([1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 2], TWO),
      changes: [
        { at: 4, ...SIX },
        { at: 7, ...TWO },
      ],
    },
  ],
  bars: [
    {
      ...tuneOf([1, 1, 1, 0.5, 0.5, 1, 1, 1, 1, 1, 2], THREE),
      changes: [
        { at: 6, ...TWO },
        { at: 8, ...THREE },
      ],
    },
  ],
};

/** Two rhythms at the same time, one for each hand. */
export interface Hands {
  high: Tune<Sound>;
  low: Tune<Sound>;
}
/** Something under a tune: a steady rhythm of half and quarter notes, two bars. */
export const beneath = (rnd: Random): Tune<Sound> =>
  rhythm({ bar: 4, fresh: [[2]], known: [[1], [1]] }, 2, rnd);
const ABOVE: readonly Figures[] = [
  { bar: 4, fresh: [[0.5, 0.5]], known: [[1], [1], [2]] },
  { bar: 3, fresh: [[0.5, 0.5]], known: [[1], [1]] },
];
const BELOW: readonly Figures[] = [
  { bar: 4, fresh: [[2]], known: [[1], [4]] },
  { bar: 3, fresh: [[3], [2]], known: [[1]] },
];
/** Harder: both move, and in turn it is one hand or the other that has more to do; the last in 6/8. */
const MOVING: readonly Record<'high' | 'low', Figures>[] = [
  {
    high: { bar: 4, fresh: [[1.5, 0.5], [0.5, 1, 0.5]], known: [[1], [0.5, 0.5]] },
    low: { bar: 4, fresh: [[1]], known: [[1], [2]] },
  },
  {
    high: { bar: 4, fresh: [[2]], known: [[1], [1]] },
    low: { bar: 4, fresh: [[0.5, 0.5], [-0.5, 0.5]], known: [[1], [1]] },
  },
  {
    high: { bar: 3, unit: 1.5, fresh: [[0.5, 0.5, 0.5], [1, 0.5]], known: [[1.5]] },
    low: { bar: 3, unit: 1.5, fresh: [[1, 0.5], [1.5]], known: [[1.5]] },
  },
]; // prettier-ignore
/** Two bars: they begin together, and now and then each has a note where the other has none. */
export function twoHands(rnd: Random, count = 3, step: 'hands' | 'both' = 'hands'): Hands[] {
  if (step === 'both')
    return several(count, (i) => {
      const { high, low } = MOVING[i % MOVING.length];
      const [a, b] = until(
        () => [rhythm(high, 2, rnd, true), rhythm(low, 2, rnd, true)] as const,
        ([high, low]) => {
          const [x, y] = [onsets(high), onsets(low)];
          const [busy, calm] = i % MOVING.length === 1 ? [y, x] : [x, y];
          return (
            busy.filter((b) => !calm.includes(b)).length >= 2 &&
            calm.some((b) => !busy.includes(b)) &&
            calm.length >= 4 &&
            busy.length <= 11
          );
        },
      );
      return { high: a, low: b };
    });
  return several(count, (i) => {
    const kind = i === 1 ? 1 : 0;
    const [high, low] = until(
      () => [rhythm(ABOVE[kind], 2, rnd), rhythm(BELOW[kind], 2, rnd)] as const,
      ([high, low]) => {
        const [x, y] = [onsets(high), onsets(low)];
        return (
          x.filter((b) => !y.includes(b)).length >= 2 &&
          y.length >= 3 &&
          y.length <= 5 &&
          (i < 2 || y.some((b) => !x.includes(b)))
        );
      },
    );
    return { high, low };
  });
}

// ---- Reading. ----

/** Where a step's notes are: what there is, what is new in it, and what of the instrument has to be in view. */
export interface Notes {
  pool: readonly number[];
  fresh: readonly number[];
  span?: Span;
  signature?: number;
  clef?: Clef;
  /** The note a tune comes home to; a line only ends well there. */
  home: number;
  /** How far one note may be from the one before, in notes of the pool. */
  leap: number;
  /** A minor key: its seventh note is raised where it leads home; in the melodic one the sixth goes up with it. */
  dark?: boolean | 'melodic';
}
export const WHITE = [0, 2, 4, 5, 7, 9, 11];
export const major = (home: number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((n) => WHITE.includes(pc(n - home)));
export const key = (signature: number, home: number, from: number): Notes => {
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
/** A minor key, on the notes of the major one three half steps up. */
const dark = (signature: number, home: number, from: number): Notes => {
  const pool = major(home + 3, from, from + 12);
  return {
    pool,
    // The raised seventh, wherever it is within reach.
    fresh: [home - 1, home + 11].filter((n) => n >= from && n <= from + 12),
    span: { under: -from, over: from + 12 },
    ...(signature && { signature }),
    home,
    leap: 2,
    dark: true,
  };
};
export const OCTAVE = major(0, 0, 12);
/** From the bass clef to the treble: the F below middle C to the G above it, from the low C. */
const ACROSS: Span = { under: -5, over: 19 };
/** Round middle C: a bass note from F up, and a chord over it as far as B. */
const ON_TWO: Span = { under: 7, over: 11 };
export const NOTES: Record<LineStep, readonly Notes[]> = {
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
    { pool: OCTAVE, fresh: [0, 5, 7, 9, 12], clef: 'bass', home: 0, leap: 2 },
    {
      pool: major(0, -5, 7),
      fresh: [-5, -3, -1, 0],
      span: { under: 5, over: 7 },
      clef: 'bass',
      home: 0,
      leap: 2,
    },
  ],
  keys: [key(1, 7, 2), key(-1, 5, 0), key(2, 2, 2), key(-2, 10, 5)],
  sight: [{ pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 3 }, key(1, 7, 2), key(-1, 5, 0)],
  grand: [
    {
      pool: major(0, -7, 7),
      fresh: [-7, -5, -3, -1],
      span: { under: 7, over: 7 },
      clef: 'grand',
      home: 0,
      leap: 2,
    },
  ],
  dark: [dark(0, -3, -3), dark(1, 4, -1), dark(-1, 2, 0)],
  tenor: [
    { pool: OCTAVE, fresh: [5, 7, 9, 11, 12], clef: 'tenor', home: 0, leap: 2 },
    {
      pool: major(0, 5, 17),
      fresh: [12, 14, 16, 17],
      span: { under: -5, over: 17 },
      clef: 'tenor',
      home: 12,
      leap: 2,
    },
  ],
  turn: [
    { pool: major(0, 5, 14), fresh: [5, 7, 9, 11], span: ACROSS, clef: 'bass', home: 12, leap: 2 },
    { pool: major(0, 0, 9), fresh: [0, 2, 4, 5, 7], home: 0, leap: 2 },
  ],
  signs: [key(3, 9, 2), key(-3, 3, 3), dark(-3, 0, 0)],
  alto: [
    {
      pool: major(0, 5, 17),
      fresh: [7, 9, 11, 12, 14, 16],
      span: { under: -5, over: 17 },
      clef: 'alto',
      home: 12,
      leap: 2,
    },
    {
      pool: major(0, 7, 19),
      fresh: [12, 14, 16, 17, 19],
      span: { under: -7, over: 19 },
      clef: 'alto',
      home: 12,
      leap: 2,
    },
  ],
  voices: [{ pool: major(0, 0, 14), fresh: OCTAVE, span: { over: 14 }, home: 0, leap: 2 }],
  long: [{ pool: OCTAVE, fresh: OCTAVE, home: 0, leap: 3 }, key(1, 7, 2), key(-1, 5, 0)],
  four: [key(4, 4, 4), key(-4, 8, 3), dark(-4, 5, 0)],
  clefs: [
    { pool: OCTAVE, fresh: [0, 5, 7, 9, 12], clef: 'bass', home: 0, leap: 2 },
    { pool: major(0, 7, 19), fresh: [9, 12, 14, 16], span: ACROSS, clef: 'alto', home: 12, leap: 2 },
    { pool: major(0, 0, 14), fresh: [2, 5, 7, 9, 12], span: { over: 14 }, home: 0, leap: 2 },
    { pool: major(0, 5, 17), fresh: [7, 9, 12, 14], span: ACROSS, clef: 'tenor', home: 12, leap: 2 },
  ],
  chords: [{ pool: major(0, -7, 11), fresh: [], span: ON_TWO, clef: 'grand', home: -3, leap: 9 }],
  page: [key(2, 2, 2), key(-2, 10, 5), key(1, 7, 2), key(-1, 5, 0)],
};
/** One of a step's kinds after another, beginning with any of them. */
const kindsOf = (step: LineStep, rnd: Random) => {
  const from = Math.floor(rnd() * NOTES[step].length);
  return (i: number) => NOTES[step][(from + i) % NOTES[step].length];
};

/** A line as the learner is given it. */
export type Line = Pick<Tune, 'notes' | 'flats' | 'signature' | 'clef' | 'turns' | 'span'>;
export const dress = ({ signature, clef, span }: Notes) => ({
  ...(signature && { signature }),
  ...(clef && { clef }),
  ...(span && { span }),
});
/** What a black key is called in a key: the flats of its signature. */
export const flatsOf = (signature = 0) => (signature < 0 ? signed(signature) : undefined);

const chord = ({ home, dark }: Notes) => [0, dark ? 3 : 4, 7].map((n) => pc(home + n));
/** Is it in minor: does it end on the sixth note of the major key with its signature? */
export const isDark = ({ notes, signature = 0 }: Pick<Line, 'notes' | 'signature'>) =>
  pc(notes.at(-1)! - 7 * signature) === 9;
/** In minor, the seventh note goes up a half step where it leads home; in the melodic one, the sixth on the way there too. */
export const raised = (notes: readonly number[], { home, dark }: Notes): number[] =>
  notes.map((n, i) => {
    const leads = (k: number) => pc(notes[k] - home) === 10 && notes[k + 1] === notes[k] + 2;
    const goes = dark === 'melodic' && pc(n - home) === 8 && notes[i + 1] === n + 2 && leads(i + 1);
    return dark && (leads(i) || goes) ? n + 1 : n;
  });
/** The raised seventh is there, and is come to by a step: from the note above it, or from the home note. */
export const leads = (notes: readonly number[], { home }: Notes) =>
  notes.some((n) => pc(n - home) === 11) &&
  notes.every((n, i) => pc(n - home) !== 11 || !i || [0, 7].includes(pc(notes[i - 1] - home)));
/** From one note to the next: mostly a step, now and then the same or a skip. */
export function walk(
  count: number,
  { pool, leap }: Notes,
  skips: number,
  rnd: Random,
  from = Math.floor(rnd() * pool.length),
): number[] {
  let at = from;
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
 * from the note beside home, or from its fifth. `asks`: it stops on the way,
 * on a note of the chord that leads home.
 */
export function sings(notes: readonly number[], { pool, home, leap }: Notes, asks = false): boolean {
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
    (asks
      ? [2, 7, 11].includes(pc(notes.at(-1)! - home))
      : pc(notes.at(-1)! - home) === 0 && (Math.abs(by.at(-1)!) === 1 || pc(notes.at(-2)! - home) === 7))
  );
}
/** Eight notes to find one by one. */
export function line(step: LineStep, rnd: Random, i = 0): Line {
  const kind = kindsOf(step, rnd)(i);
  if (step === 'black') return withBlack(rnd);
  if (step === 'turn') return acrossClefs(4, 4, rnd, i % 2 === 1);
  if (step === 'clefs') return manyClefs([4, 4], i % 2 ? ['treble', 'tenor'] : ['alto', 'bass'], rnd);
  if (step === 'chords') return broken(rnd);
  if (step === 'grand') return twoStaves([2, 2, 2, 2], rnd);
  const drawn = until(
    () => walk(8, kind, step === 'skips' ? 0.6 : kind.leap > 1 ? 0.25 : 0, rnd),
    (all) =>
      sings(all, kind) &&
      (!kind.dark || leads(raised(all, kind), kind)) &&
      new Set(all.filter((n) => kind.fresh.includes(n))).size >=
        (kind.dark ? 0 : Math.min(2, kind.fresh.length)) &&
      (step !== 'skips' || all.slice(1).filter((n, k) => Math.abs(n - all[k]) > 2).length >= 3),
  );
  return {
    notes: raised(drawn, kind),
    ...dress(kind),
    ...(flatsOf(kind.signature) && { flats: flatsOf(kind.signature) }),
  };
}
/** A line that keeps to a part of its notes at a time: which of them may come at each place. */
export function within(
  count: number,
  pool: readonly number[],
  may: (n: number, k: number) => boolean,
  rnd: Random,
) {
  const all: number[] = [];
  for (let k = 0; k < count; k++) {
    const from = pool.filter((n) => may(n, k));
    const far = (n: number) => (k ? Math.abs(pool.indexOf(n) - pool.indexOf(all[k - 1])) : 1);
    const by = Math.min(...from.map(far).filter((d) => d > 0));
    const want = rnd() < 0.75 ? by : rnd() < 0.2 ? 0 : by + 1;
    const near = from.filter((n) => far(n) === want);
    all.push(one(near.length ? near : from.filter((n) => far(n) === by), rnd));
  }
  return all;
}
/** The piano's two staves: which hand has each note, the right one last, where home is. */
const HANDS = ['RLRR', 'LRLR', 'RLLR', 'LLRR'] as const;
function twoStaves(parts: readonly number[], rnd: Random): Line {
  const [kind] = NOTES.grand;
  const hands = one(HANDS, rnd);
  const hand = parts.flatMap((n, bar) => Array<string>(n).fill(hands[bar]));
  const notes = until(
    () => within(hand.length, kind.pool, (n, k) => n >= 0 === (hand[k] === 'R'), rnd),
    (all) => sings(all, { ...kind, leap: 4 }) && new Set(all).size >= 5,
  );
  return { notes, ...dress(kind) };
}
/** Notes from the low C, in the bass clef up to middle C and in the treble from there: so many in one, then so many in the other. */
function acrossClefs(first: number, then: number, rnd: Random, high: boolean): Line {
  const kind: Notes = { pool: major(0, 5, 19), fresh: [], span: ACROSS, clef: 'bass', home: 12, leap: 4 };
  const treble = (k: number) => k < first === high;
  const notes = until(
    () => within(first + then, kind.pool, (n, k) => (treble(k) ? n >= 12 : n <= 12), rnd),
    (all) => sings(all, kind) && new Set(all).size >= 5,
  );
  const turns = high
    ? [{ at: 0, clef: 'treble' as const }, { at: first, clef: 'bass' as const }] // prettier-ignore
    : [{ at: first, clef: 'treble' as const }];
  return { notes, ...dress(kind), turns };
}
/** What each clef is good for, from the low C: on its five lines and a little beyond. */
const REACHES: Record<OneClef, readonly [from: number, to: number]> = {
  bass: [5, 12],
  tenor: [5, 17],
  alto: [7, 17],
  treble: [12, 19],
};
/** So many notes in each of these clefs, in this order or the other way round. */
function manyClefs(counts: readonly number[], clefs: readonly OneClef[], rnd: Random): Line {
  const order = rnd() < 0.5 ? clefs : [...clefs].reverse();
  const kind: Notes = { pool: major(0, 5, 19), fresh: [], span: ACROSS, clef: 'bass', home: 12, leap: 4 };
  const at = starts(counts);
  const clefOf = (k: number) => order[at.filter((from) => from <= k).length - 1];
  const notes = until(
    () =>
      within(
        counts.reduce((a, b) => a + b, 0),
        kind.pool,
        (n, k) => n >= REACHES[clefOf(k)][0] && n <= REACHES[clefOf(k)][1],
        rnd,
      ),
    (all) => sings(all, kind) && new Set(all).size >= 5,
  );
  const turns = order.map((clef, i) => ({ at: at[i], clef }));
  // The bass clef is what the line is read by: said once, not again as a change.
  return { notes, ...dress(kind), turns: order[0] === 'bass' ? turns.slice(1) : turns };
}

/** A chord on two staves: one note for the left hand, three for the right. */
export interface Hand {
  /** Its own note, and whether it is a minor one. */
  root: number;
  minor: boolean;
  notes: readonly [number, number, number, number];
}
/** The chords on the white keys, but for the diminished one. */
const ROOTS: readonly (readonly [root: number, minor: boolean])[] = [
  [0, false], [2, true], [4, true], [5, false], [7, false], [9, true],
]; // prettier-ignore
/** Every way there is to write one between the F below middle C and the B above it. */
export const HANDS_ON: readonly Hand[] = ROOTS.flatMap(([root, minor]) => {
  const has = [root, root + (minor ? 3 : 4), root + 7].map(pc);
  const from = major(0, -7, 11).filter((n) => has.includes(pc(n)));
  const [low, high] = [from.filter((n) => n < 0), from.filter((n) => n >= 0)];
  return low.flatMap((bass) =>
    high.flatMap((a, i) =>
      high.slice(i + 1).flatMap((b, j) =>
        high.slice(i + j + 2).flatMap((c): Hand[] => {
          const notes = [bass, a, b, c] as const;
          return new Set(notes.map(pc)).size === 3 ? [{ root, minor, notes: [...notes] }] : [];
        }),
      ),
    ),
  );
});
/** Chords to name, with two others to choose from: no two running are the same, and one that has two of its notes is among the answers. */
export const onTwo = (rnd: Random, count = 5) => {
  const asked = [...shuffled(ROOTS, rnd), ...shuffled(ROOTS, rnd)];
  return several(count, (i) => {
    const [root, minor] = asked[i];
    const hand = one(HANDS_ON.filter((h) => h.root === root), rnd);
    const near = ROOTS.filter(([r]) => [3, 4, 8, 9].includes(pc(r - root)));
    const other = ROOTS.filter(([r]) => r !== root && !near.some(([n]) => n === r));
    const from = [[root, minor] as const, one(near, rnd), one(other, rnd)].sort(([a], [b]) => a - b);
    return { hand, from, right: from.findIndex(([r]) => r === root) };
  });
}; // prettier-ignore
/** Chords that go along together in A minor, each over its own note, or C over its fifth. */
const PLAYED: Record<'Am' | 'F' | 'G' | 'C', Hand['notes']> = {
  Am: [-3, 0, 4, 9],
  F: [-7, 0, 5, 9],
  G: [-5, 2, 7, 11],
  C: [-5, 0, 4, 7],
};
const GOING: readonly (readonly (keyof typeof PLAYED)[])[] = [
  ['Am', 'F', 'G', 'Am'],
  ['Am', 'G', 'F', 'Am'],
  ['F', 'C', 'G', 'Am'],
  ['Am', 'F', 'C', 'Am'],
  ['F', 'G', 'Am', 'Am'],
];
/** The right hand's three notes one by one, all of them each time: up, down, or from side to side. */
const PICKED = [[0, 1, 2], [2, 1, 0], [0, 2, 1], [1, 0, 2]] as const; // prettier-ignore
/** Four chords, each broken: the left hand first, then the right hand's notes. */
function broken(rnd: Random): Line & Pick<Tune, 'beats' | 'bar'> {
  const [kind] = NOTES.chords;
  const how = one(PICKED, rnd);
  const notes = one(GOING, rnd).flatMap((name) => {
    const [bass, ...over] = PLAYED[name];
    return [bass, ...how.map((k) => over[k])];
  });
  return { notes, beats: notes.map(() => 1), bar: 4, ...dress(kind) };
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
export function tunes(step: LineStep, rnd: Random, count = 2): Tune[] {
  const kind = kindsOf(step, rnd);
  return several(count, (i) => {
    if (step === 'chords') return broken(rnd) as Tune;
    const bar = step === 'sight' && rnd() < 0.4 ? 3 : 4;
    const { bars, ends } = (step === 'sight' ? FULL : EASY)[bar];
    const how = kind(i);
    const { notes, beats } = until(
      () => {
        const first = one(bars, rnd);
        // The third bar often says the first one's rhythm again.
        const all = [first, one(bars, rnd), rnd() < 0.6 ? first : one(bars, rnd), one(ends, rnd)];
        const beats = all.flat();
        const made =
          step === 'black'
            ? withBlack(rnd, beats.length)
            : step === 'grand'
              ? twoStaves(
                  all.map((b) => b.length),
                  rnd,
                )
              : step === 'turn'
                ? acrossClefs(all[0].length + all[1].length, all[2].length + all[3].length, rnd, i % 2 === 1)
                : step === 'clefs'
                  ? // Another clef in every bar, each beside the one it shares most notes with.
                    manyClefs(
                      all.map((b) => b.length),
                      ['bass', 'tenor', 'alto', 'treble'],
                      rnd,
                    )
                  : null;
        return { all, beats, notes: made ?? walk(beats.length, how, how.leap > 1 ? 0.22 : 0, rnd) };
      },
      ({ all, beats, notes }) => {
        const own = !Array.isArray(notes);
        const line = raised(own ? ((notes as Line).notes as number[]) : (notes as number[]), how);
        const half = all[0].length + all[1].length - 1;
        return (
          beats.length >= (step === 'sight' ? 10 : 8) &&
          beats.length <= 15 &&
          (own || sings(notes as number[], how)) &&
          (!how.dark || leads(line, how)) &&
          chord(how).includes(pc(line[0])) &&
          // Half-way it is not home yet.
          pc(line[half] - how.home) !== 0 &&
          (own || line.some((n) => how.fresh.includes(n)))
        );
      },
    );
    const played = Array.isArray(notes) ? { notes: raised(notes as number[], how) } : (notes as Line);
    return {
      ...dress(how),
      ...(flatsOf(how.signature) && { flats: flatsOf(how.signature) }),
      ...played,
      beats,
      bar,
    };
  });
}
/** Eight bars: four that ask, and four that begin like them, or not, and answer. */
export interface Period extends Tune {
  /** How many of its notes the first half has. */
  half: number;
}
export function periods(rnd: Random, count = 2, step: 'long' | 'page' = 'long'): Period[] {
  const kind = kindsOf(step, rnd);
  return several(count, (i) => {
    const how = kind(i);
    const bar = step === 'page' && rnd() < 0.5 ? 3 : 4;
    const { bars, ends } = FULL[bar];
    const skips = 0.22;
    const few = (all: readonly Cell[]) => all.flat().length >= 9 && all.flat().length <= 14;
    const first = until(
      () => {
        const all = [one(bars, rnd), one(bars, rnd), one(bars, rnd), one(ends, rnd)];
        return { all, notes: walk(all.flat().length, how, skips, rnd) };
      },
      ({ all, notes }) =>
        few(all) &&
        sings(notes, how, true) &&
        chord(how).includes(pc(notes[0])) &&
        Math.abs(notes.at(-1)! - notes[0]) <= 7,
    );
    const again = first.all[0];
    const last = first.notes[again.length - 1];
    const then = until(
      () => {
        const all = [again, one(bars, rnd), first.all[2], one(ends, rnd)];
        const rest = all.flat().length - again.length;
        const more = walk(rest + 1, how, skips, rnd, how.pool.indexOf(last)).slice(1);
        return { all, notes: [...first.notes.slice(0, again.length), ...more] };
      },
      ({ all, notes }) => few(all) && sings(notes, how) && notes.join() !== first.notes.join(),
    );
    return {
      ...dress(how),
      ...(flatsOf(how.signature) && { flats: flatsOf(how.signature) }),
      notes: [...first.notes, ...then.notes],
      beats: [...first.all, ...then.all].flat(),
      bar,
      half: first.notes.length,
    };
  });
}

/** A page: four bars that ask, four that answer, four of something else, and the answer again. */
export interface Page extends Tune {
  /** How many notes each of its four lines has. */
  lines: readonly number[];
  /** Its home note. */
  home: number;
}
export function page(rnd: Random): Page {
  const [tune] = periods(rnd, 1, 'page');
  const { half, bar = 4 } = tune;
  const how = NOTES.page.find((k) => k.signature === tune.signature)!;
  const answer = { notes: tune.notes.slice(half), beats: tune.beats.slice(half) };
  const { bars, ends } = FULL[bar];
  const from = how.pool.indexOf(tune.notes.at(-1)!);
  const middle = until(
    () => {
      const all = [one(bars, rnd), one(bars, rnd), one(bars, rnd), one(ends, rnd)];
      return { beats: all.flat(), notes: walk(all.flat().length + 1, how, 0.22, rnd, from).slice(1) };
    },
    ({ beats, notes }) =>
      beats.length >= 9 &&
      beats.length <= 14 &&
      sings(notes, how, true) &&
      // It is something else from its first bar on, and leads back.
      beats.slice(0, 4).join() !== tune.beats.slice(0, 4).join() &&
      notes.slice(0, 4).join() !== tune.notes.slice(0, 4).join() &&
      Math.abs(notes.at(-1)! - answer.notes[0]) <= 7,
  );
  const lines = [
    { notes: tune.notes.slice(0, half), beats: tune.beats.slice(0, half) },
    answer,
    middle,
    answer,
  ];
  return {
    ...dress(how),
    ...(tune.flats && { flats: tune.flats }),
    notes: lines.flatMap((l) => l.notes),
    beats: lines.flatMap((l) => l.beats),
    bar,
    lines: lines.map((l) => l.notes.length),
    home: how.home,
  };
}
/** So many of its lines, from the first. */
export const linesOf = ({ lines, home: _, ...tune }: Page, from: number, to: number): Tune => {
  const [a, b] = [from, to].map((k) => lines.slice(0, k).reduce((x, y) => x + y, 0));
  return { ...tune, notes: tune.notes.slice(a, b), beats: tune.beats.slice(a, b) };
};

/** The last two bars of such a half, in turn one that asks and one that answers, and the tune they are from. */
export function ends(rnd: Random, count = 4) {
  const home = shuffled(
    Array.from({ length: count }, (_, i) => i % 2 === 0),
    rnd,
  );
  return periods(rnd, count).map((tune, i) => {
    const [from, to] = home[i] ? [tune.half, tune.notes.length] : [0, tune.half];
    const [notes, beats] = [tune.notes.slice(from, to), tune.beats.slice(from, to)];
    const second = starts(beats).findIndex((b) => b >= 8);
    return { tune, home: home[i], notes: notes.slice(second), beats: beats.slice(second) };
  });
}

/** Two tunes at the same time on one staff, as long as each other. */
export interface Voices {
  high: Pick<Tune, 'notes' | 'beats'>;
  low: Pick<Tune, 'notes' | 'beats'>;
}
const UPPER = [7, 9, 11, 12, 14] as const;
const LOWER = [0, 2, 4, 5, 7] as const;
/** Half steps between two notes that sound well together: thirds, fifths, sixths, octaves, and the same over an octave. */
export const CONSONANT: readonly number[] = [3, 4, 7, 8, 9, 12, 15, 16];
/** What each bar can have in one voice, over or under what the other has in it. */
const SHARE: readonly (readonly [Cell, Cell])[] = [
  [[2, 2], [1, 1, 1, 1]],
  [[1, 1, 1, 1], [2, 2]],
  [[1, 1, 2], [2, 2]],
  [[2, 2], [2, 1, 1]],
  [[2, 1, 1], [2, 2]],
  [[4], [1, 1, 2]],
  [[1, 1, 2], [4]],
]; // prettier-ignore
/**
 * They keep apart, sound well together wherever one of them moves, go by step
 * or by a skip, never in fifths or octaves side by side, and come home on an
 * octave. `way`: note against note, the two always going the same way or
 * always the other. Found note by note, going back where there is no way on.
 */
export function voices(rnd: Random, bars: number, way?: 'same' | 'other'): Voices {
  const drawn = Array.from({ length: bars - 1 }, () => one(SHARE, rnd));
  const beats = way
    ? { high: [1, 1, 1, 1], low: [1, 1, 1, 1] }
    : { high: [...drawn.flatMap(([h]) => h), 4], low: [...drawn.flatMap(([, l]) => l), 4] };
  const [up, down] = [starts(beats.high), starts(beats.low)];
  const times = [...new Set([...up, ...down])].sort((a, b) => a - b);
  type Pairs = readonly (readonly [high: number, low: number])[];
  const step = <N>(all: readonly N[], a: N, b: N) => Math.abs(all.indexOf(a) - all.indexOf(b));
  const good = (all: Pairs, [h, l]: Pairs[number], k: number) => {
    if (!CONSONANT.includes(h - l)) return false;
    if (!k) return way !== undefined || l === 0 || l === 4;
    const [a, b] = all[k - 1];
    // Home is an octave, and the upper voice comes to it from the note beside it.
    if (!way && k === times.length - 1 && (l !== 0 || h !== 12 || a === 9)) return false;
    const [moves, too] = [up.includes(times[k]), down.includes(times[k])];
    // One that is not struck goes on sounding; one that is struck goes on to another note.
    if (moves ? h === a || step(UPPER, h as 7, a as 7) > 2 : h !== a) return false;
    if (too ? l === b || step(LOWER, l as 0, b as 0) > 2 : l !== b) return false;
    if (way && (h - a) * (l - b) > 0 !== (way === 'same')) return false;
    const [before, now] = [a - b, h - l];
    if (moves && too && before === now && [7, 12].includes(now)) return false;
    // In neither voice two notes in turns.
    const struck = (on: readonly number[], which: 0 | 1) =>
      [...all, [h, l] as const].filter((_, i) => on.includes(times[i])).map((x) => x[which]);
    const turns = (x: readonly number[]) => x.length > 3 && x.at(-1) === x.at(-3) && x.at(-2) === x.at(-4);
    return !turns(struck(up, 0)) && !turns(struck(down, 1));
  };
  const find = (all: Pairs): Pairs | undefined => {
    if (all.length === times.length) return all;
    const from = shuffled(
      UPPER.flatMap((h) => LOWER.map((l) => [h, l] as const)),
      rnd,
    ).filter((x) => good(all, x, all.length));
    for (const x of from) {
      const found = find([...all, x]);
      if (found) return found;
    }
    return undefined;
  };
  const found = find([])!;
  const at = (t: number) => found[times.indexOf(t)];
  return {
    high: { notes: up.map((t) => at(t)[0]), beats: beats.high },
    low: { notes: down.map((t) => at(t)[1]), beats: beats.low },
  };
}
/** Two notes together, one of which is to be named. */
export const both = (rnd: Random, count = 6) =>
  several(count, (i) => {
    const [high, low] = until(
      () => [one(UPPER, rnd), one(LOWER, rnd)] as const,
      ([h, l]) => CONSONANT.includes(h - l),
    );
    const [upper, pool] = i % 2 ? [false, LOWER as readonly number[]] : [true, UPPER as readonly number[]];
    const note = upper ? high : low;
    const near = pool.filter((n) => n !== note && pc(n) !== pc(note));
    return { high, low, upper, from: [note, ...shuffled(near, rnd).slice(0, 2)].sort((a, b) => a - b) };
  });

/** One note to name, and the names to choose from; or one to find among some. */
export interface Named {
  note: number;
  from: readonly number[];
  flats?: readonly number[];
  signature?: number;
  clef?: Clef;
  span?: Span;
}
/** Notes one after another, the new ones more often, never the same twice running; with their neighbours, no name twice. */
export function names(step: LineStep, rnd: Random, count: number, inOrder: boolean): Named[] {
  // One sharp or one flat first, as the lesson had them, and then two.
  const kind = step === 'keys' ? (i: number) => NOTES.keys[i % NOTES.keys.length] : kindsOf(step, rnd);
  let last: number | undefined;
  return Array.from({ length: count }, (_, i) => {
    const { pool, fresh, clef, signature, span } = kind(i);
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
      ...(clef && { clef }),
      ...(span && { span }),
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
