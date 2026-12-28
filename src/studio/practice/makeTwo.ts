import { linesOf, type Duet, type Event, type Way } from '../lesson/duet';
import { exact, starts } from '../lesson/pulse';
import {
  EASY,
  flatsOf,
  FULL,
  major,
  one,
  pc,
  several,
  sings,
  until,
  within,
  type Notes,
  type Random,
} from './make';
import type { TwoStep } from './skills';

/**
 * Lines for two hands to read at first sight, in grades 3 to 5: a tune over a
 * bass, on the piano's two staves or as the fingers and the thumb on the
 * guitar. First the bass holds, then it moves, then it goes on for eight bars
 * (broken chords under the left hand, a walking thumb). What each bar's chord
 * is comes first; the tune stands on its notes where the beat is strong. Pure.
 */
interface Key {
  home: number;
  signature: number;
  /** The lowest note of the tune's part. */
  from: number;
  /** And how far up it goes. */
  wide: number;
}
/** Half steps from the lesson's C: on the guitar it is an octave lower than on the piano. */
const KEYS: Record<Way, Record<TwoStep, readonly Key[]>> = {
  piano: {
    // The five notes from home up: neither hand leaves its place.
    two: [
      { home: 0, signature: 0, from: 0, wide: 7 },
      { home: 7, signature: 1, from: 7, wide: 7 },
      { home: 5, signature: -1, from: 5, wide: 7 },
    ],
    moving: [
      { home: 7, signature: 1, from: 2, wide: 12 },
      { home: 5, signature: -1, from: 0, wide: 12 },
      { home: 2, signature: 2, from: 2, wide: 12 },
      { home: 10, signature: -2, from: 5, wide: 12 },
    ],
    eight: [
      { home: 2, signature: 2, from: 2, wide: 12 },
      { home: 10, signature: -2, from: 5, wide: 12 },
      { home: 9, signature: 3, from: 2, wide: 12 },
      { home: 3, signature: -3, from: 3, wide: 12 },
    ],
  },
  guitar: {
    two: [
      { home: 12, signature: 0, from: 12, wide: 7 },
      { home: 7, signature: 1, from: 7, wide: 7 },
    ],
    moving: [
      { home: 7, signature: 1, from: 7, wide: 12 },
      { home: 12, signature: 0, from: 7, wide: 12 },
      { home: 14, signature: 2, from: 7, wide: 12 },
    ],
    eight: [
      { home: 7, signature: 1, from: 7, wide: 12 },
      { home: 14, signature: 2, from: 7, wide: 12 },
      { home: 9, signature: 3, from: 8, wide: 11 },
    ],
  },
};
/** A chord of the key: how far its root is above home, and whether it is a minor one. */
type Chord = readonly [root: number, minor?: true];
const [I, II, IV, V, VI]: readonly Chord[] = [[0], [2, true], [5], [7], [9, true]];
/** Four bars that come home, without leaving five notes; the same with more to them; and four that ask. */
const HOME = [[I, IV, V, I], [I, V, V, I], [I, II, V, I], [I, I, V, I]] as const; // prettier-ignore
const ROUND = [[I, IV, V, I], [I, VI, V, I], [I, II, V, I], [VI, IV, V, I]] as const; // prettier-ignore
const ASK = [[I, IV, I, V], [I, VI, IV, V], [I, V, I, V], [I, I, II, V]] as const; // prettier-ignore

