import { useWords } from '../words';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import {
  drone,
  GRACE,
  GRACE_SPAN,
  GRACE_TUNE,
  isIn,
  MAJOR_TUNE,
  ODD_ONE,
  PENTA,
  PENTA_EARS,
  PENTA_TUNE,
  SCALES,
} from './playing';
import { lengthOf } from './staff';
import { Reach } from './Reach';
import { InTime, Quiz, ReadLine } from './reading';
import { along } from './sounds';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const KINDS = ['major', 'minor', 'penta'] as const;
/** "The five-note scale": without half steps, and in songs from every part of the world. */
export default function PentaLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('penta');
  const octave = useOctave(player, { over: 17 });
  const name = useNames();
  const word = {
    major: w('Major', 'Maior', 'Mayor'),
    minor: w('Minor', 'Menor', 'Menor'),
    penta: w('Five notes', 'Cinco notas', 'Cinco notas'),
    blues: w('Blues', 'Blues', 'Blues'),
  };
  const up: Record<number, string> = {
    2: w('Go up a whole step', 'Sobe um tom', 'Sube un tono'),
    3: w('Go up three half steps', 'Sobe três meios-tons', 'Sube tres semitonos'),
  };
  const grace = <cite>Amazing Grace</cite>;
  const line = (card: Card, finished?: () => void) =>
    player.line(
      'card',
      (card.shown ?? card.notes).map(({ n }) => octave.tone(n)),
      { gap: 0.36, ring: 0.45 },
      finished,
    );
  const no = w('No, ', 'Não, ', 'No, ');
  const more = w('Another one', 'Outra', 'Otra');
  return (
    <LessonFrame
      id="penta"
      player={player}
      screens={{
        climb: (props) => (
          <Reach
            {...props}
            label={w('Climb', 'Sobe', 'Sube')}
            copy={w('Starting on ', 'A começar no ', 'Empezando en ') + name(0) + '.'}
            asks={along(PENTA).map((a) => ({ ...a, ask: up[a.to - a.from] }))}
            won={w('Five notes, then home', 'Cinco notas, e casa', 'Cinco notas, y a casa')}
            wonCopy={w(
              'That is the pentatonic scale.',
              'É a escala pentatónica.',
              'Es la escala pentatónica.',
            )}
            hear={w('Hear the scale', 'Ouvir a escala', 'Oír la escala')}
            staff
            counted
          />
        ),
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: word.major,
                tune: MAJOR_TUNE,
                copy: w('It has two half steps.', 'Tem dois meios-tons.', 'Tiene dos semitonos.'),
                spot: [4, 5, 11, 12],
              },
              {
                name: word.penta,
                tune: PENTA_TUNE,
                copy: w('It has none.', 'Não tem nenhum.', 'No tiene ninguno.'),
                spot: [],
              },
            ]}
            won={w('Without ', 'Sem ', 'Sin ') + name(5) + w(' and ', ' nem ', ' ni ') + name(11)}
            wonCopy={w(
              'Without half steps, little clashes.',
              'Sem meios-tons, quase nada choca.',
              'Sin semitonos, casi nada choca.',
            )}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.find}
            ask={w('Tap the note to leave out', 'Carrega na nota a mais', 'Pulsa la nota que sobra')}
            copy={w('The scale: ', 'A escala: ', 'La escala: ') + PENTA.slice(0, 5).map(name).join(' ') + '.'}
            cards={deal(ODD_ONE, runs, (notes) => {
              const right = notes.findIndex((n) => !isIn(PENTA, n));
              return {
                notes: notes.map((n) => ({ n })),
                shown: notes.map((n) => ({ n, name: name(n) })),
                right,
                yes: say.yes + name(notes[right]),
                no: no + w('it is ', 'é o ', 'es el ') + name(notes[right]),
                span: { over: 17 },
              };
            })}
            hear={line}
            more={say.another}
            named
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which scale is it?', 'Que escala é?', '¿Qué escala es?')}
            first={w('Listen to a scale', 'Ouve uma escala', 'Escucha una escala')}
            copy={w(
              'The five-note one goes by quickly.',
              'A de cinco notas passa depressa.',
              'La de cinco notas pasa deprisa.',
            )}
            cards={deal(PENTA_EARS, runs, ({ is, root, down }) => {
              const notes = SCALES[is].map((n) => n + root);
              return {
                notes: [{ n: 4, hidden: true }],
                shown: write({ notes: down ? notes.reverse() : notes, flats: [3, 8, 10] }),
                options: KINDS.map((k) => ({ label: word[k] })),
                right: KINDS.findIndex((k) => k === is),
                yes: say.yes + word[is].toLowerCase(),
                no: no + word[is].toLowerCase(),
                span: { over: 17 },
              };
            })}
            hear={line}
            byEar
            more={more}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...joined(GRACE.slice(0, 2))}
            label={say.read}
            ask={w('All five, in a real song', 'As cinco, numa canção', 'Las cinco, en una canción')}
            copy={grace}
            lines={GRACE.slice(0, 2).map((l) => l.notes.length)}
            bar={3}
            up={1}
            span={GRACE_SPAN}
            won={w('Only those five notes', 'Só essas cinco notas', 'Solo esas cinco notas')}
            wonCopy={grace}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={w(
              'Two low notes hold on, like bagpipes.',
              'Com dois sons graves, como uma gaita.',
              'Con dos sonidos graves, como una gaita.',
            )}
            tunes={[GRACE_TUNE]}
            band={(gap, lead) => drone(gap, lead, lengthOf(GRACE_TUNE))}
            won={w('The whole verse!', 'A estrofe inteira!', '¡La estrofa entera!')}
            wonCopy={grace}
            meter
            end
          />
        ),
      }}
    />
  );
}
