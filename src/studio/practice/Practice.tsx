import { useRef, useState, type ReactNode } from 'react';
import { closePractice, practise } from '../front/front';
import { Steps, type StepProps } from '../lesson/parts';
import type { Player } from '../lesson/usePlayer';
import { useWords } from '../words';
import type { PracticeId } from './skills';

interface Props {
  id: PracticeId;
  player: Player;
  /** One after another; one that is not wanted this time is left out. */
  screens: Record<string, ((props: StepProps) => ReactNode) | false>;
}
/**
 * One step of a skill, made fresh each time. Its last screen puts together what
 * the others ask for: once that has been done the step has, however it is left.
 */
export function Practice({ id, player, screens }: Props) {
  const { w } = useWords();
  const steps = Object.keys(screens).filter((s) => screens[s]);
  const [step, go] = useState(0);
  const counted = useRef(false);
  return (
    <Steps
      lesson={id}
      steps={steps}
      step={step}
      player={player}
      screens={screens as Record<string, (props: StepProps) => ReactNode>}
      label={w('Steps', 'Passos', 'Pasos')}
      go={(to) => (to === steps.length ? closePractice() : go(to))}
      done={(last) => {
        if (!last || counted.current) return;
        counted.current = true;
        practise(id);
      }}
    />
  );
}
