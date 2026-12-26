import { useWords } from '../words';
import { deal, type Card } from './cards';
import { Hunt } from './Hunt';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { JOY_A, JOY_C, JOY_D, JOY_E_FLAT, scaleIn, SIGNATURES } from './playing';
import { InTime, Quiz, ReadLine } from './reading';
import { signed, write } from './spelling';
import { signsOf, useKeyNames } from './useKeyNames';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Move a tune": the same melody from another note, with the signs that key needs. */
export default function ShiftLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('shift');
  const octave = useOctave(player, { over: 16 });
  const name = useNames();
  const key = useKeyNames();
  const major = (signature: number) => key.major(signature) + w(' major', ' maior', ' mayor');
  const ode = <cite>{w('Ode to Joy', 'Hino à Alegria', 'Himno de la alegría')}</cite>;
  return (
    <LessonFrame
      id="shift"
      player={player}
      screens={{
        one: (props) => (
          <ReadLine
            {...props}
            notes={JOY_C.notes}
            beats={JOY_C.beats}
            label={say.tune}
            ask={w('Play it in ', 'Toca em ', 'Toca en ') + major(0)}
            copy={ode}
            won={w('Now let us move it', 'Agora vamos mudá-la', 'Ahora vamos a moverla')}
            meter
          />
        ),
        two: (props) => (
          <Hunt
            {...props}
            label={w('By ear', 'De ouvido', 'De oído')}
            notes={JOY_D.notes}
            beats={JOY_D.beats}
            staff={{ signature: JOY_D.signature, timed: true, bar: 4 }}
            span={{ over: 12 }}
            ask={
              w('The same tune, from ', 'A mesma melodia, do ', 'La misma melodía, desde ') +
              name(JOY_D.notes[0])
            }
            won={w('The same tune, higher', 'A mesma melodia, mais aguda', 'La misma melodía, más aguda')}
            after={
              w('Beethoven wrote it in ', 'Beethoven escreveu-a em ', 'Beethoven la escribió en ') +
              major(2) +
              '.'
            }
            known
          />
        ),
        key: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('How many sharps or flats?', 'Quantos ♯ ou ♭ tem?', '¿Cuántos ♯ o ♭ tiene?')}
            copy={w(
              'They will go beside the clef.',
              'Vão ficar ao lado da clave.',
              'Irán al lado de la clave.',
            )}
            cards={deal(SIGNATURES, runs, ({ signature, from }) => ({
              notes: write({
                notes: scaleIn(signature),
                flats: signature < 0 ? signed(signature) : undefined,
              }),
              options: from.map((s) => ({ label: signsOf(s) })),
              right: from.indexOf(signature),
              yes: say.yes + major(signature),
              no: w('No, ', 'Não, ', 'No, ') + signsOf(signature) + ': ' + major(signature),
              span: { under: 2, over: 21 },
            }))}
            hear={(card: Card, finished) =>
              player.line(
                'card',
                card.notes.map((x) => octave.tone(x.n)),
                { gap: 0.36, ring: 0.45 },
                finished,
              )
            }
            more={w('Another key', 'Outro tom', 'Otro tono')}
          />
        ),
        three: (props) => (
          <ReadLine
            {...props}
            notes={JOY_E_FLAT.notes}
            beats={JOY_E_FLAT.beats}
            signature={JOY_E_FLAT.signature}
            span={{ over: 12 }}
            label={say.read}
            ask={w('Now in ', 'Agora em ', 'Ahora en ') + major(-3)}
            copy={w(
              'Three flats, beside the clef.',
              'Três bemóis, ao lado da clave.',
              'Tres bemoles, al lado de la clave.',
            )}
            won={w('You moved a tune', 'Transpuseste uma melodia', 'Has transportado una melodía')}
            wonCopy={w(
              'Singers ask for that a lot.',
              'Os cantores pedem isto muitas vezes.',
              'Los cantantes lo piden mucho.',
            )}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={w('In ', 'Em ', 'En ') + major(3) + '.'}
            tunes={[JOY_A]}
            wonCopy={w('One tune, four keys.', 'Uma melodia, quatro tons.', 'Una melodía, cuatro tonos.')}
            meter
            end
          />
        ),
      }}
    />
  );
}
