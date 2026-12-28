import { usePlayer } from '../lesson/usePlayer';
import { HANDS, isPlayed, nameOf } from './hands';
import { Practice } from './Practice';
import type { HandStep } from './skills';
import { useHands } from './useHands';

/** A step of "Hands": another thing on each instrument, and done once what it has to play has been. */
export default function HandPractice({ step }: { step: HandStep }) {
  const player = usePlayer();
  const way = player.piano ? 'piano' : 'guitar';
  return (
    <Practice
      key={way}
      id={`hand.${step}`}
      player={player}
      screens={useHands(step, player)}
      needs={HANDS[step][way].flatMap((it, i) => (isPlayed(it) ? [nameOf(it, i)] : []))}
    />
  );
}
