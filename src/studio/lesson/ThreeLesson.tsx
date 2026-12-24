import { useWords } from '../words';
import { deal } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP, pulse } from './pulse';
import { InTime, Quiz, Watch } from './reading';
import { counts, FILL_THREE, THREES, TURN, TWELVE, WALTZ } from './keeping';
import { Rhythm } from './Rhythm';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

const SIZES = [1, 2, 3];

/** "Counting in three": bars of three beats, and the sign that says so. */
export default function ThreeLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('three');
  const say = usePhrases();
  const { hear, hidden } = useRhythms(player);
  const three = w('Three', 'Três', 'Tres');
  const four = w('Four', 'Quatro', 'Cuatro');
  return (
    <LessonFrame
      id="three"
      player={player}
      screens={{
        hear: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Count to three', 'Conta até três', 'Cuenta hasta tres')}
            tune={TURN}
            names={counts(TURN, '')}
            beat
            meter
            won={w('Strong, light, light', 'Forte, fraco, fraco', 'Fuerte, débil, débil')}
            wonCopy={w(
              'The 3 means three beats a bar.',
              'O 3: três tempos por compasso.',
              'El 3: tres tiempos por compás.',
            )}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Three or four?', 'Três ou quatro?', '¿Tres o cuatro?')}
            copy={w(
              'Count from each strong beat.',
              'Conta a partir de cada tempo forte.',
              'Cuenta desde cada tiempo fuerte.',
            )}
            cards={deal(THREES, runs, (n) => ({
              notes: [hidden],
              shown: Array.from({ length: 2 * n }, (_, i) => ({ n: i % n ? 7 : 0, beats: 1 })),
              bar: n,
              meter: true,
              options: [3, 4].map((x) => ({
                label: String(x),
                said: x + w(' beats', ' tempos', ' tiempos'),
              })),
              right: n - 3,
              yes: w('Yes, in ', 'Sim, a ', 'Sí, de ') + (n === 3 ? three : four).toLowerCase(),
              no: w('No, in ', 'Não, a ', 'No, de ') + (n === 3 ? three : four).toLowerCase(),
            }))}
            hear={({ bar = 4 }, finished) => {
              const beats = pulse({ beats: TWELVE, group: bar, gap: GAP * 0.72 });
              const at = beats.at.map((b) => (b === undefined ? b : b % (2 * bar)));
              player.phrase('card', { ...beats, at }, finished);
            }}
            byEar
            more={w('Another one', 'Outro', 'Otro')}
          />
        ),
        bar: (props) => (
          <Quiz
            {...props}
            label={say.fill}
            ask={w('Which note is missing?', 'Que nota falta?', '¿Qué nota falta?')}
            copy={w(
              'With a dot, a half note lasts three.',
              'Com um ponto, a mínima dura três.',
              'Con un puntillo, la blanca dura tres.',
            )}
            cards={deal(FILL_THREE, runs, ({ bar, gap }) => ({
              notes: bar.map((beats, i) => ({ n: 4, beats, hidden: i === gap })),
              shown: bar.map((beats) => ({ n: 4, beats })),
              bar: 3,
              meter: true,
              options: SIZES.map((n) => ({
                label: <Rhythm tune={{ notes: [4], beats: [n] }} />,
                said: say.notes[n],
              })),
              right: SIZES.indexOf(bar[gap]),
              yes: w('Yes, that makes three', 'Sim, assim dá três', 'Sí, así suman tres'),
              no: w('No, count to three', 'Não, conta até três', 'No, cuenta hasta tres'),
            }))}
            hear={hear}
            more={say.another}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            copy={w('Let the last one ring.', 'Deixa soar a última.', 'Deja sonar la última.')}
            tunes={[WALTZ]}
            drum
            meter
          />
        ),
        play: (props) => <InTime {...props} {...say.time} copy={say.three} tunes={[WALTZ]} meter end />,
      }}
    />
  );
}
