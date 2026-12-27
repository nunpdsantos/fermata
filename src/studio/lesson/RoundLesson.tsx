import { useWords } from '../words';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import { APART, ROUND, ROUND_SPAN, SECOND, VOICES } from './playing';
import { GAP, sung, together } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { beside } from './sounds';
import { write } from './spelling';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const TUNE = joined(ROUND);
/** "Two voices": a round, the same tune begun twice, two bars apart. */
export default function RoundLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('round');
  const octave = useOctave(player, ROUND_SPAN);
  const song = <cite>Frère Jacques</cite>;
  const one = w('One', 'Uma', 'Una');
  const two = w('Two', 'Duas', 'Dos');
  return (
    <LessonFrame
      id="round"
      player={player}
      screens={{
        tune: (props) => (
          <ReadLine
            {...props}
            {...TUNE}
            label={say.tune}
            ask={w('Play the whole tune', 'Toca a melodia toda', 'Toca toda la melodía')}
            copy={song}
            lines={ROUND.map((l) => l.notes.length)}
            span={ROUND_SPAN}
            won={w('This one is a round', 'Esta é um cânone', 'Esta es un canon')}
            wonCopy={w(
              'Two can play it, one after the other.',
              'Tocam-na dois, um atrás do outro.',
              'La tocan dos, uno tras otro.',
            )}
            meter
            end
          />
        ),
        hear: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: w('One voice', 'Uma voz', 'Una voz'),
                tune: { ...ROUND[0], span: ROUND_SPAN },
                copy: w('The tune by itself.', 'A melodia sozinha.', 'La melodía sola.'),
                spot: [],
              },
              {
                name: w('Two voices', 'Duas vozes', 'Dos voces'),
                tune: { ...ROUND[0], span: ROUND_SPAN },
                copy: w(
                  'Another begins two bars later.',
                  'Outra começa dois compassos depois.',
                  'Otra empieza dos compases después.',
                ),
                spot: [],
                under: (gap) => beside(ROUND[0], octave.low, gap, APART, 0.55),
              },
            ]}
            won={w('The second one follows', 'A segunda segue a primeira', 'La segunda sigue a la primera')}
            wonCopy={w(
              'Same notes, two bars later.',
              'As mesmas notas, dois compassos depois.',
              'Las mismas notas, dos compases después.',
            )}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('How many voices?', 'Quantas vozes?', '¿Cuántas voces?')}
            cards={deal(VOICES, runs, ({ one: tune, other }) => ({
              notes: [{ n: 4, hidden: true }],
              shown: write(tune),
              sounds: { ...tune, ...(other && { other }) },
              ...(other && { other: { notes: write(other), low: true } }),
              options: [
                { label: one, said: w('One voice', 'Uma voz', 'Una voz') },
                { label: two, said: w('Two voices', 'Duas vozes', 'Dos voces') },
              ],
              right: other ? 1 : 0,
              yes: say.yes + (other ? two : one).toLowerCase(),
              no: w('No, ', 'Não, ', 'No, ') + (other ? two : one).toLowerCase(),
              span: ROUND_SPAN,
            }))}
            hear={({ sounds }: Card, finished) =>
              player.phrase(
                'card',
                together(
                  sung(sounds!, octave.low, GAP * 0.8),
                  ...(sounds!.other ? [beside(sounds!.other, octave.low, GAP * 0.8, 0, 0.6)] : []),
                ),
                finished,
              )
            }
            byEar
            more={w('Another one', 'Outra', 'Otra')}
          />
        ),
        first: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={w(
              'You begin, and I follow you.',
              'Começas tu, e eu vou atrás.',
              'Empiezas tú, y yo te sigo.',
            )}
            tunes={[{ ...TUNE, span: ROUND_SPAN }]}
            band={(gap, lead) => beside(TUNE, octave.low, gap, lead + APART)}
            won={w('You led the round', 'Foste a primeira voz', 'Has sido la primera voz')}
            wonCopy={song}
            meter
            end
          />
        ),
        second: (props) => (
          <InTime
            {...props}
            {...say.time}
            ask={w('Wait 2 bars, then play', 'Espera 2 compassos e toca', 'Espera 2 compases y toca')}
            copy={w('Now I begin.', 'Agora começo eu.', 'Ahora empiezo yo.')}
            tunes={[SECOND]}
            band={(gap, lead) => beside(TUNE, octave.low, gap, lead)}
            won={w('Two voices, and one is you', 'Duas vozes, e uma é a tua', 'Dos voces, y una es la tuya')}
            wonCopy={w(
              'Not easy: you kept your own.',
              'Não é fácil: aguentaste a tua.',
              'No es fácil: has mantenido la tuya.',
            )}
            meter
            end
          />
        ),
      }}
    />
  );
}
