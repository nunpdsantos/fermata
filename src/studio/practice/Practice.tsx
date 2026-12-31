import { drawAgain } from './seeds';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import {
  closePractice,
  leftAt,
  partDone,
  partsOf,
  passPractice,
  practise,
  slipsAt,
  slipsOf,
  stepAt,
} from '../front/front';
import { Page, Steps, type StepProps } from '../lesson/parts';
import { Slips } from '../lesson/place';
import { forget } from '../lesson/stay';
import type { Player } from '../lesson/usePlayer';
import { useWords } from '../words';
import type { PracticeId } from './skills';
// The account of a review is a list like the course's, also where a reload opens it before any of those.
import '../front/front.css';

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
  /** The part that only the learner can judge, by its place; and whether that is so now, with the microphone off. */
  own?: number;
  ear?: boolean;
  /** The screens that have to be done for the step to count, on the day or on another, where the last one does not put the rest together. */
  needs?: readonly string[];
}
/** What a review ends with: its parts, those done with a ✓, and any of them to go back to. */
function Account({
  names,
  own,
  played,
  go,
}: {
  names: readonly string[];
  own?: number;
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
          ? w('All of them done!', 'Todas feitas!', '¡Todas hechas!')
          : count + w(' of ', ' de ', ' de ') + names.length + w(' done', ' feitas', ' hechas')
      }
      copy={
        all
          ? w('That is the whole review.', 'É a revisão inteira.', 'Es el repaso entero.')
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
                      ? i === own
                        ? w('Done, by your own ear', 'Feita, pelo teu ouvido', 'Hecha, según tu oído')
                        : w('Done', 'Feita', 'Hecha')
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
/** Beside the parts of a review, a bit of its own: the one that was judged by ear alone. */
const BY_EAR = 20;
/**
 * One step of a skill, made fresh each time. Its last screen puts together what
 * the others ask for: once that has been done the step has, however it is left.
 * Left before that, it opens again at the same screen. With `parts`, or with
 * `needs`, it is done when those have been, and opens again at the first still to do.
 */
export function Practice({ id, player, screens, parts, own, ear = false, needs }: Props) {
  const { w } = useWords();
  const asked = Object.keys(screens).filter((s) => screens[s]);
  const steps = parts ? [...asked, 'account'] : asked;
  const must = asked.map((_, i) => i).filter((i) => parts || needs?.includes(asked[i]));
  const counted = useRef(false);
  /** How often it went wrong: that is when it comes back (front/dayPlan.ts). */
  const slips = useRef(slipsOf(id));
  const slip = useCallback(() => {
    // Played on after it was counted: that is nobody's next time.
    if (!counted.current) slipsAt(id, ++slips.current);
  }, [id]);
  const [played, setPlayed] = useState<readonly number[]>(() => {
    const was = partsOf(id);
    return must.filter((i) => (was >> i) & 1);
  });
  const [byEar, setByEar] = useState(() => !!((partsOf(id) >> BY_EAR) & 1));
  const [step, setStep] = useState(() =>
    // Taken up again: at the first of what is left.
    played.length ? (must.find((i) => !played.includes(i)) ?? 0) : Math.min(leftAt(id), steps.length - 1),
  );
  const go = (to: number) => {
    forget();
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
            account: () => <Account names={parts!} own={byEar ? own : undefined} played={played} go={go} />,
          } as Record<string, (props: StepProps) => ReactNode>
        }
        label={w('Steps', 'Passos', 'Pasos')}
        leave={closePractice}
        go={(to) =>
          to < steps.length
            ? go(to)
            : counted.current || (parts && played.length)
              ? closePractice()
              : passPractice(id)
        }
        played={(i) => (i < asked.length ? played.includes(i) : played.length === asked.length)}
        undone={() => setPlayed(played.filter((i) => i !== step))}
        done={(last) => {
          const now = played.includes(step) ? played : [...played, step];
          setPlayed(now);
          if (counted.current) return;
          if (must.length) {
            if (!must.includes(step)) return;
            partDone(id, step);
            if (step === own) {
              setByEar(ear);
              if (ear) partDone(id, BY_EAR);
            }
            if (!must.every((i) => now.includes(i))) return;
            partDone(id);
          } else if (!last) return;
          counted.current = true;
          drawAgain();
          slipsAt(id, 0);
          practise(id, slips.current, asked.length);
        }}
      />
    </Slips.Provider>
  );
}
