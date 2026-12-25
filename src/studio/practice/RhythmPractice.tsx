import { usePlayer } from '../lesson/usePlayer';
import { Practice } from './Practice';
import type { RhythmStep } from './skills';
import { useRhythm } from './useRhythm';

/** A step of "Rhythm". */
export default function RhythmPractice({ step }: { step: RhythmStep }) {
  const player = usePlayer();
  return <Practice id={`rhythm.${step}`} player={player} screens={useRhythm(step, player)} />;
}
