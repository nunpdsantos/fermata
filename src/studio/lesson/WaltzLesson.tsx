import { useWords } from '../words';
import { HandsInTime, HearHands, ReadHands } from './BothHands';
import { LessonFrame } from './parts';
import { WALTZ } from './together';
import { useHandNames } from './useHandNames';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const BOTH = ['right', 'left'] as const;
/** "Bass, then chord": what the band played under the little dance of grade 1, in the learner's own hands. */
export default function WaltzLesson() {
  const player = usePlayer();
  const { piano } = player;
  const way = piano ? 'piano' : 'guitar';
  const { w } = useWords();
  const say = usePhrases();
  const names = useHandNames(piano);
  const waltz = WALTZ[way];
  const how = piano
    ? w(
        'Little finger, then the other two.',
        'O mindinho, depois os outros dois.',
        'El meñique, luego los otros dos.',
      )
    : w(
        'The thumb, then two fingers at once.',
        'O polegar, depois dois dedos juntos.',
        'El pulgar, luego dos dedos juntos.',
      );
  return (
    <LessonFrame
      id="waltz"
      player={player}
      screens={{
        hear: (props) => (
          <HearHands
            {...props}
            label={say.watch}
            whole={waltz}
            copy={w('One, two, three: a waltz.', 'Um, dois, três: uma valsa.', 'Un, dos, tres: un vals.')}
            about={
              piano
                ? {
                    right: w('The tune.', 'A melodia.', 'La melodía.'),
                    left: w(
                      'A low note, then its chord twice.',
                      'Uma nota grave, depois o acorde duas vezes.',
                      'Una nota grave, luego el acorde dos veces.',
                    ),
                    both: 'Kuckuck, Kuckuck',
                  }
                : {
                    right: w('The chord, twice.', 'O acorde, duas vezes.', 'El acorde, dos veces.'),
                    left: w('One low note.', 'Uma nota grave.', 'Una nota grave.'),
                    both: w('Bass, chord, chord.', 'Baixo, acorde, acorde.', 'Bajo, acorde, acorde.'),
                  }
            }
            won={w('Low, high, high', 'Grave, agudo, agudo', 'Grave, agudo, agudo')}
            wonCopy={w('That is how a waltz goes.', 'É assim que anda uma valsa.', 'Así va un vals.')}
          />
        ),
        left: (props) => (
          <ReadHands
            {...props}
            label={piano ? names.left : names.both}
            lines={[waltz]}
            whole={waltz}
            hands={piano ? ['left'] : BOTH}
            copy={how}
            won={w('Your hand keeps the waltz', 'A tua mão leva a valsa', 'Tu mano lleva el vals')}
          />
        ),
        both: (props) => (
          <ReadHands
            {...props}
            label={piano ? names.both : w('Once more', 'Mais uma vez', 'Una vez más')}
            lines={[waltz]}
            whole={waltz}
            hands={BOTH}
            copy={
              piano ? (
                <cite>Kuckuck, Kuckuck</cite>
              ) : (
                w('Let the low note ring.', 'Deixa soar a nota grave.', 'Deja sonar la nota grave.')
              )
            }
            won={
              piano
                ? w('A tune over a waltz', 'Uma melodia numa valsa', 'Una melodía sobre un vals')
                : w('It almost plays itself', 'Quase se toca sozinha', 'Casi se toca solo')
            }
          />
        ),
        time: (props) => <HandsInTime {...props} {...say.time} whole={waltz} slow={1.2} />,
      }}
    />
  );
}
