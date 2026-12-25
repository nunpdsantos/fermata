import { useWords } from '../words';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { A, AROUND_A, CLIMB, G, G_SHARP, HEARD, LEADING, MERRY_TUNE, PLAIN, RAISED, TOP } from './minors';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach, type Reaching } from './Reach';
import { InTime, Quiz, ReadLine } from './reading';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "The minor scale": the notes of C major from A, and the seventh that is raised to lead home. */
export default function LeadLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('lead');
  const say = usePhrases();
  const octave = useOctave(player, AROUND_A);
  const name = useNames();
  const by = [
    '',
    w('Go up a half step', 'Sobe meio-tom', 'Sube un semitono'),
    w('Go up a whole step', 'Sobe um tom', 'Sube un tono'),
    w('Go up three half steps', 'Sobe três meios-tons', 'Sube tres semitonos'),
  ];
  const climb = (line: readonly number[]): Reaching[] =>
    line.slice(1).map((to, i) => ({ from: line[i], to, ask: by[to - line[i]] }));
  const natural = w('Natural', 'Natural', 'Natural');
  const harmonic = w('Harmonic', 'Harmónica', 'Armónica');
  const hear = (card: Card, finished?: () => void) =>
    player.line(
      'card',
      card.shown!.map(({ n }) => octave.tone(n)),
      { gap: 0.55, ring: 0.65 },
      finished,
    );
  const scale = w('Hear the scale', 'Ouvir a escala', 'Oír la escala');
  const withNote = (n: number) => w('With ', 'Com ', 'Con ') + name(n) + '.';
  return (
    <LessonFrame
      id="lead"
      player={player}
      screens={{
        climb: (props) => (
          <Reach
            {...props}
            label={w('Climb', 'Sobe', 'Sube')}
            copy={w('Starting on ', 'A começar no ', 'Empezando en ') + name(A) + '.'}
            asks={climb(CLIMB)}
            won={w('A minor scale', 'Uma escala menor', 'Una escala menor')}
            wonCopy={
              w('The notes of ', 'As notas de ', 'Las notas de ') +
              name(0) +
              w(' major, from ', ' maior, a partir do ', ' mayor, desde ') +
              name(A) +
              '.'
            }
            span={AROUND_A}
            hear={scale}
            staff
            counted
          />
        ),
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            copy={w('Only one note changes.', 'Só muda uma nota.', 'Solo cambia una nota.')}
            two={[
              { name: natural, tune: PLAIN, copy: withNote(G), spot: [G] },
              { name: harmonic, tune: RAISED, copy: withNote(G_SHARP), spot: [G_SHARP] },
            ]}
            won={name(G_SHARP) + w(' pulls towards ', ' puxa para o ', ' tira hacia el ') + name(A)}
            wonCopy={w(
              'The harmonic scale has it.',
              'É a nota da escala harmónica.',
              'Es la nota de la escala armónica.',
            )}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Natural or harmonic?', 'Natural ou harmónica?', '¿Natural o armónica?')}
            first={w('Listen to how it ends', 'Ouve como acaba a escala', 'Escucha cómo acaba')}
            copy={w('Harmonic has ', 'A harmónica tem ', 'La armónica tiene ') + name(G_SHARP) + '.'}
            cards={deal(HEARD, runs, ({ notes, raised }) => {
              const it = (raised ? harmonic : natural).toLowerCase();
              return {
                notes: [{ n: notes[0], hidden: true }],
                shown: write({ notes }).map((x) => ({ ...x, name: name(x.n!) })),
                options: [{ label: natural }, { label: harmonic }],
                right: raised ? 1 : 0,
                yes: say.yes + it,
                no: w('No, ', 'Não, ', 'No, ') + it,
                span: AROUND_A,
              };
            })}
            hear={hear}
            byEar
            more={w('Another one', 'Outra', 'Otra')}
            named
          />
        ),
        top: (props) => (
          <Reach
            {...props}
            label={w('The last steps', 'Os últimos passos', 'Los últimos pasos')}
            copy={w('Starting on ', 'A começar no ', 'Empezando en ') + name(TOP[0]) + '.'}
            asks={climb(TOP)}
            won={w('The harmonic ending', 'O fim da harmónica', 'El final de la armónica')}
            wonCopy={w(
              'One, three, one: that is its sound.',
              'Um, três, um: é o som dela.',
              'Uno, tres, uno: es su sonido.',
            )}
            span={AROUND_A}
            hear={w('Hear it', 'Ouvir', 'Oírlo')}
            staff
            counted
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            notes={LEADING}
            span={AROUND_A}
            won={
              w('You played in ', 'Tocaste em ', 'Has tocado en ') + name(A) + w(' minor', ' menor', ' menor')
            }
          />
        ),
        tune: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.three}
            tunes={[MERRY_TUNE]}
            wonCopy={<cite>God Rest Ye Merry, Gentlemen</cite>}
            meter
            end
          />
        ),
      }}
    />
  );
}
