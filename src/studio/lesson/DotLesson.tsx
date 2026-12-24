import { useWords } from '../words';
import { deal } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { InTime, Quiz, Watch } from './reading';
import { counts, DOTTED, JOY, LASTS, LEAN, LENGTHS } from './keeping';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

/** "The dot": half as long again, and the tune that needs it. */
export default function DotLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('dot');
  const say = usePhrases();
  const { which, hear } = useRhythms(player);
  const title = <cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>;
  const size = (n: number) => (n === 1.5 ? '1½' : String(n));
  const beats = (n: number) =>
    size(n) + ' ' + (n === 1 ? w('beat', 'tempo', 'tiempo') : w('beats', 'tempos', 'tiempos'));
  return (
    <LessonFrame
      id="dot"
      player={player}
      screens={{
        hear: (props) => (
          <Watch
            {...props}
            label={say.watch}
            ask={w('Hear long, then quick', 'Ouve: longa, depois rápida', 'Escucha: larga y rápida')}
            tune={LEAN}
            names={counts(LEAN, w('&', 'e', 'y'))}
            beat
            gap={GAP * 1.3}
            meter
            won={w('A dot adds half', 'O ponto soma metade', 'El puntillo suma la mitad')}
            wonCopy={w(
              'One beat, and half of one more.',
              'Um tempo, e mais meio.',
              'Un tiempo, y medio más.',
            )}
          />
        ),
        how: (props) => (
          <Quiz
            {...props}
            label={w('Just look', 'Só com os olhos', 'Solo con la vista')}
            ask={w('How many beats?', 'Quantos tempos?', '¿Cuántos tiempos?')}
            cards={deal(LASTS, runs, (n) => ({
              notes: [{ n: 4, beats: n }],
              options: LENGTHS.map((x) => ({ label: size(x), said: beats(x) })),
              right: LENGTHS.indexOf(n),
              yes: w('Yes, ', 'Sim, ', 'Sí, ') + beats(n),
              no: w('No, ', 'Não, ', 'No, ') + beats(n),
              bar: Infinity,
            }))}
            hear={hear}
            more={w('Another note', 'Outra nota', 'Otra nota')}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={say.which}
            copy={w('Is one of them longer?', 'Há alguma mais longa?', '¿Hay alguna más larga?')}
            cards={which(DOTTED, runs)}
            hear={hear}
            byEar
            rows
            more={w('Another one', 'Outro', 'Otro')}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            {...say.tap}
            copy={w(
              'You played this one before.',
              'Já tocaste esta melodia.',
              'Esta melodía ya la has tocado.',
            )}
            tunes={[JOY]}
            drum
            meter
            wonCopy={title}
          />
        ),
        play: (props) => (
          <InTime {...props} {...say.time} copy={say.four} tunes={[JOY]} meter end wonCopy={title} />
        ),
      }}
    />
  );
}
