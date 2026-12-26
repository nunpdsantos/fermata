import { tone } from '../music';
import { useWords } from '../words';
import { deal, type Card } from './cards';
import { pile, strummed } from './chords';
import { BOTTOMS, BROKEN, GAPS, GAPS_SPAN, TURNING, turned, type Position } from './minors';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { mod } from '../music';

const AROUND = { under: 0, over: 14 };
const ROOTS = [0, 5, 7];
/** "Chords turned over": the same three notes with another one at the bottom. */
export default function TurnLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('turn');
  const { note, hear, octave, piano } = useChords(player);
  const more = w('Another chord', 'Outro acorde', 'Otro acorde');
  /** From the lowest note up, and then all at once. */
  const opened = ({ shown }: Card, finished?: () => void) => {
    const { n, over = [] } = shown![0];
    const notes = [n!, ...over.map((x) => x.n)].map((x) => tone(octave.at(x)));
    player.phrase(
      'card',
      strummed([...notes.map((x) => [x]), notes], [1, 1, 1, 3], 0.45, { guitar: !piano, told: false }),
      finished,
    );
  };
  const letters = (position: Position) => turned(0, position).map(note).join(' ');
  return (
    <LessonFrame
      id="turn"
      player={player}
      screens={{
        flip: (props) => (
          <Stack
            {...props}
            label={w('Turn it over', 'Vira-o', 'Dale la vuelta')}
            rounds={TURNING.map(({ given, want, chord, way }) => ({
              ask:
                way === 'up'
                  ? w('Raise the bottom note', 'Sobe a nota de baixo', 'Sube la nota de abajo')
                  : w('Lower the top note', 'Desce a nota de cima', 'Baja la nota de arriba'),
              copy:
                note(want) +
                w(', an octave ', ', uma oitava ', ', una octava ') +
                (way === 'up'
                  ? w('higher.', 'mais acima.', 'más arriba.')
                  : w('lower.', 'mais abaixo.', 'más abajo.')),
              given,
              want: [want],
              chord,
              won: note(chord[0]) + w(' at the bottom', ' em baixo', ' abajo'),
              wonCopy:
                way === 'up'
                  ? w('First inversion.', '1.ª inversão.', '1.ª inversión.')
                  : w('Second inversion.', '2.ª inversão.', '2.ª inversión.'),
            }))}
            span={AROUND}
            more={more}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which chord is this?', 'Que acorde é este?', '¿Qué acorde es este?')}
            copy={w(
              'The note above the wide gap names it.',
              'A nota acima do espaço maior dá-lhe o nome.',
              'La nota sobre el hueco más ancho le da nombre.',
            )}
            cards={deal(GAPS, runs, ({ root, position }) => ({
              notes: [pile(turned(root, position))],
              options: ROOTS.map((n) => ({ label: note(n) })),
              right: ROOTS.indexOf(mod(root)),
              yes: say.yes + note(root),
              no: say.no + note(root),
              span: GAPS_SPAN,
            }))}
            hear={hear}
            more={more}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which note is lowest?', 'Que nota está em baixo?', '¿Qué nota está abajo?')}
            first={w('Listen to a chord', 'Ouve um acorde', 'Escucha un acorde')}
            copy={w(
              'The first note is the lowest.',
              'A primeira nota é a de baixo.',
              'La primera nota es la de abajo.',
            )}
            cards={deal(BOTTOMS, runs, (position) => ({
              notes: [{ n: 0, hidden: true }],
              shown: [pile(turned(0, position))],
              options: ([0, 1, 2] as const).map((p) => ({
                label: (
                  <>
                    {note(turned(0, p)[0])}
                    <small>{letters(p)}</small>
                  </>
                ),
                said: letters(p),
              })),
              right: position,
              yes: say.yes + letters(position),
              no: w('No, ', 'Não, ', 'No, ') + letters(position),
              span: { under: 0, over: 19 },
            }))}
            hear={opened}
            byEar
            more={w('Another one', 'Outra vez', 'Otra vez')}
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={w('Broken chords', 'Acordes arpejados', 'Acordes arpegiados')}
            ask={w('Play them note by note', 'Toca-os nota a nota', 'Tócalos nota a nota')}
            {...BROKEN}
            won={w('Your hand hardly moved', 'A mão quase não saiu do sítio', 'La mano casi no se ha movido')}
            wonCopy={[0, 5, 7].map(note).join(' · ')}
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.four}
            tunes={[BROKEN]}
            wonCopy={w(
              'Many songs are accompanied like this.',
              'Muitas canções acompanham-se assim.',
              'Muchas canciones se acompañan así.',
            )}
            meter
            end
          />
        ),
      }}
    />
  );
}
