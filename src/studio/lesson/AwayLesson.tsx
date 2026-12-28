import { useWords } from '../words';
import {
  GOING_BEATS,
  GOINGS,
  HALLS,
  HALLS_PACES,
  HALLS_SPAN,
  HALLS_TUNE,
  HOMES,
  leading,
  LEAVING,
  stranger,
  type Going,
} from './building';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP, sung, together } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const FLATS = [10];
/** From here on a line is its last four notes. */
const LAST = 3;
/** "Changing key": a tune that leaves home for a while, and the one new note that says so. */
export default function AwayLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('away');
  const octave = useOctave(player);
  const note = useNames(FLATS);
  const carol = <cite>Deck the Halls</cite>;
  const major = (n: number) => note(n) + w(' major', ' maior', ' mayor');
  const no = w('No, ', 'Não, ', 'No, ');
  const card = (going: Going) => ({
    shown: write({ notes: going.notes, beats: GOING_BEATS, flats: FLATS }),
    sounds: { notes: going.notes, beats: GOING_BEATS },
  });
  const quiz = {
    hear: ({ sounds }: Card, finished?: () => void) => {
      const going = GOINGS.find(({ notes }) => notes.join() === sounds!.notes.join())!;
      player.phrase(
        'card',
        together(sung(sounds!, octave.low, GAP * 0.8), leading(going, GAP * 0.8)),
        finished,
      );
    },
    more: w('Another line', 'Outra linha', 'Otra línea'),
  };
  return (
    <LessonFrame
      id="away"
      player={player}
      screens={{
        hear: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: w('First line', 'Primeira linha', 'Primera línea'),
                tune: { ...HALLS[0], span: HALLS_SPAN },
                copy:
                  w('It ends on ', 'Acaba em ', 'Acaba en ') + note(0) + w(': home.', ': casa.', ': casa.'),
                spot: [],
                gap: GAP * 0.7,
              },
              {
                name: w('Third line', 'Terceira linha', 'Tercera línea'),
                tune: { ...HALLS[2], span: HALLS_SPAN },
                copy:
                  w('It ends on ', 'Acaba em ', 'Acaba en ') +
                  note(7) +
                  w(': a new home.', ': casa nova.', ': casa nueva.'),
                spot: [6],
                gap: GAP * 0.7,
              },
            ]}
            won={w('The third line changes key', 'A terceira muda de tom', 'La tercera cambia de tono')}
            wonCopy={
              w('The new note is the clue: ', 'A nota nova é a pista: ', 'La nota nueva es la pista: ') +
              note(6) +
              '.'
            }
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            ask={w('Does it change key?', 'Muda de tom?', '¿Cambia de tono?')}
            first={w('Listen to how it ends', 'Ouve como acaba', 'Escucha cómo acaba')}
            cards={deal(GOINGS, runs, (going) => ({
              ...card(going),
              notes: [{ n: 4, hidden: true }],
              options: [
                { label: w('Same key', 'Mesmo tom', 'Mismo tono') },
                { label: w('New key', 'Outro tom', 'Otro tono') },
              ],
              right: going.to ? 1 : 0,
              yes: going.to
                ? w('Yes, to ', 'Sim, para ', 'Sí, a ') + major(going.to)
                : w('Yes, still ', 'Sim, sempre em ', 'Sí, sigue en ') + major(0),
              no: going.to
                ? no + w('it moves to ', 'muda para ', 'cambia a ') + major(going.to)
                : no + w('it stays in ', 'fica em ', 'sigue en ') + major(0),
            }))}
            byEar
          />
        ),
        tap: (props) => (
          <Quiz
            {...props}
            label={say.find}
            ask={w('Tap the note that is new', 'Carrega na nota nova', 'Pulsa la nota nueva')}
            copy={major(0) + w(' does not have it.', ' não a tem.', ' no la tiene.')}
            cards={deal(LEAVING, runs, (going) => {
              const last = going.notes.slice(LAST);
              const right = stranger(going) - LAST;
              const written = write({ notes: last, flats: FLATS });
              return {
                notes: written,
                shown: written.map((x) => ({ ...x, name: note(x.n!) })),
                right,
                yes: say.yes + note(last[right]),
                no: no + w('it is ', 'é o ', 'es el ') + note(last[right]),
              };
            })}
            hear={({ notes }, finished) =>
              player.line(
                'card',
                notes.map((x) => octave.tone(x.n)),
                {},
                finished,
              )
            }
            more={quiz.more}
            named
          />
        ),
        key: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={w('Where does it end up?', 'Em que tom acaba?', '¿En qué tono acaba?')}
            copy={w(
              'The new note is a clue; so is the end.',
              'A nota nova é uma pista; o fim também.',
              'La nota nueva es una pista; el final, otra.',
            )}
            cards={deal(GOINGS.slice(2).concat(GOINGS.slice(0, 2)), runs, (going) => ({
              ...card(going),
              notes: card(going).shown,
              options: HOMES.map((n) => ({ label: note(n), said: major(n) })),
              right: HOMES.indexOf(going.to),
              yes: say.yes + major(going.to),
              no: no + major(going.to),
            }))}
          />
        ),
        read: (props) => (
          <ReadLine
            {...props}
            {...HALLS[2]}
            label={say.read}
            ask={w('Play the line in a new key', 'Toca a que muda de tom', 'Toca la que cambia de tono')}
            copy={carol}
            span={HALLS_SPAN}
            won={w('And you are in ', 'E estás em ', 'Y estás en ') + major(7)}
            wonCopy={w(
              'The next line brings you back.',
              'A linha seguinte traz-te de volta.',
              'La línea siguiente te trae de vuelta.',
            )}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={w('Away, and back home.', 'Ir, e voltar a casa.', 'Ir, y volver a casa.')}
            tunes={[HALLS_TUNE]}
            paces={HALLS_PACES}
            won={w('There and back again', 'Foste e voltaste', 'Has ido y has vuelto')}
            wonCopy={carol}
            meter
            end
          />
        ),
      }}
    />
  );
}
