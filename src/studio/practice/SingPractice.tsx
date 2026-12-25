import { useEffect } from 'react';
import { micOff } from '../../services/microphone/micSwitch';
import { usePlayer } from '../lesson/usePlayer';
import { Practice } from './Practice';
import type { SingStep } from './skills';
import { useSinging } from './useSinging';

/** A step of "Singing". */
export default function SingPractice({ step }: { step: SingStep }) {
  const player = usePlayer();
  // It listens only here: left, the microphone is off.
  useEffect(() => micOff, []);
  return <Practice id={`sing.${step}`} player={player} screens={useSinging(step)} />;
}
