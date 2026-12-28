import { usePlayer } from '../lesson/usePlayer';
import { Practice } from './Practice';
import type { HandStep } from './skills';
import { useHands } from './useHands';

/** A step of "Hands". */
export default function HandPractice({ step }: { step: HandStep }) {
  const player = usePlayer();
  return <Practice id={`hand.${step}`} player={player} screens={useHands(step, player)} />;
}
