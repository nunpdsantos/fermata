import { useState } from 'react';

/**
 * The questions of one go. One that was missed comes back after the others,
 * until it has been answered: a quiz is done when each has been, and "Next" is
 * there all along for whoever would rather go on.
 */
export function useRounds(count: number) {
  const [asked, setAsked] = useState<readonly number[]>(() => Array.from({ length: count }, (_, i) => i));
  const [round, setRound] = useState(0);
  const [known, setKnown] = useState(0);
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
      if (right) setKnown(known + 1);
      else setAsked([...asked, asked[round]]);
      return right && round === asked.length - 1;
    },
    go: () => setRound(round + 1),
  };
}
