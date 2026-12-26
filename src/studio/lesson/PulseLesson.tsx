import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { figuresOf } from './layOut';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { countedIn, GAP } from './pulse';
import { InTime, Quiz } from './reading';
import { Rhythm } from './Rhythm';
import {
  BASS_A,
  beside,
  BOURREE_BASS,
  BOURREE_LINE,
  ELISE_LINE,
  LOWER,
  TAPS,
  THREES,
  UNITS,
  WRITTEN,
} from './sounds';
import { leadIn } from './staff';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

const sign = (bar: number, unit?: number) => figuresOf(bar, unit).join('/');
/** "Which note is the beat": what the lower number of a time signature says. */
export default function PulseLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('pulse');
  const { hear, written } = useRhythms(player);
  const it: Record<number, string> = {
    1: w('the quarter note', 'a semínima', 'la negra'),
    2: w('the half note', 'a mínima', 'la blanca'),
    0.5: w('the eighth note', 'a colcheia', 'la corchea'),
  };
  const beat = (unit: number) => it[unit] + w(' is the beat', ' é o tempo', ' es el tiempo');
  const upper = (text: string) => text[0].toUpperCase() + text.slice(1);
  return (
    <LessonFrame
      id="pulse"
      player={player}
      screens={{
        ways: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w(
              'Listen, and look at the notes.',
              'Ouve, e olha para as notas.',
              'Escucha, y mira las notas.',
            )}
            two={WRITTEN.map((tune) => ({
              name: sign(tune.bar!, tune.unit),
              tune,
              copy: upper(beat(tune.unit!)) + '.',
              spot: [],
              // It sounds the same each time.
              gap: (GAP * 0.85) / tune.unit!,
            }))}
            won={w(
              'The same tune, written three ways',
              'A mesma melodia, escrita de três maneiras',
              'La misma melodía, escrita de tres maneras',
            )}
            wonCopy={w(
              'The lower number says which note is the beat.',
              'O número de baixo diz que figura é o tempo.',
              'El número de abajo dice qué figura vale un tiempo.',
            )}
            meter
          />
        ),
        lower: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which note is the beat?', 'Que figura vale um tempo?', '¿Qué figura vale un tiempo?')}
            copy={w('Look at the lower number.', 'Olha para o número de baixo.', 'Mira el número de abajo.')}
            cards={deal(LOWER, runs, (tune) => ({
              notes: written(tune),
              rhythm: tune,
              bar: tune.bar,
              unit: tune.unit,
              meter: true,
              options: UNITS.map((u) => ({
                label: <Rhythm tune={{ notes: [4], beats: [u] }} />,
                said: upper(it[u]),
              })),
              right: UNITS.indexOf(tune.unit as 1),
              yes: say.yes + it[tune.unit!],
              no: say.no + it[tune.unit!],
            }))}
            hear={hear}
            more={say.another}
            help
          />
        ),
        sign: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which time signature?', 'Que compasso é este?', '¿Qué compás es este?')}
            copy={w('What are there three of?', 'De que figura há três?', '¿De qué figura hay tres?')}
            cards={deal(THREES, runs, (tune) => ({
              notes: written(tune),
              rhythm: tune,
              bar: tune.bar,
              unit: tune.unit,
              options: UNITS.map((u) => ({ label: sign(3 * u, u) })),
              right: UNITS.indexOf(tune.unit as 1),
              yes: say.yes + beat(tune.unit!),
              no: w('No, ', 'Não, ', 'No, ') + beat(tune.unit!),
            }))}
            hear={hear}
            more={say.another}
            help
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            copy={w('Start, and count along.', 'Começa, e conta também.', 'Empieza, y cuenta también.')}
            tunes={TAPS}
            won={TAPS.map((t) => sign(t.bar!, t.unit) + '!')}
            more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
            drum
            meter
          />
        ),
        bach: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={w(
              'Count two bars, then play.',
              'Conta dois compassos e toca.',
              'Cuenta dos compases y toca.',
            )}
            tunes={[BOURREE_LINE]}
            band={(gap, lead) => beside(BOURREE_BASS, BASS_A, gap, lead)}
            wonCopy={
              <>
                <cite>Bourrée</cite>, Bach
              </>
            }
            meter
          />
        ),
        elise: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.lead(leadIn(ELISE_LINE) / countedIn(ELISE_LINE.unit))}
            tunes={[ELISE_LINE]}
            wonCopy={
              <>
                <cite>{w('Für Elise', 'Para Elisa', 'Para Elisa')}</cite>, Beethoven
              </>
            }
            meter
          />
        ),
      }}
    />
  );
}
