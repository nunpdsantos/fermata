import { useWords } from '../words';
import { deal } from './cards';
import { Echoes } from './Hunt';
import { CLOSE, DOWN, FAR, FIND_IT, sizeOf, type Pair } from './intervals';
import { LessonFrame, type StepProps } from './parts';
import { usePlace } from './place';
import { Quiz } from './reading';
import { useIntervals } from './useIntervals';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "By ear alone": which interval it was, going up and going down, and then its second note found. */
export default function GuessLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('guess');
  const say = usePhrases();
  const { card, quiz, ask, long, name } = useIntervals(player);
  const guess = (
    props: StepProps,
    label: string,
    pairs: readonly Pair[],
    sizes: readonly number[],
    copy: string,
  ) => (
    <Quiz
      {...props}
      {...quiz}
      label={label}
      ask={ask}
      copy={copy}
      cards={deal(pairs, runs, (pair) => card(pair, sizes, true))}
      byEar
    />
  );
  const up = w('Going up', 'A subir', 'Subiendo');
  return (
    <LessonFrame
      id="guess"
      player={player}
      screens={{
        near: (props) =>
          guess(
            props,
            up,
            CLOSE,
            [2, 3, 5],
            w('A 3rd skips one note.', 'A 3.ª salta uma nota.', 'La 3.ª salta una nota.'),
          ),
        far: (props) =>
          guess(
            props,
            up,
            FAR,
            [4, 5, 8],
            w('Listen for the width.', 'Repara na largura.', 'Fíjate en la distancia.'),
          ),
        down: (props) =>
          guess(
            props,
            w('Going down', 'A descer', 'Bajando'),
            DOWN,
            [2, 3, 5],
            w('The cuckoo sings a 3rd.', 'O cuco canta uma 3.ª.', 'El cuco canta una 3.ª.'),
          ),
        find: (props) => (
          <Echoes
            {...props}
            label={say.find}
            rounds={FIND_IT}
            staff={{}}
            won={w('All four, by ear', 'As quatro, de ouvido', 'Las cuatro, de oído')}
            after={(round) => {
              const pair = FIND_IT[round];
              return pair.map(name).join('–') + ': ' + long(sizeOf(pair)) + '.';
            }}
          />
        ),
      }}
    />
  );
}
