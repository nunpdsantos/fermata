import { deal } from './cards';
import { Count } from './Count';
import { JUMPS, LOOK, NEAR_FAR, SMALL } from './intervals';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz } from './reading';
import { useIntervals } from './useIntervals';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useWords } from '../words';

/** "How far apart": an interval is counted, both ends included; then seen, played and heard. */
export default function CountLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('count');
  const say = usePhrases();
  const { card, quiz, ask, count, from, white } = useIntervals(player);
  return (
    <LessonFrame
      id="count"
      player={player}
      screens={{
        count: (props) => <Count {...props} />,
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={ask}
            copy={count}
            cards={deal(LOOK, runs, (pair) => card(pair, SMALL))}
          />
        ),
        play: (props) => (
          <Reach
            {...props}
            label={w('Jump', 'Salta', 'Salta')}
            copy={white}
            asks={JUMPS.map((pair) => ({ from: pair[0], to: pair[1], ask: from(pair) }))}
            won={w('You can count them', 'Já as sabes contar', 'Ya sabes contarlas')}
            wonCopy={w('These are intervals.', 'São intervalos.', 'Son intervalos.')}
            hear={say.hear}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            ask={ask}
            copy={w(
              'A 2nd is the very next note.',
              'A 2.ª é a nota logo a seguir.',
              'La 2.ª es la nota de al lado.',
            )}
            cards={deal(NEAR_FAR, runs, (pair) => card(pair, [2, 5], true))}
            byEar
          />
        ),
      }}
    />
  );
}
