import { GAP } from './pulse';
import { useWords } from '../words';
import { deal, type Card } from './cards';
import { ENDS, FOUR_OR_FIVE, JOURNEY, strummed, THERE_AND_BACK, type Place } from './chords';
import { Journey } from './Journey';
import { PadLine } from './PadLine';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Quiz } from './reading';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "The way home": a key's three main chords, and the one they lead back to. */
export default function HomeLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('home');
  const { name, shape, piano } = useChords(player);
  const line = (chords: readonly Place[], hidden: readonly number[]) => ({
    notes: [],
    chart: { chords, names: chords.map(name), hidden },
  });
  const hear = ({ chart }: Card, finished?: () => void) =>
    player.phrase(
      'card',
      strummed(
        chart!.chords.map((c) => shape(c).notes),
        chart!.chords.map(() => 1.5),
        GAP,
        { guitar: !piano },
      ),
      finished,
    );
  const quiz = { label: say.ears, byEar: true, hear, more: w('Another one', 'Outra vez', 'Otra vez') };
  return (
    <LessonFrame
      id="home"
      player={player}
      screens={{
        hear: (props) => (
          <Journey
            {...props}
            label={say.watch}
            ask={w('Hear the music come home', 'Ouve a música voltar a casa', 'Escucha la vuelta a casa')}
            copy={w(
              'Three chords, four bars.',
              'Três acordes, quatro compassos.',
              'Tres acordes, cuatro compases.',
            )}
            chords={JOURNEY}
            feels={[
              w('Home', 'Em casa', 'En casa'),
              w('Out for a walk', 'A passear', 'De paseo'),
              w('It wants to go home', 'Quer voltar a casa', 'Quiere volver a casa'),
              w('Home again', 'Outra vez em casa', 'Otra vez en casa'),
            ]}
            won={name(5) + w(' leads back to ', ' leva de volta a ', ' lleva de vuelta a ') + name(1)}
          />
        ),
        end: (props) => (
          <Quiz
            {...props}
            {...quiz}
            ask={w('Did it come home?', 'Voltou a casa?', '¿Ha vuelto a casa?')}
            copy={w('Home is ', 'A casa é ', 'La casa es ') + name(1) + '.'}
            cards={deal(ENDS, runs, (chords) => {
              const home = chords.at(-1) === 1;
              return {
                ...line(chords, [1, 2, 3]),
                options: [
                  { label: w('Home', 'Em casa', 'En casa') },
                  { label: w('Not yet', 'Ainda não', 'Aún no') },
                ],
                right: home ? 0 : 1,
                yes: home
                  ? w('Yes, home', 'Sim, em casa', 'Sí, en casa')
                  : w('Right, not yet', 'Certo, ainda não', 'Eso, aún no'),
                no: home
                  ? w('No, it is home', 'Não, está em casa', 'No, está en casa')
                  : w('No, not yet', 'Não, ainda não', 'No, aún no'),
              };
            })}
          />
        ),
        which: (props) => (
          <Quiz
            {...props}
            {...quiz}
            ask={w('Which came after ', 'Qual veio depois de ', '¿Cuál va después de ') + name(1) + '?'}
            first={w('Listen to two chords', 'Ouve dois acordes', 'Escucha dos acordes')}
            cards={deal(FOUR_OR_FIVE, runs, (place) => ({
              ...line([1, place], [1]),
              options: [{ label: name(4) }, { label: name(5) }],
              right: place === 4 ? 0 : 1,
              yes: say.yes + name(place),
              no: w('No, it was ', 'Não, foi ', 'No, era ') + name(place),
            }))}
          />
        ),
        press: (props) => (
          <PadLine
            {...props}
            label={w('Read and play', 'Lê e toca', 'Lee y toca')}
            copy={w('Two rows of four.', 'Duas filas de quatro.', 'Dos filas de cuatro.')}
            line={{ chords: THERE_AND_BACK, beats: THERE_AND_BACK.map(() => 4) }}
            pads={[1, 4, 5]}
            won={w('There and back', 'Ida e volta', 'Ida y vuelta')}
            wonCopy={w(
              'Many songs need only these three.',
              'Muitas canções só precisam destes três.',
              'Muchas canciones solo necesitan estos tres.',
            )}
          />
        ),
      }}
    />
  );
}
