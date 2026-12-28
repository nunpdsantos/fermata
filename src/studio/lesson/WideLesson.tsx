import { useWords } from '../words';
import { deal } from './cards';
import { JUMP, JUMPY, sizeOf, WIDE, WIDE_HEARD, WIDE_SEEN } from './intervals';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz, Watch } from './reading';
import { useIntervals } from './useIntervals';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Wide jumps": the sixth, the seventh and the octave. */
export default function WideLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('wide');
  const say = usePhrases();
  const { card, quiz, ask, count, from, long, name, white } = useIntervals(player);
  return (
    <LessonFrame
      id="wide"
      player={player}
      screens={{
        hear: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Hear the jumps', 'Ouve os saltos', 'Escucha los saltos')}
            copy={<cite>The Entertainer</cite>}
            tune={JUMPY}
            names={JUMPY.notes.map((n, i) => (i > 1 && JUMP.includes(n) ? name(n) : ''))}
            won={w('Each jump is ', 'Cada salto é ', 'Cada salto es ') + long(sizeOf(JUMP))}
            wonCopy={`${name(JUMP[0])}–${name(JUMP[1])}.`}
          />
        ),
        play: (props) => (
          <Reach
            {...props}
            label={w('Jump', 'Salta', 'Salta')}
            copy={white}
            asks={WIDE.map((pair) => ({ from: pair[0], to: pair[1], ask: from(pair) }))}
            won={w('The widest jumps', 'Os maiores saltos', 'Los saltos más grandes')}
            wonCopy={w(
              'An octave: the same name again.',
              'Uma oitava: o mesmo nome.',
              'Una octava: el mismo nombre.',
            )}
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
              'The two notes of an octave sound alike.',
              'As duas notas de uma oitava são parecidas.',
              'Las dos notas de una octava se parecen.',
            )}
            cards={deal(WIDE_HEARD, runs, (pair) => card(pair, [3, 6, 8], true))}
            byEar
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={ask}
            copy={count}
            cards={deal(WIDE_SEEN, runs, (pair) => card(pair, [6, 7, 8]))}
          />
        ),
      }}
    />
  );
}
