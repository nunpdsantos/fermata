import { usePlayer } from '../lesson/usePlayer';
import { Practice } from './Practice';
import type { BuildStep } from './skills';
import { useBuilding } from './useBuilding';

/** A step of "Chords and scales". */
export default function BuildPractice({ step }: { step: BuildStep }) {
  const player = usePlayer();
  return <Practice id={`build.${step}`} player={player} screens={useBuilding(step, player)} />;
}
