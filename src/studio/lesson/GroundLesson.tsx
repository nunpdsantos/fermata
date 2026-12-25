import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { triad, strummed } from './chords';
import { tone } from '../music';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP, sung, together } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import {
  beside,
  bySteps,
  CANON,
  CANON_BASS,
  CARRIES,
  HOW_IT_GOES,
  LEAPS,
  LINE,
  over,
  ROOTS,
  STEPS,
  type Ground,
} from './sounds';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const AROUND = { under: 5, over: 9 };
/** The violin's whole line, over the bass that goes round. */
const VIOLIN = { notes: CANON.flatMap((l) => l.notes), beats: CANON.flatMap((l) => l.beats) };
/** "The bass line": what the lowest voice does under the chords, and which chord it carries. */
export default function GroundLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('ground');
  const say = usePhrases();
  const note = useNames();
  const octave = useOctave(player, AROUND, 'bass');
  const leaps = w('It jumps', 'Aos saltos', 'A saltos');
  const steps = w('Step by step', 'Passo a passo', 'Paso a paso');
  const with3 = w(
    'The bass takes the third of a chord.',
    'O baixo fica com a terceira do acorde.',
    'El bajo se queda con la tercera del acorde.',
  );
  /** The bass with its chords; each note says where it stands. */
  const play = (it: Ground, gap: number, finished?: () => void) =>
    player.phrase('card', together(sung(it.tune, octave.low, gap), over(it, octave.low, gap)), finished);
  return (
    <LessonFrame
      id="ground"
      player={player}
      screens={{
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w('Follow the lowest notes.', 'Segue as notas mais graves.', 'Sigue las notas más graves.')}
            two={[
              {
                name: leaps,
                tune: LEAPS.tune,
                copy: w('Each chord on its own note.', 'Cada acorde na sua nota.', 'Cada acorde en su nota.'),
                spot: [],
                gap: GAP * 0.7,
                under: (gap) => over(LEAPS, octave.low, gap),
              },
              {
                name: steps,
                tune: STEPS.tune,
                copy: with3,
                spot: [-1, 4],
                gap: GAP * 0.7,
                under: (gap) => over(STEPS, octave.low, gap),
              },
            ]}
            won={w(
              'The bass can jump, or walk',
              'O baixo pode saltar, ou andar',
              'El bajo puede saltar, o andar',
            )}
            wonCopy={w(
              'The chords are the same.',
              'Os acordes são os mesmos.',
              'Los acordes son los mismos.',
            )}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('How does the bass go?', 'Como anda o baixo?', '¿Cómo va el bajo?')}
            first={w(
              'Listen to the lowest notes',
              'Ouve as notas mais graves',
              'Escucha las notas más graves',
            )}
            cards={deal(HOW_IT_GOES, runs, ({ tune }) => ({
              notes: [{ n: tune.notes[0], hidden: true }],
              shown: write({ notes: tune.notes }),
              clef: 'bass',
              options: [{ label: leaps }, { label: steps }],
              right: bySteps(tune.notes) ? 1 : 0,
              yes: say.yes + (bySteps(tune.notes) ? steps : leaps).toLowerCase(),
              no: w('No, ', 'Não, ', 'No, ') + (bySteps(tune.notes) ? steps : leaps).toLowerCase(),
              span: AROUND,
            }))}
            hear={(card, finished) => {
              const notes = (card.shown ?? card.notes).map((x) => x.n);
              play(
                HOW_IT_GOES.find((x) => x.tune.notes.join() === notes.join())!,
                0.8,
                finished,
              );
            }}
            byEar
            more={w('Another one', 'Outro', 'Otro')}
          />
        ),
        carry: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which chord fits on it?', 'Que acorde leva em cima?', '¿Qué acorde va encima?')}
            copy={w(
              'The bass is its own note, or its third.',
              'O baixo é a nota do acorde, ou a terceira.',
              'El bajo es la nota del acorde, o su tercera.',
            )}
            cards={deal(CARRIES, runs, ({ bass, root }) => ({
              notes: [{ ...write({ notes: [bass] })[0] }],
              shown: [{ ...write({ notes: [bass] })[0], name: note(bass) }],
              clef: 'bass',
              options: ROOTS.map((r) => ({
                label: (
                  <>
                    {note(r)}
                    <small>{triad(r).map(note).join(' ')}</small>
                  </>
                ),
                said: triad(r).map(note).join(' '),
              })),
              right: ROOTS.indexOf(root),
              yes: say.yes + note(root) + w(' major', ' maior', ' mayor'),
              no: say.no + note(root) + w(' major', ' maior', ' mayor'),
              span: AROUND,
            }))}
            hear={(card, finished) => {
              const { n } = card.notes[0];
              const { bass, root } = CARRIES.find((c) => c.bass === n)!;
              const chord = triad(root).map((x) => tone(octave.at(x > 9 ? x : x + 12)));
              player.phrase(
                'card',
                strummed([[tone(octave.at(bass))], [tone(octave.at(bass)), ...chord]], [1, 3], 0.5, {
                  guitar: !player.piano,
                }),
                finished,
              );
            }}
            more={w('Another bass note', 'Outra nota do baixo', 'Otra nota del bajo')}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            notes={LINE.tune.notes}
            clef="bass"
            span={LINE.tune.span}
            won={w('A bass line', 'Uma linha de baixo', 'Una línea de bajo')}
            wonCopy={w('Now with the chords.', 'Agora com os acordes.', 'Ahora con los acordes.')}
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.four}
            tunes={[LINE.tune]}
            band={(gap, lead) => over(LINE, octave.low, gap, lead)}
            wonCopy={w('You are the bass player.', 'O baixista és tu.', 'El bajista eres tú.')}
            meter
            end
          />
        ),
        canon: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.four}
            tunes={[CANON_BASS]}
            band={(gap, lead) => beside(VIOLIN, octave.low + 12, gap, lead)}
            won={w('You held it all up!', 'Aguentaste tudo!', '¡Lo has sostenido todo!')}
            wonCopy={
              <>
                <cite>{w('Canon', 'Cânone', 'Canon')}</cite>, Pachelbel
              </>
            }
            meter
            end
          />
        ),
      }}
    />
  );
}
