import { usePlayer } from '../lesson/usePlayer';
import { Practice } from './Practice';
import type { ReadStep } from './skills';
import { useRead } from './useTwoParts';

/** A step of "Reading". */
export default function ReadPractice({ step }: { step: ReadStep }) {
  const player = usePlayer();
  return <Practice id={`read.${step}`} player={player} screens={useRead(step, player)} />;
}
