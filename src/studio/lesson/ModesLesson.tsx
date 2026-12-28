import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import {
  DORIAN_D,
  EAR_MODES,
  HEAR_MODES,
  joined,
  MAJOR_G,
  MINOR_D,
  MIXOLYDIAN_G,
  MODE,
  MODES,
  SAILOR,
  SAILOR_SPAN,
  WHERE_FROM,
  WHITE_FROM,
} from './pieces';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { write } from './spelling';
import { useInside, useModes } from './useModes';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const B_FLAT = [10];
const TUNE = { ...joined(SAILOR), bar: 2 };
/** "Modes": the white keys from D and from G, neither quite minor nor quite major. */
export default function ModesLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('modes');
  const octave = useOctave(player, { over: 16 });
  const note = useNames();
  const flat = useNames(B_FLAT);
  const word = useModes();
  const inside = useInside();
  const whites = player.piano
    ? w('The white keys, from ', 'As teclas brancas, a partir de ', 'Las teclas blancas, desde ')
    : w('The natural notes, from ', 'As notas naturais, a partir de ', 'Las notas naturales, desde ');
  const no = w('No, ', 'Não, ', 'No, ');
  const more = w('Another one', 'Outro', 'Otro');
  const sailor = <cite>Drunken Sailor</cite>;
  return (
    <LessonFrame
      id="modes"
      player={player}
      screens={{
        dorian: (props) => (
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
                name: word.minor,
                tune: { ...MINOR_D, flats: B_FLAT },
                copy: w('Its sixth note is low.', 'A sexta nota é baixa.', 'Su sexta nota es baja.'),
                spot: [2, 10],
              },
              {
                name: word.dorian,
                tune: DORIAN_D,
                copy: w(
                  'Its sixth note is higher.',
                  'A sexta nota é mais alta.',
                  'Su sexta nota es más alta.',
                ),
                spot: [2, 11],
              },
            ]}
            won={w('Dorian: a brighter minor', 'Dórico: um menor mais claro', 'Dórico: un menor más claro')}
            wonCopy={whites + `${note(2)}: ${note(11)}, ` + w('not ', 'e não ', 'y no ') + `${flat(10)}.`}
          />
        ),
        mixo: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: word.major,
                tune: MAJOR_G,
                copy: w(
                  'Its seventh note pulls you home.',
                  'A sétima nota puxa para casa.',
                  'Su séptima nota tira hacia casa.',
                ),
                spot: [-5, 6],
              },
              {
                name: word.mixolydian,
                tune: MIXOLYDIAN_G,
                copy: w(
                  'Its seventh note is lower.',
                  'A sétima nota é mais baixa.',
                  'Su séptima nota es más baja.',
                ),
                spot: [-5, 5],
              },
            ]}
            won={w(
              'Mixolydian: a softer major',
              'Mixolídio: um maior mais suave',
              'Mixolidio: un mayor más suave',
            )}
            wonCopy={whites + `${note(7)}: ${note(5)}, ` + w('not ', 'e não ', 'y no ') + `${note(6)}.`}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which mode is it?', 'Que modo é?', '¿Qué modo es?')}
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
            cards={deal(WHERE_FROM, runs, ({ notes, mode }) => ({
              notes: write({ notes }),
              options: MODES.map((m) => ({
                label: (
                  <>
                    {word[m]}
                    <small>{note(WHITE_FROM[m])}</small>
                  </>
                ),
                said: `${word[m]}, ${note(WHITE_FROM[m])}`,
              })),
              right: MODES.indexOf(mode),
              yes: say.yes + inside(word[mode]),
              no: no + inside(word[mode]),
              span: { over: 16 },
            }))}
            hear={(card, finished) =>
              player.line(
                'card',
                card.notes.map((x) => octave.tone(x.n)),
                { gap: 0.36, ring: 0.45 },
                finished,
              )
            }
            wordy
            more={more}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which mode is it?', 'Que modo é?', '¿Qué modo es?')}
            first={w('Listen to a scale', 'Ouve uma escala', 'Escucha una escala')}
            copy={w(
              'Bright or dark? Then hear its end.',
              'Claro ou escuro? Depois ouve o fim.',
              '¿Claro u oscuro? Luego oye el final.',
            )}
            cards={deal(HEAR_MODES, runs, ({ mode, root }) => ({
              notes: [{ n: root, hidden: true }],
              shown: write({ notes: MODE[mode].map((n) => n + root), flats: root ? [] : [3, 10] }),
              options: EAR_MODES.map((m) => ({ label: word[m] })),
              right: EAR_MODES.indexOf(mode),
              yes: say.yes + inside(word[mode]),
              no: no + inside(word[mode]),
              span: { over: 14 },
            }))}
            hear={(card, finished) =>
              player.line(
                'card',
                (card.shown ?? card.notes).map((x) => octave.tone(x.n)),
                { gap: 0.36, ring: 0.45 },
                finished,
              )
            }
            byEar
            more={more}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...TUNE}
            label={say.read}
            ask={w('Play a sailors’ song', 'Toca um canto do mar', 'Toca un canto marinero')}
            copy={
              w('It is in Dorian: home is ', 'É em dórico: a casa é ', 'Está en dórico: la casa es ') +
              note(2) +
              '.'
            }
            lines={SAILOR.map((l) => l.notes.length)}
            span={SAILOR_SPAN}
            won={w('An old song in Dorian', 'Uma velha canção em dórico', 'Una vieja canción en dórico')}
            wonCopy={sailor}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[{ ...TUNE, span: SAILOR_SPAN }]}
            won={w('All hands on deck!', 'Todos ao convés!', '¡Todos a cubierta!')}
            wonCopy={sailor}
            meter
            end
          />
        ),
      }}
    />
  );
}
