import { DUETS } from '../front/duets';
import { useWords } from '../words';
import { HandsInTime, ReadHands } from './BothHands';
import { wholeOf } from './duet';
import { LessonFrame } from './parts';
import { useHandNames } from './useHandNames';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Your first piece": how every piece after it is learnt, a hand at a time, the two together, and with the beat. */
export default function PieceLesson() {
  const player = usePlayer();
  const { piano } = player;
  const { w } = useWords();
  const say = usePhrases();
  const names = useHandNames(piano);
  const piece = DUETS.find((p) => p.id === (piano ? 'hands-cuckoo' : 'thumb-waltz'))!;
  const { name, slow } = piece;
  // Of the waltz the first half: the whole of it waits among the songs.
  const lines = piano ? piece.lines : piece.lines.slice(0, 2);
  const whole = wholeOf(lines);
  const title = <cite>{typeof name === 'string' ? name : w(...name)}</cite>;
  const its = { lines, whole, slow };
  // The waltz is the first piece of the course counted in eighth notes.
  const first = piano
    ? title
    : w(
        '3/8: three eighth notes in a measure.',
        '3/8: três colcheias por compasso.',
        '3/8: tres corcheas por compás.',
      );
  const last = piano
    ? title
    : w(
        'Half of the waltz. All of it is in Songs.',
        'Metade da valsa. Inteira, está em Canções.',
        'La mitad del vals. Entero, en Canciones.',
      );
  return (
    <LessonFrame
      id="piece"
      player={player}
      screens={{
        right: (props) => (
          <ReadHands
            {...props}
            {...its}
            label={names.right}
            hands={['right']}
            copy={first}
            won={w('One part is ready', 'Uma parte já está', 'Una parte ya está')}
            wonCopy={title}
          />
        ),
        left: (props) => (
          <ReadHands
            {...props}
            {...its}
            label={names.left}
            hands={['left']}
            copy={title}
            won={w('And that is the other one', 'E essa é a outra', 'Y esa es la otra')}
            wonCopy={title}
          />
        ),
        both: (props) => (
          <ReadHands
            {...props}
            {...its}
            label={names.both}
            hands={['right', 'left']}
            copy={title}
            won={w('Your first piece', 'A tua primeira peça', 'Tu primera pieza')}
            wonCopy={title}
          />
        ),
        time: (props) => <HandsInTime {...props} {...say.time} whole={whole} slow={slow} wonCopy={last} />,
      }}
    />
  );
}
