import { useWords } from '../words';
import { HandsInTime, ReadHands } from './BothHands';
import { LessonFrame } from './parts';
import { JOY, SAME, UNDER } from './together';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const BOTH = ['right', 'left'] as const;
/** "Both together": two notes at once, then one long note under several, and a tune with its bass. */
export default function BothLesson() {
  const player = usePlayer();
  const { piano } = player;
  const way = piano ? 'piano' : 'guitar';
  const { w } = useWords();
  const say = usePhrases();
  const buns = <cite>Hot Cross Buns</cite>;
  const joy = <cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>;
  return (
    <LessonFrame
      id="both"
      player={player}
      screens={{
        same: (props) => (
          <ReadHands
            {...props}
            label={w('At the same time', 'Ao mesmo tempo', 'A la vez')}
            lines={[SAME[way]]}
            whole={SAME[way]}
            hands={BOTH}
            copy={
              piano
                ? w(
                    'What stands in line is played together.',
                    'O que está alinhado toca-se junto.',
                    'Lo que está alineado se toca junto.',
                  )
                : w(
                    'Pinch: thumb and finger together.',
                    'Em pinça: polegar e dedo juntos.',
                    'En pinza: pulgar y dedo juntos.',
                  )
            }
            won={w('Two notes at once', 'Duas notas ao mesmo tempo', 'Dos notas a la vez')}
          />
        ),
        under: (props) => (
          <ReadHands
            {...props}
            label={w('Long and short', 'Longas e curtas', 'Largas y cortas')}
            lines={[UNDER[way]]}
            whole={UNDER[way]}
            hands={BOTH}
            copy={w(
              'The low note goes on under the tune.',
              'A nota grave continua por baixo da melodia.',
              'La nota grave sigue debajo de la melodía.',
            )}
            won={w('The bass waits, the tune goes', 'O baixo espera, a melodia anda', 'El bajo espera, la melodía anda')}
            wonCopy={buns}
          />
        ),
        beat: (props) => (
          <HandsInTime {...props} {...say.time} whole={UNDER[way]} slow={1.3} wonCopy={buns} />
        ),
        tune: (props) => (
          <ReadHands
            {...props}
            label={say.tune}
            lines={[JOY[way]]}
            whole={JOY[way]}
            hands={BOTH}
            copy={joy}
            won={w('Melody and bass', 'Melodia e baixo', 'Melodía y bajo')}
            wonCopy={joy}
          />
        ),
        time: (props) => (
          <HandsInTime {...props} {...say.time} whole={JOY[way]} slow={1.3} wonCopy={joy} />
        ),
      }}
    />
  );
}
