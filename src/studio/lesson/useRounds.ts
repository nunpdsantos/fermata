import { useContext, useState } from 'react';
import { Bookmark } from './place';

/**
 * The questions of one go. One that was missed comes back after the others,
 * until it has been answered: a quiz is done when each has been, and "Next" is
 * there all along for whoever would rather go on. In a lesson that is left
 * half-way, those already answered are not asked again.
 */
export function useRounds(count: number) {
  const { from, keep } = useContext(Bookmark);
  const [before] = useState(from < count ? from : 0);
  const [asked, setAsked] = useState<readonly number[]>(() =>
    Array.from({ length: count - before }, (_, i) => before + i),
  );
  const [round, setRound] = useState(0);
  const [known, setKnown] = useState(before);
  return {
    /** The question on the screen, by its number, and the one after it. */
    at: asked[round],
    then: asked[round + 1] as number | undefined,
    /** Changes with every question, also when the same one comes twice running. */
    round,
    known,
    last: round === asked.length - 1,
    /** What was answered; says whether that was all of them. */
    answer: (right: boolean) => {
      const all = right && round === asked.length - 1;
      if (right) {
        setKnown(known + 1);
        keep(all ? 0 : known + 1);
      } else setAsked([...asked, asked[round]]);
      return all;
    },
    go: () => setRound(round + 1),
  };
}
