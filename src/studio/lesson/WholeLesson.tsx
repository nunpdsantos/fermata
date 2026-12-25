import { useWords } from '../words';
import { deal, type Card } from './cards';
import { LessonFrame } from './parts';
import { ALL, FIRST_HALF, GLANCES, joined, MINUET, MINUET_BASS, MINUET_SPAN } from './pieces';
import { usePlace } from './place';
import { sung } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { beside } from './sounds';
import { write } from './spelling';
import { useChords } from './useChords';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const LINE = { bar: 3, signature: 1, span: MINUET_SPAN };
const KEYS = [0, 7, 5];
const COUNTS = [2, 3, 4];
/** "A whole piece": look at it first, then read it line by line, then play it with its left hand. */
export default function WholeLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('whole');
  const note = useNames();
  const { major } = useChords(player);
  const octave = useOctave(player, MINUET_SPAN);
  const no = w('No, ', 'Não, ', 'No, ');
  const home = {
    ask: w('Is it home yet?', 'Já chegou a casa?', '¿Ya ha llegado a casa?'),
    options: [{ label: w('Yes', 'Sim', 'Sí') }, { label: w('Not yet', 'Ainda não', 'Todavía no') }],
  };
  /** What to look for before a note is played. */
  const looks: Omit<Card, 'notes'>[] = [
    {
      ask: w('Which key is it in?', 'Em que tonalidade está?', '¿En qué tonalidad está?'),
      options: KEYS.map((k) => ({ label: `${note(k)} ${major}` })),
      right: 1,
      yes: say.yes + `${note(7)} ${major}`,
      no: no + `${note(7)} ${major}`,
    },
    {
      ask: w('How many beats to a bar?', 'De quantos tempos é?', '¿De cuántos tiempos es?'),
      options: COUNTS.map((n) => ({ label: String(n) })),
      right: 1,
      yes: w('Yes, three', 'Sim, três', 'Sí, tres'),
      no: w('No, three', 'Não, três', 'No, tres'),
    },
    {
      ...home,
      right: 1,
      yes: w('Right, it stops on ', 'Certo, para no ', 'Bien, se para en ') + note(9),
      no: w('No, it stops on ', 'Não, para no ', 'No, se para en ') + note(9),
    },
    {
      ...home,
      right: 0,
      yes: w('Yes, home is ', 'Sim, a casa é ', 'Sí, la casa es ') + note(7),
      no: w('It is: home is ', 'Já: a casa é ', 'Sí: la casa es ') + note(7),
    },
  ];
  const parts = [GLANCES.opening, GLANCES.next, GLANCES.pause, GLANCES.end];
  const piece = (
    <>
      <cite>{w('Minuet in G', 'Minueto em Sol', 'Minueto en sol')}</cite>, Petzold
    </>
  );
  const bass = joined(MINUET_BASS);
  return (
    <LessonFrame
      id="whole"
      player={player}
      screens={{
        look: (props) => (
          <Quiz
            {...props}
            label={w('First, look', 'Primeiro, olha', 'Primero, mira')}
            cards={deal(looks, runs, (card) => {
              const tune = parts[looks.indexOf(card)];
              return { ...card, notes: write(tune), bar: 3, signature: 1, span: MINUET_SPAN };
            })}
            hear={({ notes }, finished) =>
              player.phrase(
                'card',
                sung({ notes: notes.map((x) => x.n), beats: notes.map((x) => x.beats!) }, octave.low, 0.55),
                finished,
              )
            }
            more={w('What else?', 'E que mais?', '¿Y qué más?')}
          />
        ),
        one: (props) => (
          <ReadLine
            {...props}
            {...joined(MINUET.slice(0, 2))}
            {...LINE}
            label={w('Lines 1 and 2', 'Linhas 1 e 2', 'Líneas 1 y 2')}
            ask={w('Play the first half', 'Toca a primeira metade', 'Toca la primera mitad')}
            copy={
              w('Every ', 'Todos os ', 'Todos los ') +
              note(5) +
              w(' is sharp.', ' são sustenidos.', ' son sostenidos.')
            }
            lines={MINUET.slice(0, 2).map((l) => l.notes.length)}
            won={w('Half way there', 'Já vai a meio', 'Ya vas por la mitad')}
            wonCopy={w(
              'It stops, but it is not home.',
              'Para, mas não em casa.',
              'Se para, pero no en casa.',
            )}
            meter
          />
        ),
        two: (props) => (
          <ReadLine
            {...props}
            {...joined(MINUET.slice(2))}
            {...LINE}
            label={w('Lines 3 and 4', 'Linhas 3 e 4', 'Líneas 3 y 4')}
            ask={w('Play the second half', 'Toca a segunda metade', 'Toca la segunda mitad')}
            copy={w('Only the end is new.', 'Só o fim é novo.', 'Solo el final es nuevo.')}
            lines={MINUET.slice(2).map((l) => l.notes.length)}
            won={w('And now it is home', 'E agora chegou a casa', 'Y ahora sí llega a casa')}
            wonCopy={piece}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.three}
            tunes={[FIRST_HALF]}
            band={(gap, lead) => beside(joined(MINUET_BASS.slice(0, 2)), octave.low, gap, lead)}
            wonCopy={w(
              'The left hand played along.',
              'A mão esquerda foi contigo.',
              'La izquierda iba contigo.',
            )}
            meter
          />
        ),
        whole: (props) => (
          <InTime
            {...props}
            {...say.time}
            ask={w('Play the whole piece', 'Toca a peça inteira', 'Toca la pieza entera')}
            copy={say.three}
            tunes={[ALL]}
            band={(gap, lead) => beside(bass, octave.low, gap, lead)}
            won={w('You played a whole piece!', 'Tocaste uma peça inteira!', '¡Has tocado una pieza entera!')}
            wonCopy={piece}
            meter
            end
          />
        ),
      }}
    />
  );
}
