/**
 * A question and an answer (release 43): two bars that end away from home, and
 * two that come back. The learner hears a pair, plays it, and then answers a
 * new question with whatever they like. Pure; questions.test.ts holds the
 * questions to that, and what was played to being written in whole bars.
 */
import { exact } from '../lesson/pulse';
import type { Played, Sound, Tune } from '../lesson/staff';
import { one, until, type Random } from './make';
import type { AnswerStep } from './skills';

/** What there is to answer with, in order, all within the lesson's octave; the note it all goes home to, and where a question may stop. */
interface Ground {
  pool: readonly number[];
  home: number;
  open: readonly number[];
  bar: number;
  signature?: number;
  flats?: readonly number[];
}
export const GROUNDS: Record<AnswerStep, Ground> = {
  // The five notes of the first lessons.
  answer: { pool: [0, 2, 4, 5, 7], home: 0, open: [2, 7], bar: 4 },
  // G major, in three.
  reply: { pool: [2, 4, 6, 7, 9, 11, 12], home: 7, open: [2, 6, 9], bar: 3, signature: 1 },
  // D minor, its leading note among them.
  sad: { pool: [1, 2, 4, 5, 7, 9, 10], home: 2, open: [1, 4, 9], bar: 4, signature: -1, flats: [10] },
  // C minor pentatonic: any of them goes with the others.
  licks: { pool: [0, 3, 5, 7, 10, 12], home: 0, open: [5, 7, 10], bar: 4, flats: [3, 10], signature: -3 },
  // Dorian, from D.
  modal: { pool: [2, 4, 5, 7, 9, 11, 12], home: 2, open: [4, 7, 12], bar: 4 },
};
/** How a bar goes, and how the last one of a question or an answer does: to a long note. */
const GOES: Record<number, { on: readonly (readonly number[])[]; ends: readonly (readonly number[])[] }> = {
  4: {
    on: [
      [1, 1, 1, 1],
      [1, 0.5, 0.5, 1, 1],
      [0.5, 0.5, 1, 1, 1],
      [1.5, 0.5, 1, 1],
    ],
    ends: [
      [1, 1, 2],
      [0.5, 0.5, 1, 2],
    ],
  },
  3: {
    on: [
      [1, 1, 1],
      [1, 0.5, 0.5, 1],
      [2, 1],
    ],
    ends: [[1, 2], [3]],
  },
};
/** To the next of the pool mostly, sometimes over one, or the same again. */
const STEPS = [1, 1, -1, -1, 2, -2, 0];
/** So many notes on from one of the pool, never past either end. */
function walk(from: number, count: number, size: number, rnd: Random) {
  const line = [from];
  while (line.length < count) {
    const at = line.at(-1)! + one(STEPS, rnd);
    if (at >= 0 && at < size) line.push(at);
  }
  return line;
}
/** Every way on from one of the pool, in so many notes, that ends on one of `to` and does not come to it twice running. */
const ways = (from: number, count: number, size: number, to: readonly number[]): number[][] =>
  count === 0
    ? [[]]
    : STEPS.map((step) => from + step)
        .filter((at) => at >= 0 && at < size && (count > 1 || (to.includes(at) && at !== from)))
        .flatMap((at) => ways(at, count - 1, size, to).map((rest) => [at, ...rest]));
