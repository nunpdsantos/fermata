import { useWords } from '../words';
import { deal, type Card } from './cards';
import { JOURNEY, strummed, THERE_AND_BACK, type Place } from './chords';
import { Journey } from './Journey';
import { DUSK, G_SHARP, IN_HAND, KINGS, PULLS } from './minors';
import { PadLine } from './PadLine';
import { PadTime } from './PadTime';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { Quiz, ReadLine } from './reading';
import { tone } from '../music';
import { useChords } from './useChords';
import { useNames } from './useNames';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const PADS: readonly Place[] = [1, 4, 5];
/** The minor chord on E: without the note that leads home. */
const SOFT = [64, 67, 71].map(tone);
/** "Home in minor": the same way there and back, and the one note that leads home. */
export default function DuskLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('dusk');
  const { name, shape, piano } = useChords(player, true);
  const note = useNames();
  const soft = name(5) + 'm';
  const hear = ({ right }: Card, finished?: () => void) => {
    const five = right ? (piano ? SOFT : player.shape('Em').notes) : shape(5).notes;
    player.phrase(
      'card',
      strummed([shape(1).notes, five, shape(1).notes], [2, 2, 3], GAP, { guitar: !piano }),
      finished,
    );
  };
  return (
    <LessonFrame
      id="dusk"
      player={player}
      screens={{
        hear: (props) => (
          <Journey
            {...props}
            label={say.watch}
            ask={
              w('Hear chords in ', 'Ouve acordes em ', 'Oye acordes en ') +
              note(9) +
              w(' minor', ' menor', ' menor')
            }
            copy={w(
              'Two of the three are minor.',
              'Dois dos três são menores.',
              'Dos de los tres son menores.',
            )}
            chords={JOURNEY}
            feels={[
              w('Home', 'Em casa', 'En casa'),
              w('Out for a walk', 'A passear', 'De paseo'),
              w('It wants to go home', 'Quer voltar a casa', 'Quiere volver a casa'),
              w('Home again', 'Outra vez em casa', 'Otra vez en casa'),
            ]}
            won={name(5) + w(' leads back to ', ' leva de volta a ', ' lleva de vuelta a ') + name(1)}
            dark
          />
        ),
        five: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={name(5) + w(' or ', ' ou ', ' o ') + soft + '?'}
            first={w('Listen to the middle one', 'Ouve o do meio', 'Escucha el del medio')}
            copy={
              name(5) +
              w(' has ', ' tem ', ' tiene ') +
              note(G_SHARP) +
              w(', which pulls home.', ', que puxa para casa.', ', que tira hacia casa.')
            }
            cards={deal(PULLS, runs, (pulls) => {
              const it = pulls ? name(5) : soft;
              return {
                notes: [],
                chart: { chords: [1, 5, 1], names: [name(1), it, name(1)], hidden: [1] },
                options: [{ label: name(5) }, { label: soft }],
                right: pulls ? 0 : 1,
                yes: say.yes + it,
                no: w('No, it was ', 'Não, foi ', 'No, era ') + it,
              };
            })}
            hear={hear}
            byEar
            more={w('Another one', 'Outra vez', 'Otra vez')}
          />
        ),
        press: (props) => (
          <PadLine
            {...props}
            label={w('Read and play', 'Lê e toca', 'Lee y toca')}
            copy={w(
              'A small m means minor.',
              'Um m pequeno quer dizer menor.',
              'Una m pequeña quiere decir menor.',
            )}
            line={{ chords: THERE_AND_BACK, beats: THERE_AND_BACK.map(() => 4) }}
            pads={PADS}
            won={w('There and back, in minor', 'Ida e volta, em menor', 'Ida y vuelta, en menor')}
            dark
          />
        ),
        hand: (props) => (
          <ReadLine
            {...props}
            {...IN_HAND[piano ? 'piano' : 'guitar']}
            label={w('In your hand', 'Na tua mão', 'En tu mano')}
            ask={w('The chords, note by note', 'Os acordes, nota a nota', 'Los acordes, nota a nota')}
            copy={([1, 4, 5, 1] as const).map(name).join(' · ')}
            won={
              piano
                ? w('Three chords, one hand', 'Três acordes, uma mão', 'Tres acordes, una mano')
                : w('Three broken chords', 'Três acordes, nota a nota', 'Tres acordes, nota a nota')
            }
            wonCopy={w('Now press them in time.', 'Agora a tempo.', 'Ahora a tiempo.')}
            guided
            meter
          />
        ),
        time: (props) => (
          <PadTime
            {...props}
            label={say.time.label}
            ask={w('Play the chords in time', 'Toca os acordes a tempo', 'Toca los acordes a tiempo')}
            line={DUSK}
            pads={PADS}
            won={w('You changed in time', 'Mudaste a tempo', 'Has cambiado a tiempo')}
            dark
          />
        ),
        kings: (props) => (
          <PadTime
            {...props}
            label={say.time.label}
            ask={w('Press once every 3 beats', 'Um toque a cada 3 tempos', 'Un toque cada 3 tiempos')}
            line={KINGS}
            pads={[1, 5]}
            won={w('You played along', 'Acompanhaste a melodia', 'Has acompañado la melodía')}
            wonCopy="We Three Kings"
            dark
          />
        ),
      }}
    />
  );
}
