import { useWords } from '../words';
import {
  BURNING,
  COLOUR_FLATS,
  COLOURS,
  COLOURS_HEARD,
  FLOATING,
  FLOATING_TUNE,
  HOME_MODES,
  LYDIAN_F,
  MAJOR_F,
  MINOR_E,
  PHRYGIAN_E,
  WHERE_HOME,
} from './building';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { MODE, WHITE_FROM } from './pieces';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { write } from './spelling';
import { useInside, useModes } from './useModes';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const B_FLAT = [10];
/** "Two more modes": the white keys from F, brighter than major, and from E, darker than minor. */
export default function ColoursLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('colours');
  const octave = useOctave(player, { over: 17 });
  const note = useNames();
  const flat = useNames(B_FLAT);
  const word = useModes();
  const inside = useInside();
  const whites = player.piano
    ? w('The white keys, from ', 'As teclas brancas, a partir de ', 'Las teclas blancas, desde ')
    : w('The natural notes, from ', 'As notas naturais, a partir de ', 'Las notas naturales, desde ');
  const no = w('No, ', 'Não, ', 'No, ');
  const white = (n: number) => whites + note(n);
  const hear = (card: Card, finished?: () => void) =>
    player.line(
      'card',
      (card.shown ?? card.notes).map((x) => octave.tone(x.n)),
      { gap: 0.36, ring: 0.45 },
      finished,
    );
  const quiz = {
    ask: w('Which mode is it?', 'Que modo é?', '¿Qué modo es?'),
    hear,
    wordy: true,
    more: w('Another one', 'Outro', 'Otro'),
  };
  return (
    <LessonFrame
      id="colours"
      player={player}
      screens={{
        lydian: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w(
              'One note makes the difference.',
              'Uma nota faz a diferença.',
              'Una nota marca la diferencia.',
            )}
            two={[
              {
                name: word.major,
                tune: { ...MAJOR_F, flats: B_FLAT },
                copy: w('Its fourth note is ', 'A quarta nota é ', 'Su cuarta nota es ') + flat(10) + '.',
                spot: [5, 10],
              },
              {
                name: word.lydian,
                tune: LYDIAN_F,
                copy: w(
                  'Its fourth note is higher.',
                  'A quarta nota é mais alta.',
                  'Su cuarta nota es más alta.',
                ),
                spot: [5, 11],
              },
            ]}
            won={w(
              'Lydian: brighter than major',
              'Lídio: mais claro que o maior',
              'Lidio: más claro que el mayor',
            )}
            wonCopy={white(5) + '.'}
          />
        ),
        phrygian: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: word.minor,
                tune: MINOR_E,
                copy: w('Its second note is ', 'A segunda nota é ', 'Su segunda nota es ') + note(6) + '.',
                spot: [4, 6],
              },
              {
                name: word.phrygian,
                tune: PHRYGIAN_E,
                copy: w(
                  'Its second note is lower.',
                  'A segunda nota é mais baixa.',
                  'Su segunda nota es más baja.',
                ),
                spot: [4, 5],
              },
            ]}
            won={w(
              'Phrygian: darker than minor',
              'Frígio: mais escuro que o menor',
              'Frigio: más oscuro que el menor',
            )}
            wonCopy={white(4) + '.'}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            copy={
              player.piano
                ? w(
                    'White keys only: where does it end?',
                    'Só teclas brancas: onde acaba?',
                    'Solo teclas blancas: ¿dónde acaba?',
                  )
                : w(
                    'Only natural notes: where does it end?',
                    'Só notas naturais: onde acaba?',
                    'Solo notas naturales: ¿dónde acaba?',
                  )
            }
            cards={deal(WHERE_HOME, runs, ({ notes, mode }) => ({
              notes: write({ notes }),
              options: HOME_MODES.map((m) => ({
                label: (
                  <>
                    {word[m]}
                    <small>{note(WHITE_FROM[m])}</small>
                  </>
                ),
                said: `${word[m]}, ${note(WHITE_FROM[m])}`,
              })),
              right: HOME_MODES.findIndex((m) => m === mode),
              yes: say.yes + inside(word[mode]),
              no: no + inside(word[mode]),
              span: { over: 17 },
            }))}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            first={w('Listen to a scale', 'Ouve uma escala', 'Escucha una escala')}
            copy={w(
              'Phrygian begins with a half step.',
              'O frígio começa com meio-tom.',
              'El frigio empieza con un semitono.',
            )}
            cards={deal(COLOURS_HEARD, runs, ({ mode, root }) => ({
              notes: [{ n: 4, hidden: true }],
              shown: write({
                notes: MODE[mode].map((n) => n + root),
                flats: mode === 'lydian' ? [] : COLOUR_FLATS,
              }),
              options: COLOURS.map((m) => ({ label: word[m] })),
              right: COLOURS.indexOf(mode),
              yes: say.yes + inside(word[mode]),
              no: no + inside(word[mode]),
              span: { over: 17 },
            }))}
            byEar
          />
        ),
        read: (props) => (
          <ReadLine
            {...props}
            {...FLOATING_TUNE}
            label={say.read}
            ask={w('A line that floats', 'Uma linha que flutua', 'Una línea que flota')}
            copy={word.lydian + w(', with home on ', ', com a casa em ', ', con la casa en ') + note(5) + '.'}
            lines={FLOATING.map((l) => l.notes.length)}
            won={w('Films love this sound', 'O cinema adora este som', 'Al cine le encanta este sonido')}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={
              word.phrygian + w(', with home on ', ', com a casa em ', ', con la casa en ') + note(4) + '.'
            }
            tunes={[BURNING]}
            won={w('And flamenco loves this one', 'E o flamenco adora este', 'Y al flamenco, este otro')}
            meter
            end
          />
        ),
      }}
    />
  );
}
