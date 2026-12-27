import { useWords } from '../words';
import { deal } from './cards';
import { Meet } from './Meet';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { LOW } from './together';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "The low notes": the left hand reads the bass clef, or the thumb the three low strings. */
export default function BassLesson() {
  const player = usePlayer();
  const { piano } = player;
  const { w } = useWords();
  const { runs } = usePlace('bass');
  const say = usePhrases();
  const name = useNames();
  const { clef, span, meet, name: names, line, tune } = LOW[piano ? 'piano' : 'guitar'];
  const its = { clef, span };
  const octave = useOctave(player, span, clef);
  const song = <cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>;
  return (
    <LessonFrame
      id="bass"
      player={player}
      screens={{
        meet: (props) => (
          <Meet
            {...props}
            {...its}
            label={piano ? w('The bass clef', 'A clave de Fá', 'La clave de Fa') : say.meet}
            notes={meet}
            hints={
              piano
                ? [
                    w('The two dots hold it.', 'Está entre os dois pontos.', 'Está entre los dos puntos.'),
                    w(
                      'Your left little finger goes here.',
                      'Aqui fica o dedo mindinho da mão esquerda.',
                      'Aquí va el meñique de la mano izquierda.',
                    ),
                    w('And your left thumb.', 'E aqui o polegar.', 'Y aquí el pulgar.'),
                  ]
                : [
                    w(
                      'The 4th string from the thinnest, open.',
                      'A 4.ª corda a contar da mais fina, solta.',
                      'La 4.ª cuerda desde la más fina, al aire.',
                    ),
                    w(
                      'The next one, the 5th, open.',
                      'A seguinte, a 5.ª, solta.',
                      'La siguiente, la 5.ª, al aire.',
                    ),
                    w(
                      'The thickest, the 6th, open.',
                      'A mais grossa, a 6.ª, solta.',
                      'La más gruesa, la 6.ª, al aire.',
                    ),
                  ]
            }
            won={w('Three notes to count from', 'Três notas para contar', 'Tres notas para contar')}
            wonCopy={
              piano
                ? w(
                    'Five fingers, five white keys.',
                    'Cinco dedos, cinco teclas brancas.',
                    'Cinco dedos, cinco teclas blancas.',
                  )
                : w('Your thumb plays all three.', 'É o polegar que as toca.', 'Las tres las toca el pulgar.')
            }
            hear={say.hear}
          />
        ),
        name: (props) => (
          <Quiz
            {...props}
            label={say.name}
            ask={say.what}
            cards={deal(names, runs, ({ note, from }) => ({
              ...its,
              notes: [{ n: note }],
              shown: [{ n: note, name: name(note) }],
              options: from.map((n) => ({ label: name(n) })),
              right: from.indexOf(note),
              yes: say.yes + name(note),
              no: say.no + name(note),
            }))}
            hear={(card, finished) =>
              player.line(
                'card',
                card.notes.map(({ n }) => octave.tone(n)),
                {},
                finished,
              )
            }
            more={say.other}
            named
            help
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...its}
            label={
              piano
                ? w('Left hand', 'Mão esquerda', 'Mano izquierda')
                : w('With your thumb', 'Com o polegar', 'Con el pulgar')
            }
            notes={line}
            won={w('Low notes, read', 'Notas graves, lidas', 'Notas graves, leídas')}
          />
        ),
        tune: (props) => (
          <ReadLine
            {...props}
            {...its}
            {...tune}
            label={say.tune}
            copy={song}
            won={w('The tune can go low', 'A melodia pode ir ao grave', 'La melodía puede ir al grave')}
            wonCopy={song}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime {...props} {...say.time} tunes={[{ ...tune, ...its }]} wonCopy={song} meter end />
        ),
      }}
    />
  );
}
