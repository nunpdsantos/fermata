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
  const { piano, opens } = player;
  const { w } = useWords();
  const { runs } = usePlace('bass');
  const say = usePhrases();
  const name = useNames();
  const { clef, span, meet, name: names, line, tune } = LOW[piano ? 'piano' : 'guitar'];
  const its = { clef, span };
  const octave = useOctave(player, span, clef);
  const song = <cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>;
  /** Where a note is, on the string it is nearest the nut on: not every tuning has it open. */
  const string = (n: number) => {
    const i = opens.filter((open) => open <= 48 + n).length - 1;
    const fret = 48 + n - opens[i];
    const at = fret ? w(`fret ${fret}`, `traste ${fret}`, `traste ${fret}`) : w('open', 'solta', 'al aire');
    const which = 6 - i;
    return which === 6
      ? w(`The thickest, the 6th, ${at}.`, `A mais grossa, a 6.ª, ${at}.`, `La más gruesa, la 6.ª, ${at}.`)
      : which === 4
        ? w(
            `The 4th string from the thinnest, ${at}.`,
            `A 4.ª corda a contar da mais fina, ${at}.`,
            `La 4.ª cuerda desde la más fina, ${at}.`,
          )
        : w(`The ${which}th string, ${at}.`, `A ${which}.ª corda, ${at}.`, `La ${which}.ª cuerda, ${at}.`);
  };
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
                : meet.map(string)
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
