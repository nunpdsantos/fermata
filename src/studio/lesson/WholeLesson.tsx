import { WHOLE } from '../front/duets';
import { useWords } from '../words';
import { HandsInTime, ReadHands } from './BothHands';
import { deal, type Card } from './cards';
import { between, heardFrom, wholeOf, type Duet } from './duet';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { FEELS, GAP } from './pulse';
import { Quiz } from './reading';
import { Sheet } from './Sheet';
import { useChords } from './useChords';
import { useNames } from './useNames';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const BOTH = ['right', 'left'] as const;
const COUNTS = [2, 3, 4];
/** "A whole piece": look at it first, then read it in halves with both hands, then play it with the beat. */
export default function WholeLesson() {
  const player = usePlayer();
  const { piano } = player;
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('whole');
  const note = useNames();
  const { major } = useChords(player);
  const { piece, half, key, beats, glances, stops } = WHOLE[piano ? 'piano' : 'guitar'];
  const whole = wholeOf(piece.lines);
  const first = piece.lines.slice(0, half);
  const second = piece.lines.slice(half);
  const low = piano ? 60 : 48;
  const gap = GAP * 0.8 * FEELS[whole.unit ?? 1].pace;
  const no = w('No, ', 'Não, ', 'No, ');
  const count = beats === 2 ? w('two', 'dois', 'dos') : w('three', 'três', 'tres');
  const home = {
    ask: w('Is it home yet?', 'Já chegou a casa?', '¿Ya ha llegado a casa?'),
    options: [{ label: w('Yes', 'Sim', 'Sí') }, { label: w('Not yet', 'Ainda não', 'Todavía no') }],
  };
  /** What to look for before a note is played. */
  const looks: { at: keyof typeof glances; card: Omit<Card, 'notes'> }[] = [
    {
      at: 'opening',
      card: {
        ask: w('Which key is it in?', 'Em que tonalidade está?', '¿En qué tonalidad está?'),
        options: key.from.map((k) => ({ label: `${note(k)} ${major}` })),
        right: 1,
        yes: say.yes + `${note(key.home)} ${major}`,
        no: no + `${note(key.home)} ${major}`,
      },
    },
    {
      at: 'next',
      card: {
        ask: w('How many beats to a bar?', 'De quantos tempos é?', '¿De cuántos tiempos es?'),
        options: COUNTS.map((n) => ({ label: String(n) })),
        right: COUNTS.indexOf(beats),
        yes: w('Yes, ', 'Sim, ', 'Sí, ') + count,
        no: no + count,
      },
    },
    {
      at: 'pause',
      card: {
        ...home,
        right: 1,
        yes: w('Right, it stops on ', 'Certo, para no ', 'Bien, se para en ') + note(stops),
        no: w('No, it stops on ', 'Não, para no ', 'No, se para en ') + note(stops),
      },
    },
    {
      at: 'end',
      card: {
        ...home,
        right: 0,
        yes: w('Yes, home is ', 'Sim, a casa é ', 'Sí, la casa es ') + note(key.home),
        no: w('It is: home is ', 'Já: a casa é ', 'Sí: la casa es ') + note(key.home),
      },
    },
  ];
  const seen = new Map<Card, Duet>();
  const cards = deal(looks, runs, ({ at, card }) => {
    const [from, to] = glances[at];
    const { bar = 4 } = whole;
    const glance = between(whole, from * bar, to * bar);
    const it: Card = {
      ...card,
      notes: [],
      sheet: <Sheet duet={glance} look={() => undefined} eight={!piano} meter end={at === 'end'} />,
    };
    seen.set(it, glance);
    return it;
  });
  const { name } = piece;
  const title = <cite>{typeof name === 'string' ? name : w(...name)}</cite>;
  const sharps = key.sharp.map((n) => note(n));
  const together = { hands: BOTH, slow: piece.slow };
  return (
    <LessonFrame
      id="whole"
      player={player}
      screens={{
        look: (props) => (
          <Quiz
            {...props}
            label={w('First, look', 'Primeiro, olha', 'Primero, mira')}
            cards={cards}
            hear={(card, finished) =>
              player.phrase('card', heardFrom(seen.get(card)!, low, gap, { right: 0.7, left: 0.5 }), finished)
            }
            more={w('What else?', 'E que mais?', '¿Y qué más?')}
          />
        ),
        one: (props) => (
          <ReadHands
            {...props}
            {...together}
            lines={first}
            whole={wholeOf(first)}
            label={w('First half', 'Primeira metade', 'Primera mitad')}
            copy={
              sharps.length > 1
                ? w('Sharps: ', 'Sustenidos: ', 'Sostenidos: ') + sharps.join(', ')
                : w('Every ', 'Todos os ', 'Todos los ') +
                  sharps[0] +
                  w(' is sharp.', ' são sustenidos.', ' son sostenidos.')
            }
            won={w('Half way there', 'Já vai a meio', 'Ya vas por la mitad')}
            wonCopy={
              piano
                ? w('It came home at the end.', 'No fim chegou a casa.', 'Al final ha llegado a casa.')
                : w('It stops, but it is not home.', 'Para, mas não em casa.', 'Se para, pero no en casa.')
            }
          />
        ),
        two: (props) => (
          <ReadHands
            {...props}
            {...together}
            lines={second}
            whole={wholeOf(second)}
            label={w('Second half', 'Segunda metade', 'Segunda mitad')}
            copy={title}
            won={w('And now it is home', 'E agora chegou a casa', 'Y ahora sí llega a casa')}
            wonCopy={title}
          />
        ),
        time: (props) => (
          <HandsInTime
            {...props}
            {...say.time}
            whole={wholeOf(first)}
            slow={piece.slow}
            wonCopy={w('Now all of it.', 'Agora tudo seguido.', 'Ahora todo seguido.')}
          />
        ),
        whole: (props) => (
          <HandsInTime
            {...props}
            label={w('All of it', 'Tudo seguido', 'Todo seguido')}
            whole={whole}
            slow={piece.slow}
            won={
              piano
                ? w('You played a whole theme!', 'Tocaste um tema inteiro!', '¡Has tocado un tema entero!')
                : w('You played sixteen bars!', 'Dezasseis compassos!', '¡Dieciséis compases!')
            }
            wonCopy={
              piano ? (
                title
              ) : (
                <>
                  {title}
                  {w(': its first part.', ': a primeira parte.', ': la primera parte.')}
                </>
              )
            }
          />
        ),
      }}
    />
  );
}
