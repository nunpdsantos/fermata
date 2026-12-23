import { useWords } from '../words';
import { LessonFrame } from './parts';
import { InTime, ReadLine } from './reading';
import { CUCKOO, DANCE, oompah } from './keeping';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "A little dance": three lines read, then all of them with a band. */
export default function DanceLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const line = { ask: say.read, meter: true };
  return (
    <LessonFrame
      id="dance"
      player={player}
      screens={{
        one: (props) => (
          <ReadLine
            {...props}
            {...line}
            label={say.line + 1}
            copy={w('Pass over the rests.', 'Salta as pausas.', 'Salta los silencios.')}
            {...CUCKOO[0]}
            won={w('A cuckoo calls', 'Canta um cuco', 'Canta un cuco')}
          />
        ),
        two: (props) => (
          <ReadLine
            {...props}
            {...line}
            label={say.line + 2}
            {...CUCKOO[1]}
            won={w('And another', 'E outra', 'Y otra')}
          />
        ),
        three: (props) => (
          <ReadLine
            {...props}
            {...line}
            label={say.line + 3}
            {...CUCKOO[2]}
            won={w('You have all of it', 'Já tens tudo', 'Ya la tienes entera')}
            end
          />
        ),
        dance: (props) => (
          <InTime
            {...props}
            label={w('With a band', 'Com uma banda', 'Con una banda')}
            ask={w('Now play it to dance', 'Agora toca para dançar', 'Ahora toca para bailar')}
            copy={say.three}
            tunes={[DANCE]}
            band={oompah}
            won={w('You kept the dance going', 'A dança não parou', 'El baile no ha parado')}
            wonCopy={<cite>Kuckuck, Kuckuck</cite>}
            meter
            end
          />
        ),
      }}
    />
  );
}
