import { useWords } from '../words';
import { deal } from './cards';
import { countsOf } from './keeping';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import { BONNIE, BONNIE_SPAN, SIXTH_SPAN, SIXTHS_HEARD, SIXTHS_SEEN, TIED, tiesOf, UPSIDE } from './readings';
import { InTime, Quiz, ReadLine, Watch } from './reading';
import { Stack } from './Stack';
import { useIntervals } from './useIntervals';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const SIZES = [8, 9];
/** "Sixths": a third turned over, major and minor, by ear and by sight. */
export default function SixthLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('sixth');
  const say = usePhrases();
  const { quiz, name, notes, second, widths } = useIntervals(player);
  const third = (size: number) =>
    size === 4
      ? w('a major third', 'uma terceira maior', 'una tercera mayor')
      : w('a minor third', 'uma terceira menor', 'una tercera menor');
  const sixth = (size: number) =>
    size === 9
      ? w('A major sixth', 'Uma sexta maior', 'Una sexta mayor')
      : w('A minor sixth', 'Uma sexta menor', 'Una sexta menor');
  const song = <cite>My Bonnie</cite>;
  const ask = w('Major or minor sixth?', 'Sexta maior ou menor?', '¿Sexta mayor o menor?');
  return (
    <LessonFrame
      id="sixth"
      player={player}
      screens={{
        turn: (props) => (
          <Stack
            {...props}
            label={w('Turn it over', 'Inverte', 'Dale la vuelta')}
            rounds={UPSIDE.map(({ low, high }) => ({
              ask:
                w('Play ', 'Toca o ', 'Toca el ') +
                name(low) +
                w(' above ', ' acima do ', ' por encima de ') +
                name(high),
              copy: `${name(low)}–${name(high)}: ${third(high - low)}.`,
              given: [high],
              want: [low + 12],
              chord: [high, low + 12],
              won: sixth(low + 12 - high),
              wonCopy:
                w('It was ', 'Era ', 'Era ') +
                third(high - low) +
                w(', turned over.', ', invertida.', ', invertida.'),
            }))}
            more={w('Another third', 'Outra terceira', 'Otra tercera')}
            span={SIXTH_SPAN}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            ask={ask}
            first={w('Listen: major or minor?', 'Ouve: maior ou menor?', 'Escucha: ¿mayor o menor?')}
            copy={w(
              '“My Bonnie” begins with a major one.',
              '“My Bonnie” começa com uma maior.',
              '“My Bonnie” empieza con una mayor.',
            )}
            cards={deal(SIXTHS_HEARD, runs, (pair) => ({
              notes: second(pair),
              shown: notes(pair),
              ...widths(SIZES, pair[1] - pair[0]),
            }))}
            byEar
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={ask}
            copy={
              w('No ♯ or ♭: ', 'Sem ♯ nem ♭: ', 'Sin ♯ ni ♭: ') +
              `${name(4)}–${name(5)}` +
              w(' and ', ' e ', ' y ') +
              `${name(11)}–${name(12)}` +
              w(' inside, minor.', ' dentro, menor.', ' dentro, menor.')
            }
            cards={deal(SIXTHS_SEEN, runs, (pair) => ({
              notes: pair.map((n) => ({ n })),
              shown: notes(pair),
              ...widths(SIZES, pair[1] - pair[0]),
            }))}
          />
        ),
        // The song after it is the first with a tie.
        tie: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Hear a note that goes on', 'Ouve a nota que continua', 'Oye la nota que sigue')}
            copy={w(
              'The curve joins two into one.',
              'A curva faz de duas uma só.',
              'La curva hace de dos una sola.',
            )}
            won={w('Two notes, one sound', 'Duas notas, um só som', 'Dos notas, un solo sonido')}
            wonCopy={w(
              'Press once, and hold for both.',
              'Toca uma vez e segura as duas.',
              'Toca una vez y mantén las dos.',
            )}
            tune={TIED}
            names={countsOf(TIED, '')}
            beat
            meter
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...joined(BONNIE.slice(0, 2))}
            label={say.read}
            ask={w('Begin with a major sixth', 'Começa com uma sexta maior', 'Empieza con una sexta mayor')}
            copy={song}
            lines={BONNIE.slice(0, 2).map((l) => l.notes.length)}
            ties={tiesOf(BONNIE.slice(0, 2))}
            bar={3}
            up={1}
            span={BONNIE_SPAN}
            won={w('My Bonnie, over the ocean', 'My Bonnie, para lá do mar', 'My Bonnie, allende el mar')}
            wonCopy={w('An old Scottish song.', 'Uma velha canção escocesa.', 'Una vieja canción escocesa.')}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[{ ...joined(BONNIE), ties: tiesOf(BONNIE), bar: 3, up: 1, span: BONNIE_SPAN }]}
            wonCopy={song}
            meter
            end
          />
        ),
      }}
    />
  );
}
