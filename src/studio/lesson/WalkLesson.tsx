import { useWords } from '../words';
import { HandsInTime, ReadHands } from './BothHands';
import { LessonFrame } from './parts';
import { ANSWERS, HALVES } from './together';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const BOTH = ['right', 'left'] as const;
/** "The bass moves": two notes to a bar under the tune, and then its own line while the tune waits. */
export default function WalkLesson() {
  const player = usePlayer();
  const way = player.piano ? 'piano' : 'guitar';
  const { w } = useWords();
  const say = usePhrases();
  const star = (
    <cite>
      {w('Twinkle, Twinkle, Little Star', 'Brilha, brilha, estrelinha', 'Estrellita, ¿dónde estás?')}
    </cite>
  );
  const saints = <cite>When the Saints Go Marching In</cite>;
  return (
    <LessonFrame
      id="walk"
      player={player}
      screens={{
        half: (props) => (
          <ReadHands
            {...props}
            label={w('Two to a bar', 'Dois por compasso', 'Dos por compás')}
            lines={[HALVES[way]]}
            whole={HALVES[way]}
            hands={BOTH}
            copy={w(
              'One bass note for every two of the tune.',
              'Uma nota do baixo para duas da melodia.',
              'Una nota del bajo por cada dos de la melodía.',
            )}
            won={w('The bass goes along', 'O baixo acompanha', 'El bajo acompaña')}
            wonCopy={star}
          />
        ),
        time: (props) => (
          <HandsInTime {...props} {...say.time} whole={HALVES[way]} slow={1.3} wonCopy={star} />
        ),
        long: (props) => (
          <ReadHands
            {...props}
            label={w('The other way round', 'Ao contrário', 'Al revés')}
            lines={[ANSWERS[way]]}
            whole={ANSWERS[way]}
            hands={BOTH}
            copy={w(
              'The tune holds, and the bass answers.',
              'A melodia segura, e o baixo responde.',
              'La melodía aguanta y el bajo responde.',
            )}
            won={w('Now one leads, now the other', 'Ora manda uma, ora outra', 'Ahora manda una, ahora otra')}
            wonCopy={saints}
          />
        ),
        swap: (props) => (
          <HandsInTime {...props} {...say.time} whole={ANSWERS[way]} slow={1.2} wonCopy={saints} />
        ),
      }}
    />
  );
}
