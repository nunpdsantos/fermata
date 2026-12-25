import { usePlayer } from '../lesson/usePlayer';
import { Practice } from './Practice';
import type { EarStep } from './skills';
import { useEar } from './useEar';

/** A step of "Ear". */
export default function EarPractice({ step }: { step: EarStep }) {
  const player = usePlayer();
  return <Practice id={`ear.${step}`} player={player} screens={useEar(step, player)} />;
}
