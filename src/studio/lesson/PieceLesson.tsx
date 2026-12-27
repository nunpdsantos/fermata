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
            copy={title}
            won={w('One half is ready', 'Uma metade já está', 'Una mitad ya está')}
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
            won={w('And that is the other half', 'E essa é a outra metade', 'Y esa es la otra mitad')}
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
        time: (props) => <HandsInTime {...props} {...say.time} whole={whole} slow={slow} wonCopy={title} />,
      }}
    />
  );
}
