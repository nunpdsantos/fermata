import { useWords } from '../words';
import {
  COUNTED,
  FOUR_OR_FIVE,
  LIMPING,
  LIMPING_TUNE,
  ODD_TAPS,
  PROMENADE,
  SIGNED,
  SIGNED_AS,
} from './building';
import { deal } from './cards';
import { Compare } from './Compare';
import { figuresOf } from './layOut';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

/** "Five and seven": bars whose beats do not all go in twos or threes. */
export default function OddLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('odd');
  const { hear, written, hidden } = useRhythms(player);
  const names = [w('Four', 'Quatro', 'Cuatro'), w('Five', 'Cinco', 'Cinco'), w('Seven', 'Sete', 'Siete')];
  const copies = [
    w('As in most songs.', 'Como em quase todas as canções.', 'Como en casi todas las canciones.'),
    w('Three and two.', 'Três e dois.', 'Tres y dos.'),
    w('Two, two and three, and quick.', 'Dois, dois e três, e depressa.', 'Dos, dos y tres, y rápido.'),
  ];
  const beats = (n: number) => n + w(' beats', ' tempos', ' tiempos');
  const no = w('No, ', 'Não, ', 'No, ');
  const limping = (
    <cite>
      {w('Symphony No. 6, Tchaikovsky', 'Sinfonia n.º 6, Tchaikovsky', 'Sinfonía n.º 6, Chaikovski')}
    </cite>
  );
  return (
    <LessonFrame
      id="odd"
      player={player}
      screens={{
        hear: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={COUNTED.map((tune, i) => ({
              name: names[i],
              tune,
              copy: copies[i],
              spot: [],
              gap: GAP * 0.85,
            }))}
            won={w(
              'Bars of five, and of seven',
              'Compassos de cinco e de sete',
              'Compases de cinco y de siete',
            )}
            wonCopy={w(
              'They are made of twos and threes.',
              'São feitos de dois e de três.',
              'Están hechos de dos y de tres.',
            )}
            meter
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w(
              'How many beats in a bar?',
              'Quantos tempos por compasso?',
              '¿Cuántos tiempos por compás?',
            )}
            first={w('Listen to two bars', 'Ouve dois compassos', 'Escucha dos compases')}
            copy={w(
              'The first click is stronger.',
              'O primeiro clique é mais forte.',
              'El primer clic es más fuerte.',
            )}
            cards={deal(FOUR_OR_FIVE, runs, (tune) => ({
              notes: [hidden],
              shown: written(tune),
              bar: tune.bar,
              groups: tune.groups,
              options: [4, 5].map((n) => ({ label: n, said: beats(n) })),
              right: tune.bar! - 4,
              yes: say.yes + beats(tune.bar!),
              no: no + beats(tune.bar!),
            }))}
            hear={hear}
            byEar
            more={w('Another one', 'Outros dois', 'Otros dos')}
          />
        ),
        sign: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which time signature?', 'Que compasso é este?', '¿Qué compás es este?')}
            copy={w(
              'Count quarter notes, or eighths.',
              'Conta semínimas, ou colcheias.',
              'Cuenta negras, o corcheas.',
            )}
            cards={deal(SIGNED, runs, (tune) => {
              const is = figuresOf(tune.bar!, tune.unit).join('/');
              return {
                notes: written(tune),
                rhythm: tune,
                bar: tune.bar,
                unit: tune.unit,
                groups: tune.groups,
                options: SIGNED_AS.map((label) => ({ label })),
                right: SIGNED_AS.findIndex((s) => s === is),
                yes: say.yes + is,
                no: no + is,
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
            tunes={ODD_TAPS}
            won={['3 + 2!', '2 + 3!', '2 + 2 + 3!']}
            more={w('Another rhythm', 'Outro ritmo', 'Otro ritmo')}
            drum
            meter
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...LIMPING_TUNE}
            label={say.read}
            ask={w('A waltz with five beats', 'Uma valsa de cinco tempos', 'Un vals de cinco tiempos')}
            copy={limping}
            lines={LIMPING.map((l) => l.notes.length)}
            won={w('Two, then three: it limps', 'Dois e três: coxeia', 'Dos y tres: cojea')}
            wonCopy={limping}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[LIMPING_TUNE, PROMENADE]}
            won={[
              say.time.won,
              w('Five, then six: a walk', 'Cinco e seis: um passeio', 'Cinco y seis: un paseo'),
            ]}
            wonCopies={[
              limping,
              <cite key="walk">{w('Promenade, Mussorgsky', 'Passeio, Mussorgsky', 'Paseo, Músorgski')}</cite>,
            ]}
            more={w('Another piece', 'Outra peça', 'Otra pieza')}
            meter
          />
        ),
      }}
    />
  );
}
