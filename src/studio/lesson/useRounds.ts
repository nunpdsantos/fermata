import { useContext, useState } from 'react';
import { Bookmark } from './place';

/**
 * Which questions were answered, as one number for the bookmark: how many, when
 * they are the first ones, as it has always been; else a bit for each of them,
 * past any number of questions there is.
 */
const BITS = 1024;
export const kept = (right: readonly number[]) =>
  right.every((i) => i < right.length) ? right.length : BITS + right.reduce((sum, i) => sum + 2 ** i, 0);
export const readKept = (note: number, count: number) => {
  const all = Array.from({ length: count }, (_, i) => i);
  const right = all.filter((i) => (note >= BITS ? ((note - BITS) >> i) & 1 : i < note));
  return right.length < count ? right : [];
};

/**
 * The questions of one go. One that was missed comes back after the others,
 * until it has been answered: a quiz is done when each has been, and "Next" is
 * there all along for whoever would rather go on. In a lesson that is left
 * half-way, those already answered are not asked again, and one that was missed is.
 */
export function useRounds(count: number) {
  const { from, keep } = useContext(Bookmark);
  const [right, setRight] = useState(() => readKept(from, count));
  const [asked, setAsked] = useState<readonly number[]>(() =>
    Array.from({ length: count }, (_, i) => i).filter((i) => !right.includes(i)),
  );
  const [round, setRound] = useState(0);
  return {
    /** The question on the screen, by its number, and the one after it. */
    at: asked[round],
    then: asked[round + 1] as number | undefined,
    /** Changes with every question, also when the same one comes twice running. */
    round,
    known: right.length,
    last: round === asked.length - 1,
    /** What was answered; says whether that was all of them. */
    answer: (ok: boolean) => {
      const all = ok && round === asked.length - 1;
      if (ok) {
        const now = [...right, asked[round]];
        setRight(now);
        keep(all ? 0 : kept(now));
      } else setAsked([...asked, asked[round]]);
      return all;
    },
    go: () => setRound(round + 1),
  };
}
