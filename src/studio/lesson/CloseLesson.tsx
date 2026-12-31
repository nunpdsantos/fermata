import { useWords } from '../words';
import { deal, type Card } from './cards';
import { strummed } from './chords';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import {
  BASSES,
  CADENCES,
  ENDINGS,
  HALVES,
  joined,
  STEPS,
  THEME,
  THEME_BASSES,
  THEME_LOW,
  type Cadence,
} from './pieces';
import { usePlace } from './place';
import { GAP } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { beside } from './sounds';
import { write } from './spelling';
import { useCadences, useMeanings } from './useCadences';
import { useChords } from './useChords';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const LOW = { under: 5, over: 9 };
const MOZART = { ...joined(THEME), bar: 3, unit: 1.5 };
/** "Cadences in a real piece": the same beginning twice, once left open and once closed. */
export default function CloseLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('close');
  const cadence = useCadences();
  const means = useMeanings();
  const note = useNames();
  const { name, shape, piano } = useChords(player);
  const octave = useOctave(player, LOW, 'bass');
  /** Where the bass goes when each chord stands on its own note: a half cadence comes to 5 from anywhere. */
  const steps = (c: Cadence) => (c === 'half' ? ['…', STEPS[c][1]] : STEPS[c]).join(' → ');
  /** Every way to end, and the steps of the scale the bass takes for it. */
  const answers = (ends: Cadence) => {
    const it = `${cadence[ends].toLowerCase()}: ${means[ends]}`;
    return {
      options: CADENCES.map((c) => ({
        label: (
          <>
            {cadence[c]}
            <small>{steps(c)}</small>
          </>
        ),
        said: `${cadence[c]}: ${steps(c)}`,
      })),
      right: CADENCES.indexOf(ends),
      yes: say.yes + it,
      no: w('No, ', 'Não, ', 'No, ') + it,
    };
  };
  const ask = w('How does it end?', 'Como acaba?', '¿Cómo acaba?');
  const piece = (
    <>
      <cite>{w('Sonata in A, theme', 'Sonata em Lá, tema', 'Sonata en la, tema')}</cite>, Mozart:{' '}
      {w('here in ', 'aqui em ', 'aquí en ') + note(0) + '.'}
    </>
  );
  return (
    <LessonFrame
      id="close"
      player={player}
      screens={{
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w(
              'Listen to how each one ends.',
              'Ouve como cada uma acaba.',
              'Escucha cómo acaba cada una.',
            )}
            two={[
              {
                name: w('First', 'Primeira', 'Primera'),
                tune: HALVES[0],
                copy: w('It stops half way.', 'Para a meio do caminho.', 'Se para a medio camino.'),
                spot: [],
                gap: GAP,
                under: (gap) => beside(THEME_BASSES[0], THEME_LOW, gap, 0),
              },
              {
                name: w('Second', 'Segunda', 'Segunda'),
                tune: HALVES[1],
                copy: w('It comes home.', 'Chega a casa.', 'Llega a casa.'),
                spot: [],
                gap: GAP,
                under: (gap) => beside(THEME_BASSES[1], THEME_LOW, gap, 0),
              },
            ]}
            won={w(
              'An open end, and a closed one',
              'Um fim aberto, e um fechado',
              'Un final abierto, y otro cerrado',
            )}
            wonCopy={w(
              'An ending like that is a cadence.',
              'A um fim assim chama-se cadência.',
              'A un final así se le llama cadencia.',
            )}
            meter
          />
        ),
        bass: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={ask}
            copy={
              w('In ', 'Em ', 'En ') +
              note(0) +
              w(
                ' major: see the last two notes.',
                ' maior: vê as duas últimas notas.',
                ' mayor: mira las dos últimas notas.',
              )
            }
            cards={deal(BASSES, runs, ({ notes, ends }) => ({
              notes: write({ notes }).map((x) => ({ ...x, name: note(x.n!) })),
              clef: 'bass',
              span: LOW,
              ...answers(ends),
            }))}
            hear={(card, finished) =>
              player.line(
                'card',
                card.notes.map((x) => octave.tone(x.n)),
                { gap: 0.6, ring: 0.7 },
                finished,
              )
            }
            more={w('Another ending', 'Outro fim', 'Otro final')}
            named
            wordy
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={ask}
            first={w('Listen to four chords', 'Ouve quatro acordes', 'Escucha cuatro acordes')}
            copy={w(
              'Follow the bass: here it plays the roots.',
              'Segue o baixo: aqui toca as fundamentais.',
              'Sigue el bajo: aquí toca las fundamentales.',
            )}
            cards={deal(ENDINGS, runs, ({ chords, ends }) => ({
              notes: [],
              chart: { chords, names: chords.map(name), hidden: [2, 3] },
              ...answers(ends),
            }))}
            hear={({ chart }: Card, finished) =>
              player.phrase(
                'card',
                strummed(
                  chart!.chords.map((c) => shape(c).notes),
                  [1.5, 1.5, 1.5, 3],
                  GAP,
                  { guitar: !piano },
                ),
                finished,
              )
            }
            byEar
            wordy
            more={w('Another ending', 'Outro fim', 'Otro final')}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...MOZART}
            label={say.read}
            ask={w('Play both endings', 'Toca os dois finais', 'Toca los dos finales')}
            lines={THEME.map((l) => l.notes.length)}
            won={w(
              'A question, and its answer',
              'Uma pergunta, e a resposta',
              'Una pregunta, y su respuesta',
            )}
            wonCopy={piece}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[MOZART]}
            band={(gap, lead) => beside(joined(THEME_BASSES), THEME_LOW, gap, lead)}
            won={w('With Mozart’s left hand', 'Com a mão esquerda de Mozart', 'Con la izquierda de Mozart')}
            wonCopy={piece}
            meter
            end
          />
        ),
      }}
    />
  );
}
