import { useWords } from '../words';
import { NoteSign } from './NoteSign';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { GAP } from './pulse';
import { deal } from './cards';
import { InTime, Quiz, Watch } from './reading';
import { CLAIR, FILL } from './staff';
import { useOctave } from './useOctave';
import { usePlayer } from './usePlayer';

const SIZES = [1, 2, 4];

/** "Notes in time": bars, and a tune played with the beat. */
export default function TimeLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('time');
  const octave = useOctave(player);
  const names: Record<number, string> = {
    1: w('Quarter note, 1 beat', 'Semínima, 1 tempo', 'Negra, 1 tiempo'),
    2: w('Half note, 2 beats', 'Mínima, 2 tempos', 'Blanca, 2 tiempos'),
    4: w('Whole note, 4 beats', 'Semibreve, 4 tempos', 'Redonda, 4 tiempos'),
  };
  const title = <cite>Au clair de la lune</cite>;
  return (
    <LessonFrame
      id="time"
      player={player}
      screens={{
        watch: (props) => (
          <Watch
            {...props}
            label={w('Watch and listen', 'Vê e ouve', 'Mira y escucha')}
            ask={w('Follow the notes', 'Segue as notas', 'Sigue las notas')}
            tune={CLAIR}
            won={w('Every four beats, a line', 'Quatro tempos, uma barra', 'Cuatro tiempos, una línea')}
            wonCopy={w(
              'Between two lines: one bar.',
              'Entre duas barras: um compasso.',
              'Entre dos líneas: un compás.',
            )}
          />
        ),
        bar: (props) => (
          <Quiz
            {...props}
            label={w('Fill the bar', 'Completa', 'Completa')}
            ask={w('What is missing?', 'O que falta?', '¿Qué falta?')}
            copy={w(
              'Each bar holds four beats.',
              'Cada compasso tem quatro tempos.',
              'Cada compás tiene cuatro tiempos.',
            )}
            cards={deal(FILL, runs, ({ bar, gap }) => ({
              notes: bar.map((beats, i) => ({ n: 4, beats, hidden: i === gap })),
              shown: bar.map((beats) => ({ n: 4, beats })),
              options: SIZES.map((n) => ({ label: <NoteSign beats={n} />, said: names[n] })),
              right: SIZES.indexOf(bar[gap]),
              yes: w('Yes, that makes four', 'Sim, assim dá quatro', 'Sí, así suman cuatro'),
              no: w('No, count to four', 'Não, conta até quatro', 'No, cuenta hasta cuatro'),
            }))}
            hear={({ shown }) =>
              player.line(
                'card',
                shown!.map(({ n }) => octave.tone(n)),
                {
                  gap: GAP,
                  beats: shown!.map((x) => x.beats!),
                  ring: shown!.at(-1)!.beats! * GAP,
                },
              )
            }
            more={w('Another bar', 'Outro compasso', 'Otro compás')}
          />
        ),
        tap: (props) => (
          <InTime
            {...props}
            label={w('Tap it', 'Bate', 'Tócalo')}
            ask={w('Tap each note', 'Bate o ritmo', 'Marca el ritmo')}
            copy={w(
              'One tap for each, long or short.',
              'Uma batida por nota, longa ou curta.',
              'Un toque por nota, larga o corta.',
            )}
            tunes={[CLAIR]}
            drum
            won={w('You tapped it in time', 'Bateste a tempo', 'Lo has tocado a tiempo')}
            wonCopy={title}
          />
        ),
        play: (props) => (
          <InTime
            {...props}
            label={w('With the beat', 'Com a pulsação', 'Con el pulso')}
            ask={w('Play it in time', 'Toca a tempo', 'Tócala a tiempo')}
            copy={w('Four beats, then you.', 'Quatro tempos, depois tu.', 'Cuatro tiempos, luego tú.')}
            tunes={[CLAIR]}
            won={w('You read it in time', 'Leste a tempo', 'La has leído a tiempo')}
            wonCopy={title}
          />
        ),
      }}
    />
  );
}
