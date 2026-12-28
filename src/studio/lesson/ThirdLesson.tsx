import { useWords } from '../words';
import { deal, type Card } from './cards';
import {
  CUCKOOS,
  MAJOR_THIRD,
  MAJORS,
  MINOR_THIRD,
  MINORS,
  THIRDS,
  WHITE_THIRDS,
  type Pair,
} from './intervals';
import { LessonFrame, type StepProps } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz, ReadLine } from './reading';
import { FLATS } from './scales';
import { useIntervals } from './useIntervals';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Two kinds of third": four half steps or three, on the instrument, by ear, and on the staff, where they look the same. */
export default function ThirdLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('third');
  const say = usePhrases();
  const { quiz, name, notes, second } = useIntervals(player);
  const major = w('Major', 'Maior', 'Mayor');
  const minor = w('Minor', 'Menor', 'Menor');
  const card = (pair: Pair, byEar: boolean): Card => {
    const isMajor = Math.abs(pair[1] - pair[0]) === MAJOR_THIRD;
    const it = (isMajor ? major : minor).toLowerCase();
    return {
      notes: byEar ? second(pair) : notes(pair),
      shown: notes(pair),
      options: [{ label: major }, { label: minor }],
      right: isMajor ? 0 : 1,
      yes: say.yes + it,
      no: w('No, ', 'Não, ', 'No, ') + it,
    };
  };
  const steps = (props: StepProps, pairs: readonly Pair[], size: number, won: string, wonCopy: string) => (
    <Reach
      {...props}
      label={w('Half steps', 'Meios-tons', 'Semitonos')}
      copy={
        player.piano
          ? w(
              'The next key counts as 1.',
              'A tecla a seguir conta como 1.',
              'La tecla de al lado cuenta como 1.',
            )
          : w(
              'One fret up counts as 1.',
              'Um traste acima conta como 1.',
              'Un traste más arriba cuenta como 1.',
            )
      }
      asks={pairs.map(([from, to]) => ({
        from,
        to,
        ask: w(
          `Go up ${size} half steps from ${name(from)}`,
          `Do ${name(from)}, sobe ${size} meios-tons`,
          `Sube ${size} semitonos desde ${name(from)}`,
        ),
      }))}
      flats={FLATS}
      won={won}
      wonCopy={wonCopy}
      hear={say.hear}
      counted
    />
  );
  const inside = [
    [4, 5],
    [11, 12],
  ].map((pair) => pair.map(name).join('–'));
  return (
    <LessonFrame
      id="third"
      player={player}
      screens={{
        major: (props) =>
          steps(
            props,
            MAJORS,
            MAJOR_THIRD,
            w('That is a major third', 'É uma terceira maior', 'Es una tercera mayor'),
            w('Always four half steps.', 'São sempre quatro meios-tons.', 'Siempre cuatro semitonos.'),
          ),
        minor: (props) =>
          steps(
            props,
            MINORS,
            MINOR_THIRD,
            w('That is a minor third', 'É uma terceira menor', 'Es una tercera menor'),
            w('One half step less.', 'Menos um meio-tom.', 'Un semitono menos.'),
          ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            ask={w('Major or minor third?', 'Terceira maior ou menor?', '¿Tercera mayor o menor?')}
            first={w('Listen: major or minor?', 'Ouve: maior ou menor?', 'Escucha: ¿mayor o menor?')}
            copy={w('Minor is narrower.', 'A menor é mais estreita.', 'La menor es más estrecha.')}
            cards={deal(THIRDS, runs, (pair) => card(pair, true))}
            byEar
          />
        ),
        cuckoo: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            ask={
              w('Play two cuckoos: ', 'Toca dois cucos: ', 'Toca dos cucos: ') +
              CUCKOOS.length +
              w(' notes', ' notas', ' notas')
            }
            copy={w('Thirds, going down.', 'Terceiras, a descer.', 'Terceras, bajando.')}
            notes={CUCKOOS}
            won={w('Both kinds of third', 'Os dois tipos de terceira', 'Los dos tipos de tercera')}
            wonCopy={
              `${name(4)}–${name(0)}: ` +
              major.toLowerCase() +
              `. ${name(7)}–${name(4)}: ` +
              minor.toLowerCase() +
              '.'
            }
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={w('Major or minor third?', 'Terceira maior ou menor?', '¿Tercera mayor o menor?')}
            copy={
              // No sign on any of these cards: it holds for the plain notes only.
              w('No ♯ or ♭: minor holds ', 'Sem ♯ nem ♭: a menor tem ', 'Sin ♯ ni ♭: la menor tiene ') +
              inside.join(w(' or ', ' ou ', ' o ')) +
              '.'
            }
            cards={deal(WHITE_THIRDS, runs, (pair) => card(pair, false))}
          />
        ),
      }}
    />
  );
}
