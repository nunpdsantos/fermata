import { useRef, useState, type ReactNode } from 'react';
import { closePractice, passPractice, practise, stepAt, useFront } from '../front/front';
import { Steps, type StepProps } from '../lesson/parts';
import type { Player } from '../lesson/usePlayer';
import { useWords } from '../words';
import type { PracticeId } from './skills';

/** One after another; one that is not wanted this time is left out. */
export type Screens = Record<string, ((props: StepProps) => ReactNode) | false>;
interface Props {
  id: PracticeId;
  player: Player;
  screens: Screens;
}
/**
 * One step of a skill, made fresh each time. Its last screen puts together what
 * the others ask for: once that has been done the step has, however it is left.
 * Left before that, it opens again at the same screen.
 */
export function Practice({ id, player, screens }: Props) {
  const { w } = useWords();
  const steps = Object.keys(screens).filter((s) => screens[s]);
  const [step, setStep] = useState(() => Math.min(useFront.getState().left[id] ?? 0, steps.length - 1));
  const counted = useRef(false);
  const [played, setPlayed] = useState<readonly number[]>([]);
  const go = (to: number) => {
    setStep(to);
    if (!counted.current) stepAt(id, to);
  };
  return (
    <Steps
      lesson={id}
      steps={steps}
      step={step}
      player={player}
      screens={screens as Record<string, (props: StepProps) => ReactNode>}
      label={w('Steps', 'Passos', 'Pasos')}
      go={(to) => (to < steps.length ? go(to) : counted.current ? closePractice() : passPractice(id))}
      played={(i) => played.includes(i)}
      done={(last) => {
        if (!played.includes(step)) setPlayed([...played, step]);
        if (!last || counted.current) return;
        counted.current = true;
        practise(id);
      }}
    />
  );
}