/** Every note of the chord between these two. */
const tones = ([root, minor]: Chord, home: number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((n) =>
    [0, minor ? 3 : 4, 7].includes(pc(n - home - root)),
  );
const nearest = (to: number, all: readonly number[]) =>
  all.reduce((a, b) => (Math.abs(b - to) < Math.abs(a - to) ? b : a));

/** Where the bass is at home: low for the left hand, and within reach of the thumb on the three low strings. */
const DEEP = {
  piano: (home: number) => {
    const at = pc(home + 19) - 19;
    return { at, from: at - 5, to: at + 7 };
  },
  guitar: (home: number) => ({ at: pc(home + 8) - 8, from: -8, to: 2 }),
};
/** What goes under a bar of the tune; `last`: the piece ends here. */
function under(
  step: TwoStep,
  way: Way,
  chord: Chord,
  { home }: Key,
  bar: number,
  last: boolean,
  rnd: Random,
) {
  const { at, from, to } = DEEP[way](home);
  const low = tones(chord, home, from, to);
  const roots = low.filter((n) => pc(n - home - chord[0]) === 0);
  // Five notes from home up are the left hand's place on the piano.
  const root = nearest(at + (way === 'piano' && step === 'two' ? 3.5 : 0), roots);
  const event = (n: number, beats: number) => ({ n, beats });
  if (last || step === 'two') return [event(root, bar)];
  const others = low.filter((n) => pc(n - root) !== 0 && Math.abs(n - root) <= 9);
  if (step === 'moving') return [event(root, 2), event(one(others, rnd), bar - 2)];
  if (way === 'guitar') {
    const [a, b] = [nearest(root, others), one(others, rnd)];
    return [root, a, b, a].slice(0, bar).map((n) => event(n, 1));
  }
  // One position for all the chords, as Mozart writes them: low, high, middle, high.
  const [deep, middle, high] = tones(chord, home, at - 1, at + 9);
  const turn =
    bar === 4
      ? [deep, high, middle, high, deep, high, middle, high]
      : [deep, high, middle, high, middle, high];
  return turn.map((n) => event(n, 0.5));
}
/** Four bars of tune over chords drawn with them, until they are good to sing together. */
function over(
  progressions: readonly (readonly Chord[])[],
  rhythm: () => readonly (readonly number[])[],
  { home, from, wide }: Key,
  bar: number,
  asks: boolean,
  rnd: Random,
) {
  const kind: Notes = { pool: major(home, from, from + wide), fresh: [], home, leap: 4 };
  return until(
    () => {
      const chords = one(progressions, rnd);
      const beats = rhythm().flat();
      const at = starts(beats);
      /** On the first beat, and on the third of four, the tune has a note of the chord. */
      const strong = at.map((x) => exact(x % bar) === 0 || (bar === 4 && exact(x % bar) === 2));
      const fits = (n: number, k: number) =>
        !strong[k] || tones(chords[Math.floor(at[k] / bar)], home, n, n).length > 0;
      const notes = within(beats.length, kind.pool, fits, rnd);
      return { chords, notes: notes.map((n, k) => ({ n, beats: beats[k], first: at[k] % bar === 0 })) };
    },
    ({ chords, notes }) => {
      const first = notes.filter((x) => x.first).map((x) => x.n);
      const root = (i: number) => pc(first[i] - home - chords[i][0]) === 0;
      return (
        sings(
          notes.map((x) => x.n),
          kind,
          asks,
        ) &&
        // An octave with the bass from one bar to the next, both moving, sounds like one part fewer.
        first.every((n, i) => !i || i === first.length - 1 || n === first[i - 1] || !(root(i) && root(i - 1)))
      );
    },
  );
}
/** Pieces to read, no two alike: four bars, or two lines of four. */
export const forTwo = (step: TwoStep, way: Way, rnd: Random, count = 3): Duet[][] => {
  const keys = KEYS[way][step];
  const begin = Math.floor(rnd() * keys.length);
  return several(count, (i) => {
    const key = keys[(begin + i) % keys.length];
    const bar = rnd() < 0.35 ? 3 : 4;
    const { bars, ends } = (step === 'two' ? EASY : FULL)[bar];
    const flats = flatsOf(key.signature) ?? [];
    const written = (all: readonly { n: number; beats: number }[]): Event[] =>
      all.map(({ n, beats }) => ({ beats, notes: [{ n, ...(flats.includes(pc(n)) && { flat: true }) }] }));
    // Both lines begin alike, and the third bar often says the first one's rhythm again.
    const first = one(bars, rnd);
    const rhythm = () => [first, one(bars, rnd), rnd() < 0.6 ? first : one(bars, rnd), one(ends, rnd)];
    const line = (progressions: readonly (readonly Chord[])[], asks = false) => {
      const { chords, notes } = over(progressions, rhythm, key, bar, asks, rnd);
      const bass = chords.flatMap((c, k) => under(step, way, c, key, bar, k === 3 && !asks, rnd));
      return { right: written(notes), left: written(bass) };
    };
    const lines = step === 'eight' ? [line(ASK, true), line(ROUND)] : [line(step === 'two' ? HOME : ROUND)];
    return linesOf(lines, way, { bar, ...(key.signature && { signature: key.signature }) });
  });
};
