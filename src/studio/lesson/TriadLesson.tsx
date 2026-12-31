import { useWords } from '../words';
import { deal } from './cards';
import { BUILD, FIRST_CHANGE, HOW_MANY, pile, triad, WHICH } from './chords';
import { PadLine } from './PadLine';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Quiz } from './reading';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Three at once": three notes make a chord; it is seen, heard, and played with one press. */
export default function TriadLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('triad');
  const { note, hear } = useChords(player);
  const [c, e, g] = triad(0).map(note);
  const skip = w('Take one, skip one.', 'Uma sim, outra não.', 'Una sí, otra no.');
  const rule = w(
    'Stacked like this, the lowest note names it.',
    'Empilhado assim, a nota de baixo dá o nome.',
    'Apilado así, la nota de abajo le da nombre.',
  );
  const many = [
    w('one note', 'uma nota', 'una nota'),
    w('two notes', 'duas notas', 'dos notas'),
    w('three notes', 'três notas', 'tres notas'),
  ];
  return (
    <LessonFrame
      id="triad"
      player={player}
      screens={{
        stack: (props) => (
          <Stack
            {...props}
            label={w('Build it', 'Constrói', 'Constrúyelo')}
            rounds={BUILD.map((root, i) => ({
              ask: i
                ? w('Now a chord from ', 'Agora um acorde de ', 'Ahora un acorde de ') + note(root)
                : w(`Play ${c}, ${e} and ${g}`, `Toca ${c}, ${e} e ${g}`, `Toca ${c}, ${e} y ${g}`),
              copy: skip,
              want: triad(root),
              chord: triad(root),
              won: w('The ', 'O acorde de ', 'El acorde de ') + note(root) + w(' chord', '', ''),
              wonCopy: triad(root).map(note).join(' · '),
            }))}
            more={w('Another chord', 'Outro acorde', 'Otro acorde')}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which chord is this?', 'Que acorde é este?', '¿Qué acorde es este?')}
            copy={rule}
            cards={deal(WHICH, runs, (root) => ({
              notes: [pile(triad(root))],
              options: BUILD.map((n) => ({ label: note(n) })),
              right: BUILD.indexOf(root),
              yes: say.yes + note(root),
              no: say.no + note(root),
            }))}
            hear={hear}
            more={w('Another chord', 'Outro acorde', 'Otro acorde')}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('How many notes?', 'Quantas notas?', '¿Cuántas notas?')}
            cards={deal(HOW_MANY, runs, (notes) => ({
              notes: [{ n: 0, hidden: true }],
              shown: [pile(notes)],
              options: many.map((said, i) => ({ label: i + 1, said: `${i + 1}: ${said}` })),
              right: notes.length - 1,
              yes: say.yes + many[notes.length - 1],
              no: w('No, ', 'Não, ', 'No, ') + many[notes.length - 1],
            }))}
            hear={hear}
            byEar
            more={w('Another one', 'Outra vez', 'Otra vez')}
          />
        ),
        press: (props) => (
          <PadLine
            {...props}
            label={w('One press each', 'Um toque cada', 'Un toque cada uno')}
            line={{ chords: FIRST_CHANGE, beats: FIRST_CHANGE.map(() => 4), row: FIRST_CHANGE.length }}
            pads={[1, 4]}
            copy={
              player.piano
                ? undefined
                : w(
                    'Six strings, but only three note names.',
                    'Seis cordas, mas só três nomes de notas.',
                    'Seis cuerdas, pero solo tres nombres de notas.',
                  )
            }
            won={w('You changed chords', 'Mudaste de acorde', 'Has cambiado de acorde')}
          />
        ),
      }}
    />
  );
}
