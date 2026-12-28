import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { A, AROUND_A } from './minors';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz, ReadLine } from './reading';
import {
  along,
  BOURREE_LINE,
  DOWNWARDS,
  JUMPING,
  MINORS,
  SMOOTH,
  THERE_AND_BACK,
  TOPS,
  UPWARDS,
  WHICH_MINOR,
  type Minor,
} from './sounds';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Melodic minor": two notes raised on the way up, and plain on the way down. */
export default function MelodicLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('melodic');
  const say = usePhrases();
  const octave = useOctave(player, AROUND_A);
  const name = useNames();
  const word: Record<Minor, string> = {
    natural: w('Natural', 'Natural', 'Natural'),
    harmonic: w('Harmonic', 'Harmónica', 'Armónica'),
    melodic: w('Melodic', 'Melódica', 'Melódica'),
  };
  const and = w(' and ', ' e ', ' y ');
  const by = (d: number) =>
    Math.abs(d) === 1
      ? d > 0
        ? w('Go up a half step', 'Sobe meio-tom', 'Sube un semitono')
        : w('Go down a half step', 'Desce meio-tom', 'Baja un semitono')
      : d > 0
        ? w('Go up a whole step', 'Sobe um tom', 'Sube un tono')
        : w('Go down a whole step', 'Desce um tom', 'Baja un tono');
  const walk = (line: readonly number[]) => along(line).map((a) => ({ ...a, ask: by(a.to - a.from) }));
  const starting = (n: number) => w('Starting on ', 'A começar no ', 'Empezando en ') + name(n) + '.';
  const hear = w('Hear it', 'Ouvir', 'Oírlo');
  return (
    <LessonFrame
      id="melodic"
      player={player}
      screens={{
        up: (props) => (
          <Reach
            {...props}
            label={w('Going up', 'A subir', 'Hacia arriba')}
            copy={starting(UPWARDS[0])}
            asks={walk(UPWARDS)}
            won={w('Up: ', 'A subir: ', 'Al subir: ') + name(6) + and + name(8)}
            wonCopy={w('Two notes are raised.', 'Duas notas sobem meio-tom.', 'Dos notas suben un semitono.')}
            span={AROUND_A}
            hear={hear}
            staff
            counted
          />
        ),
        down: (props) => (
          <Reach
            {...props}
            label={w('Coming down', 'A descer', 'Hacia abajo')}
            copy={starting(DOWNWARDS[0])}
            asks={walk(DOWNWARDS)}
            won={w('Down: ', 'A descer: ', 'Al bajar: ') + name(7) + and + name(5)}
            wonCopy={w('Coming down, none is raised.', 'A descer, nenhuma sobe.', 'Al bajar, ninguna sube.')}
            span={AROUND_A}
            hear={hear}
            staff
            counted
          />
        ),
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w(
              'Listen to how each one ends.',
              'Ouve como acaba cada uma.',
              'Escucha cómo acaba cada una.',
            )}
            two={[
              {
                name: word.harmonic,
                tune: JUMPING,
                copy: w(
                  'With a jump before the end.',
                  'Com um salto antes do fim.',
                  'Con un salto antes del final.',
                ),
                spot: [5, 8],
              },
              {
                name: word.melodic,
                tune: SMOOTH,
                copy: w(
                  'No jump: it is easy to sing.',
                  'Sem salto: canta-se bem.',
                  'Sin salto: se canta bien.',
                ),
                spot: [6, 8],
              },
            ]}
            won={w(
              'Melodic: made for melodies',
              'Melódica: feita para melodias',
              'Melódica: hecha para melodías',
            )}
            wonCopy={name(6) + and + name(8) + w(' lead up to ', ' levam ao ', ' llevan al ') + name(9) + '.'}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which minor scale?', 'Que escala menor?', '¿Qué escala menor?')}
            first={w('Listen to how it ends', 'Ouve como acaba a escala', 'Escucha cómo acaba')}
            copy={w(
              'A jump? And is the last step a half step?',
              'Há um salto? O último passo é de meio-tom?',
              '¿Hay un salto? ¿El último es un semitono?',
            )}
            cards={deal(WHICH_MINOR, runs, ({ fifth, kind }) => {
              const notes = TOPS[kind].map((n) => n + fifth);
              return {
                notes: [{ n: notes[0], hidden: true }],
                shown: write({ notes }).map((x) => ({ ...x, name: name(x.n!) })),
                options: MINORS.map((m) => ({ label: word[m] })),
                right: MINORS.indexOf(kind),
                yes: say.yes + word[kind].toLowerCase(),
                no: w('No, ', 'Não, ', 'No, ') + word[kind].toLowerCase(),
                span: { over: 16 },
              };
            })}
            hear={(card, finished) =>
              player.line(
                'card',
                card.shown!.map(({ n }) => octave.tone(n)),
                { gap: 0.55, ring: 0.65 },
                finished,
              )
            }
            byEar
            more={w('Another one', 'Outra', 'Otra')}
            named
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            ask={w('Go up, and come down', 'Sobe, e volta a descer', 'Sube, y vuelve a bajar')}
            notes={THERE_AND_BACK}
            span={AROUND_A}
            won={name(A) + w(' melodic minor', ' menor melódica', ' menor melódica')}
            wonCopy={w(
              'Up one way, down another.',
              'Sobe de uma maneira, desce de outra.',
              'Sube de una manera, baja de otra.',
            )}
          />
        ),
        bach: (props) => (
          <ReadLine
            {...props}
            {...BOURREE_LINE}
            label={w('A tune by Bach', 'Uma melodia de Bach', 'Una melodía de Bach')}
            ask={w('Play Bach’s Bourrée', 'Toca a Bourrée de Bach', 'Toca la Bourrée de Bach')}
            won={w('You played Bach!', 'Tocaste Bach!', '¡Has tocado Bach!')}
            wonCopy={<cite>Bourrée BWV 996</cite>}
            gap={0.4}
          />
        ),
      }}
    />
  );
}