export interface Pair {
  /** Two bars that stay open. */
  question: Tune;
  /** Two that begin as the question did, and come home. */
  answer: Tune;
  /** The one and then the other. */
  both: Tune;
}
export function pair(step: AnswerStep, rnd: Random): Pair {
  const { pool, home, open, ...dress } = GROUNDS[step];
  const { on, ends } = GOES[dress.bar];
  const first = one(on, rnd);
  const [asks, replies] = [one(ends, rnd), one(ends, rnd)];
  const size = pool.length;
  const places = (of: readonly number[]) => of.map((n) => pool.indexOf(n));
  const [[start], stops] = [places([home]), places(open)];
  const { opening, asked, replied } = until(
    () => {
      const opening = walk(walk(start, 3, size, rnd).at(-1)!, first.length, size, rnd);
      const last = opening.at(-1)!;
      return {
        opening,
        asked: ways(last, asks.length, size, stops),
        replied: ways(last, replies.length, size, [start]),
      };
    },
    ({ opening, asked, replied }) =>
      asked.length > 0 &&
      replied.length > 0 &&
      new Set(opening).size > 1 &&
      opening.every((n, i) => i < 2 || n !== opening[i - 1] || n !== opening[i - 2]),
  );
  const line = (bars: readonly number[], beats: readonly number[]): Tune => ({
    ...dress,
    notes: bars.map((i) => pool[i]),
    beats,
  });
  const q = [...opening, ...one(asked, rnd)];
  const a = [...opening, ...one(replied, rnd)];
  const [qb, ab] = [
    [...first, ...asks],
    [...first, ...replies],
  ];
  return { question: line(q, qb), answer: line(a, ab), both: line([...q, ...a], [...qb, ...ab]) };
}

/** Lengths one note can be written in. */
const LENGTHS = [4, 3, 2, 1.5, 1, 0.5];
/** So many beats from `at`, as notes: never over a bar line, and from between two beats first back onto the beat. */
function lengths(at: number, long: number, bar: number): number[] {
  if (long <= 0) return [];
  const room = Math.min(long, bar - (at % bar));
  const off = at % 1 !== 0;
  const fit = off && room > 1.5 ? 0.5 : LENGTHS.find((l) => l <= room)!;
  return [fit, ...lengths(exact(at + fit), exact(long - fit), bar)];
}
/**
 * What was played over two bars, as it would be written: each note at the
 * nearest half beat and going on until the next. Two on the same half beat are
 * one, the last of them, and the last half beat has whatever came after it.
 * `played` counts its seconds from the first beat.
 */
export function writtenDown(
  played: readonly Played[],
  gap: number,
  ground: Pick<Tune, 'bar' | 'signature' | 'flats'>,
): Tune<Sound> {
  const bar = ground.bar ?? 4;
  const end = 2 * bar;
  const at = new Map<number, number>();
  for (const { t, n } of played) {
    const slot = Math.min(end - 0.5, Math.max(0, Math.round((t / gap) * 2) / 2));
    at.set(slot, n);
  }
  const from = [...at.keys()].sort((a, b) => a - b);
  const events: { n: Sound; beats: number; tied?: boolean }[] = [];
  const add = (n: Sound, start: number, long: number) =>
    lengths(start, long, bar).forEach((beats, i) => events.push({ n, beats, tied: i > 0 && n !== null }));
  if (from[0] !== 0) add(null, 0, from[0] ?? end);
  from.forEach((b, i) => add(at.get(b)!, b, (from[i + 1] ?? end) - b));
  const ties = events.flatMap((e, i) => (e.tied ? [i] : []));
  const { signature, flats } = ground;
  return {
    bar,
    signature,
    flats,
    notes: events.map((e) => e.n),
    beats: events.map((e) => e.beats),
    ...(ties.length && { ties }),
  };
}
/** Fewer notes than this are not an answer yet. */
export const FEW = 3;
/** How many notes are written down: a tied one goes on, and counts once. */
export const countOf = ({ notes, ties = [] }: Tune<Sound>) =>
  notes.filter((n, i) => n !== null && !ties.includes(i)).length;
/** Two halves, the one after the other. */
export function joined(a: Tune<Sound>, b: Tune<Sound>): Tune<Sound> {
  const ties = [...(a.ties ?? []), ...(b.ties ?? []).map((i) => i + a.notes.length)];
  return {
    ...a,
    notes: [...a.notes, ...b.notes],
    beats: [...a.beats, ...b.beats],
    ties: ties.length ? ties : undefined,
  };
}
/** Whether it came home, in any octave. */
export const isHome = ({ notes }: Tune<Sound>, home: number) => {
  const last = notes.filter((n) => n !== null).at(-1);
  return last !== undefined && (last - home) % 12 === 0;
};
