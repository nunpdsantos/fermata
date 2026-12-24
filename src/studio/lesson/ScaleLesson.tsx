import { useWords } from '../words';
import { deal, type Card } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { InTime, Quiz } from './reading';
import { B_FLAT, F, FLATS, HOMES, MAJOR, PATTERN, UP } from './scales';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "The major scale": one pattern of steps, from C and then from F, and the note it goes home to. */
export default function ScaleLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('scale');
  const say = usePhrases();
  const octave = useOctave(player);
  const name = useNames(FLATS);
  const climb = (start: number) =>
    PATTERN.map((step, i) => ({
      from: start + MAJOR[i],
      to: start + MAJOR[i + 1],
      ask:
        step === 1
          ? w('Go up a half step', 'Sobe meio-tom', 'Sube un semitono')
          : w('Go up a whole step', 'Sobe um tom', 'Sube un tono'),
    }));
  const from = (n: number) => w('Starting on ', 'A começar no ', 'Empezando en ') + name(n) + '.';
  const hear = (card: Card, finished?: () => void) =>
    player.line(
      'card',
      card.shown!.map(({ n }) => octave.tone(n)),
      { gap: 0.42, ring: 0.5 },
      finished,
    );
  const scale = w('Hear the scale', 'Ouvir a escala', 'Oír la escala');
  return (
    <LessonFrame
      id="scale"
      player={player}
      screens={{
        climb: (props) => (
          <Reach
            {...props}
            label={w('Climb', 'Sobe', 'Sube')}
            copy={from(0)}
            asks={climb(0)}
            won={w('A major scale', 'Uma escala maior', 'Una escala mayor')}
            wonCopy={w(
              'Half steps: 3 to 4, and 7 to 8.',
              'Meios-tons: do 3 ao 4 e do 7 ao 8.',
              'Semitonos: del 3 al 4 y del 7 al 8.',
            )}
            hear={scale}
            staff
            counted
          />
        ),
        play: (props) => <InTime {...props} {...say.time} copy={say.four} tunes={[UP]} />,
        home: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Did it come home?', 'Voltou a casa?', '¿Ha vuelto a casa?')}
            copy={
              w('Home is ', 'A casa é o ', 'La casa es ') +
              name(0) +
              w(': there it can rest.', ': aí descansa.', ': ahí descansa.')
            }
            cards={deal(HOMES, runs, ({ notes, home }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: notes.map((n) => ({ n, name: name(n) })),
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
            }))}
            hear={hear}
            byEar
            more={w('Another one', 'Outra', 'Otra')}
            named
          />
        ),
        other: (props) => (
          <Reach
            {...props}
            label={w('Climb again', 'Sobe outra vez', 'Sube otra vez')}
            copy={from(F)}
            asks={climb(F)}
            flats={FLATS}
            won={w('The same climb', 'A mesma subida', 'La misma subida')}
            wonCopy={
              w('From ', 'A partir do ', 'Desde ') +
              name(F) +
              w(' it needs a flat: ', ' precisa de um bemol: ', ' necesita un bemol: ') +
              name(B_FLAT) +
              '.'
            }
            span={{ under: -F, over: F + 12 }}
            hear={scale}
            staff
            counted
          />
        ),
      }}
    />
  );
}
