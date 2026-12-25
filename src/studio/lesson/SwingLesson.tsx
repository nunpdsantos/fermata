import { useWords } from '../words';
import { deal } from './cards';
import { countsOf } from './keeping';
import { PARTS, ROW, SIGNS, TAPS } from './minors';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { InTime, Quiz, Watch } from './reading';
import { figuresOf } from './layOut';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

const OVER_8 = [6, 9, 12];
/** "Beats of three": 6/8, 9/8 and 12/8, whose beats have three parts. */
export default function SwingLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('swing');
  const { hear, written } = useRhythms(player);
  const parts = (n: number) =>
    n === 2 ? w('two parts', 'duas partes', 'dos partes') : w('three parts', 'três partes', 'tres partes');
  return (
    <LessonFrame
      id="swing"
      player={player}
      screens={{
        watch: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Hear three in every beat', 'Ouve três em cada tempo', 'Oye tres en cada tiempo')}
            won={w(
              'Six eighth notes, two beats',
              'Seis colcheias, dois tempos',
              'Seis corcheas, dos tiempos',
            )}
            wonCopy={w('That is 6/8.', 'É o compasso 6/8.', 'Es el compás de 6/8.')}
            tune={ROW[0]}
            names={countsOf(ROW[0], '')}
            gap={GAP * 0.9}
            beat
            meter
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w(
              'How many parts in a beat?',
              'Quantas partes tem o tempo?',
              '¿Cuántas partes tiene el tiempo?',
            )}
            first={w('Listen to the beat', 'Ouve o tempo', 'Escucha el tiempo')}
            copy={w(
              'Tap your foot, then count.',
              'Bate o pé e depois conta.',
              'Marca con el pie y luego cuenta.',
            )}
            cards={deal(PARTS, runs, (tune) => {
              const n = tune.unit ? 3 : 2;
              return {
                notes: [{ n: 4, hidden: true }],
                shown: written(tune),
                bar: tune.bar,
                unit: tune.unit,
                options: [2, 3].map((x) => ({ label: x, said: parts(x) })),
                right: n - 2,
                yes: say.yes + parts(n),
                no: w('No, ', 'Não, ', 'No, ') + parts(n),
              };
            })}
            hear={hear}
            byEar
            more={w('Another one', 'Outro', 'Otro')}
          />
        ),
        sign: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which time signature?', 'Que compasso é este?', '¿Qué compás es este?')}
            copy={w('Count the eighth notes.', 'Conta as colcheias.', 'Cuenta las corcheas.')}
            cards={deal(SIGNS, runs, (tune) => {
              const [n] = figuresOf(tune.bar!, tune.unit);
              const it = n + w(' eighth notes', ' colcheias', ' corcheas');
              return {
                notes: written(tune),
                rhythm: tune,
                bar: tune.bar,
                unit: tune.unit,
                options: OVER_8.map((x) => ({ label: x + '/8' })),
                right: OVER_8.indexOf(n),
                yes: say.yes + it,
                no: w('No, ', 'Não, ', 'No, ') + it,
              };
            })}
            hear={hear}
            more={say.another}
            help
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            copy={say.lead(6)}
            tunes={TAPS}
            won={['6/8!', '9/8!', '12/8!']}
            more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
            drum
            meter
          />
        ),
        row: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.lead(6)}
            tunes={ROW}
            won={[say.time.won, w('The whole song!', 'A canção inteira!', '¡La canción entera!')]}
            wonCopy={<cite>Row, Row, Row Your Boat</cite>}
            more={w('The second line', 'A segunda linha', 'La segunda línea')}
            meter
          />
        ),
      }}
    />
  );
}
