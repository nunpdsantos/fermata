import { useWords } from '../words';
import { deal } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz, Watch } from './reading';
import { counts, FILL_REST, HOLE, HOLES } from './keeping';
import { Rhythm } from './Rhythm';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

const SIZES = [1, 2, 4];

/** "Silences": rests are counted like notes. */
export default function RestLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('rest');
  const say = usePhrases();
  const { hear } = useRhythms(player);
  return (
    <LessonFrame
      id="rest"
      player={player}
      screens={{
        hear: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Count the silences', 'Conta os silêncios', 'Cuenta los silencios')}
            tune={HOLE}
            names={counts(HOLE, '')}
            beat
            won={w('The beat goes on', 'A pulsação continua', 'El pulso sigue')}
            wonCopy={w(
              'A rest: one beat of silence.',
              'Uma pausa: um tempo de silêncio.',
              'Este signo: un tiempo de silencio.',
            )}
          />
        ),
        sign: (props) => (
          <Quiz
            {...props}
            label={say.fill}
            ask={w('Which rest fits?', 'Que pausa falta?', '¿Qué silencio falta?')}
            copy={w(
              'Notes and rests make four together.',
              'Notas e pausas somam quatro.',
              'Notas y silencios suman cuatro.',
            )}
            cards={deal(FILL_REST, runs, ({ bar, gap }, i) => {
              const notes = bar.map((beats, k) => ({ n: k === gap ? null : 4, beats }));
              return {
                notes: notes.map((x, k) => ({ ...x, hidden: k === gap })),
                shown: notes,
                options: SIZES.map((n) => ({
                  label: (
                    <>
                      <Rhythm tune={{ notes: [null], beats: [n] }} />
                      {/* What each is worth, until they have been met. */}
                      {!runs && i < 2 && <small>{n}</small>}
                    </>
                  ),
                  said: say.rests[n],
                })),
                right: SIZES.indexOf(bar[gap]),
                yes: w('Yes, that makes four', 'Sim, assim dá quatro', 'Sí, así suman cuatro'),
                no: w('No, count to four', 'Não, conta até quatro', 'No, cuenta hasta cuatro'),
              };
            })}
            hear={hear}
            more={say.another}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            copy={w('Leave the silences empty.', 'Nas pausas, não batas.', 'En los silencios, no toques.')}
            tunes={[HOLES]}
            drum
          />
        ),
        play: (props) => <InTime {...props} {...say.time} copy={say.four} tunes={[HOLES]} end />,
      }}
    />
  );
}
