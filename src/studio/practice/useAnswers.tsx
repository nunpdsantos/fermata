import { useState } from 'react';
import { InTime, Watch } from '../lesson/reading';
import { usePhrases } from '../lesson/usePhrases';
import { useWords } from '../words';
import { Answer } from './Answer';
import { pair } from './questions';
import { seeded } from './make';
import type { Screens } from './Practice';
import type { AnswerStep } from './skills';
import { seedOf } from './seeds';

/** Questions in a go: another each time, and then the first again. */
const ASKED = 6;

/** A question and its answer, heard, played, and then one's own. */
export function useAnswers(step: AnswerStep): Screens {
  const { w } = useWords();
  const say = usePhrases();
  const [made] = useState(() => {
    const rnd = seeded(seedOf('answer.' + step));
    return { model: pair(step, rnd), asked: Array.from({ length: ASKED }, () => pair(step, rnd).question) };
  });
  const { model, asked } = made;
  return {
    hear: (props) => (
      <Watch
        {...props}
        label={say.watch}
        ask={w('A question, and an answer', 'Pergunta e resposta', 'Pregunta y respuesta')}
        copy={w(
          'One stays open, one comes home.',
          'Uma fica aberta, a outra fecha.',
          'Una queda abierta, otra cierra.',
        )}
        won={w('The second one came home', 'A segunda voltou a casa', 'La segunda volvió a casa')}
        tune={model.both}
        meter
      />
    ),
    play: (props) => (
      <InTime
        {...props}
        label={say.time.label}
        tunes={[model.both]}
        won={w('Asked and answered!', 'Pergunta respondida!', '¡Pregunta contestada!')}
        guided
        meter
        end
      />
    ),
    own: (props) => <Answer {...props} step={step} questions={asked} />,
  };
}
