import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { countsOf } from './keeping';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import {
  BEGINS,
  beginsOn,
  OFF_BEAT,
  OFF_TAPS,
  OFFS,
  ON_BEAT,
  RAGTIME,
  RAGTIME_TUNE,
  stride,
} from './readings';
import { InTime, Quiz, ReadLine } from './reading';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

/** "Off the beat": notes that begin between two beats and go on over the next, up to a line of ragtime. */
export default function OffLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('off');
  const say = usePhrases();
  const { written, hidden, hear } = useRhythms(player);
  const on = w('On the beat', 'Na pulsação', 'En el pulso');
  const off = w('Off the beat', 'Entre pulsações', 'Entre pulsos');
  const rag = <cite>The Entertainer, Joplin</cite>;
  return (
    <LessonFrame
      id="off"
      player={player}
      screens={{
        hear: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: on,
                tune: ON_BEAT,
                copy: w(
                  'The long notes fall with the beat.',
                  'As notas longas começam na pulsação.',
                  'Las notas largas empiezan en el pulso.',
                ),
                spot: [],
              },
              {
                name: off,
                tune: OFF_BEAT,
                copy: w(
                  'A long note begins between two beats.',
                  'Uma nota longa começa entre pulsações.',
                  'Una nota larga empieza entre dos pulsos.',
                ),
                spot: [],
              },
            ]}
            won={w('That is syncopation', 'Isto é uma síncopa', 'Eso es una síncopa')}
            wonCopy={w('It makes people want to dance.', 'Dá vontade de dançar.', 'Dan ganas de bailar.')}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('On the beat or off it?', 'Onde começa a nota longa?', '¿Dónde empieza la larga?')}
            first={w('Listen for the long note', 'Ouve onde começa a longa', 'Oye dónde empieza la larga')}
            copy={w(
              'Tap your foot with the clicks.',
              'Bate o pé com os cliques.',
              'Marca los clics con el pie.',
            )}
            cards={deal(OFFS, runs, ({ tune, off: is }) => ({
              notes: [hidden],
              shown: written(tune),
              options: [{ label: on }, { label: off }],
              right: is ? 1 : 0,
              yes: say.yes + (is ? off : on).toLowerCase(),
              no: w('No, ', 'Não, ', 'No, ') + (is ? off : on).toLowerCase(),
            }))}
            hear={hear}
            byEar
            more={w('Another one', 'Outro', 'Otro')}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            copy={w(
              'Count from the first note.',
              'Conta a partir da primeira nota.',
              'Cuenta desde la primera nota.',
            )}
            cards={deal(BEGINS, runs, ({ tune, beat }) => {
              const names = countsOf(tune, w('&', 'e', 'y'));
              const begins = beginsOn(tune).includes(beat);
              return {
                notes: written(tune),
                shown: written(tune).map((x, i) => ({ ...x, name: names[i] })),
                ask:
                  w('Does a note begin on ', 'Começa uma nota no ', '¿Empieza una nota en el ') + beat + '?',
                options: [{ label: w('Yes', 'Sim', 'Sí') }, { label: w('No', 'Não', 'No') }],
                right: begins ? 0 : 1,
                yes: begins
                  ? w('Yes, one does', 'Sim, começa', 'Sí, empieza')
                  : w(
                      'Right, one goes on over it',
                      'Certo, há uma que continua',
                      'Eso es, hay una que sigue',
                    ),
                no: begins
                  ? w('No, one does begin there', 'Não, começa lá uma', 'No, ahí empieza una')
                  : w('No, one goes on over it', 'Não, há uma que continua', 'No, hay una que sigue'),
              };
            })}
            hear={hear}
            named
            more={say.another}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            tunes={OFF_TAPS}
            drum
            meter
            more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            notes={RAGTIME_TUNE.notes}
            beats={RAGTIME_TUNE.beats}
            ties={RAGTIME_TUNE.ties}
            span={RAGTIME_TUNE.span}
            up={1}
            label={say.read}
            ask={w('Play a line of ragtime', 'Toca uma linha de ragtime', 'Toca una línea de ragtime')}
            copy={rag}
            lines={RAGTIME.map((l) => l.notes.length)}
            won={w('Hear how it pulls', 'Repara como puxa', 'Oye cómo tira')}
            wonCopy={rag}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[RAGTIME_TUNE]}
            band={(gap, lead) => stride(gap, lead)}
            won={w('That is ragtime!', 'Isto é ragtime!', '¡Eso es ragtime!')}
            wonCopy={rag}
            meter
          />
        ),
      }}
    />
  );
}
