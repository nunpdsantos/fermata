import { useCallback, useRef, useState, type ReactNode } from 'react';
import { closePractice, partDone, passPractice, practise, stepAt, useFront } from '../front/front';
import { Page, Steps, type StepProps } from '../lesson/parts';
import { Slips } from '../lesson/place';
import type { Player } from '../lesson/usePlayer';
import { useWords } from '../words';
import type { PracticeId } from './skills';

/** One after another; one that is not wanted this time is left out. */
export type Screens = Record<string, ((props: StepProps) => ReactNode) | false>;
interface Props {
  id: PracticeId;
  player: Player;
  screens: Screens;
  /**
   * A review: the names of its screens. Each of them has to be done, on the day
   * or on another, and a last screen says which have been.
   */
  parts?: readonly string[];
}
/** What a review ends with: its five parts, those done with a ✓, and any of them to go back to. */
function Account({
  names,
  played,
  go,
}: {
  names: readonly string[];
  played: readonly number[];
  go: (to: number) => void;
}) {
  const { w } = useWords();
  const count = names.filter((_, i) => played.includes(i)).length;
  const all = count === names.length;
  return (
    <Page
      label={w('Review', 'Revisão', 'Repaso')}
      verdict={all ? 'right' : undefined}
      title={
        all
          ? w('All five done!', 'As cinco feitas!', '¡Las cinco hechas!')
          : count + w(' of ', ' de ', ' de ') + names.length + w(' done', ' feitas', ' hechas')
      }
      copy={
        all
          ? w('That is the whole grade.', 'É o grau inteiro.', 'Es el grado entero.')
          : w('Tap one to play it.', 'Carrega numa para a tocar.', 'Pulsa una para tocarla.')
      }
      stage={null}
    >
      <ul className="ft-levels ft-account">
        {names.map((name, i) => {
          const done = played.includes(i);
          return (
            <li key={name}>
              <button className="ft-level" onClick={() => go(i)} data-call={!done || undefined}>
                <b aria-hidden="true">{done ? '✓' : '○'}</b>
                <span>
                  {name}
                  <small>
                    {done
                      ? w('Done', 'Feita', 'Hecha')
                      : w('Not done yet', 'Ainda por fazer', 'Aún sin hacer')}
                  </small>
                </span>
                <span aria-hidden="true">›</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
/**
 * One step of a skill, made fresh each time. Its last screen puts together what
 * the others ask for: once that has been done the step has, however it is left.
 * Left before that, it opens again at the same screen.
 */
export function Practice({ id, player, screens, parts }: Props) {
  const { w } = useWords();
  const asked = Object.keys(screens).filter((s) => screens[s]);
  const steps = parts ? [...asked, 'account'] : asked;
  const counted = useRef(false);
  /** How often it went wrong: that is when it comes back (front/dayPlan.ts). */
  const slips = useRef(0);
  const slip = useCallback(() => void slips.current++, []);
  const [played, setPlayed] = useState<readonly number[]>(() => {
    const was = parts ? (useFront.getState().parts[id] ?? 0) : 0;
    return asked.map((_, i) => i).filter((i) => (was >> i) & 1);
  });
  const [step, setStep] = useState(() =>
    // A review taken up again: at the first of what is left.
    played.length
      ? asked.findIndex((_, i) => !played.includes(i))
      : Math.min(useFront.getState().left[id] ?? 0, steps.length - 1),
  );
  const go = (to: number) => {
    setStep(to);
    if (!counted.current) stepAt(id, to);
  };
  return (
    <Slips.Provider value={slip}>
      <Steps
        lesson={id}
        steps={steps}
        step={step}
        player={player}
        screens={
          {
            ...screens,
            account: () => <Account names={parts!} played={played} go={go} />,
          } as Record<string, (props: StepProps) => ReactNode>
        }
        label={w('Steps', 'Passos', 'Pasos')}
        go={(to) =>
          to < steps.length
            ? go(to)
            : counted.current || (parts && played.length)
              ? closePractice()
              : passPractice(id)
        }
        played={(i) => (i < asked.length ? played.includes(i) : played.length === asked.length)}
        done={(last) => {
          const now = played.includes(step) ? played : [...played, step];
          setPlayed(now);
          if (counted.current) return;
          if (parts) {
            partDone(id, step);
            if (now.length < asked.length) return;
            partDone(id);
          } else if (!last) return;
          counted.current = true;
          practise(id, slips.current, asked.length);
        }}
      />
    </Slips.Provider>
  );
}
