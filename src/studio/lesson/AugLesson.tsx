import { useWords } from '../words';
import { deal } from './cards';
import { pile } from './chords';
import { kindOptions } from './kindOptions';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Quiz } from './reading';
import { chordOf, EARS, KIND, KINDS, LEADS, LOOKS, RAISING, type Kind } from './sounds';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { useNames } from './useNames';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const AROUND = { under: 0, over: 16 };
/** An augmented chord has its top note raised: a sharp. */
const spelt = (kind: Kind) => (kind === 'aug' ? [] : undefined);
/** "Four kinds of chord": major, minor, diminished and augmented, and where an augmented one leads. */
export default function AugLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('aug');
  const { major, minor, dim, hear } = useChords(player);
  const note = useNames();
  const aug = w('augmented', 'aumentado', 'aumentado');
  const word: Record<Kind, string> = { major, minor, dim, aug };
  const answer = (kind: Kind, look?: boolean) => ({
    options: kindOptions(KIND, word, look),
    right: KINDS.indexOf(kind),
    yes: say.yes + word[kind],
    no: w('No, ', 'Não, ', 'No, ') + word[kind],
    span: AROUND,
  });
  const ask = w('Which kind is it?', 'De que tipo é?', '¿De qué tipo es?');
  const more = w('Another chord', 'Outro acorde', 'Otro acorde');
  const and = w(' and ', ' e ', ' y ');
  return (
    <LessonFrame
      id="aug"
      player={player}
      screens={{
        raise: (props) => (
          <Stack
            {...props}
            label={w('One note', 'Uma nota', 'Una nota')}
            rounds={RAISING.map((root) => {
              const [given, chord] = [chordOf(root, 'major'), chordOf(root, 'aug')];
              return {
                ask: w(
                  'Raise the top note a half step',
                  'Sobe a nota de cima meio-tom',
                  'Sube la nota de arriba un semitono',
                ),
                given,
                want: [chord[2]],
                chord,
                flats: [],
                won: note(root) + ' ' + aug,
                wonCopy: w(
                  'Major, with its top note raised.',
                  'Maior, com a nota de cima mais alta.',
                  'Mayor, con la nota de arriba más alta.',
                ),
              };
            })}
            span={AROUND}
            more={more}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={ask}
            copy={w('Count the half steps.', 'Conta os meios-tons.', 'Cuenta los semitonos.')}
            cards={deal(LOOKS, runs, ({ root, kind }) => ({
              notes: [pile(chordOf(root, kind), spelt(kind))],
              ...answer(kind, true),
            }))}
            hear={hear}
            more={more}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={ask}
            copy={w(
              'Augmented floats, like a question.',
              'O aumentado flutua, como uma pergunta.',
              'El aumentado flota, como una pregunta.',
            )}
            cards={deal(EARS, runs, ({ root, kind }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: [pile(chordOf(root, kind), spelt(kind))],
              ...answer(kind),
            }))}
            hear={hear}
            byEar
            more={more}
          />
        ),
        home: (props) => (
          <Stack
            {...props}
            label={w('The way home', 'O caminho para casa', 'El camino a casa')}
            rounds={LEADS.map(({ from, to, home }) => ({
              ask: w('Now play ', 'Agora toca ', 'Ahora toca ') + to.map(note).join(and),
              copy:
                `${note(from[1])} → ${note(to[0])}, ${note(from[2])} → ${note(to[1])}: ` +
                w('a half step each.', 'meio-tom cada.', 'un semitono.'),
              given: from,
              want: to,
              chord: [from[0], ...to],
              flats: [],
              won: w('Home: ', 'Em casa: ', 'En casa: ') + note(home) + ' ' + major,
              wonCopy: w(
                'The lowest note stayed where it was.',
                'A nota de baixo ficou onde estava.',
                'La nota de abajo se ha quedado donde estaba.',
              ),
            }))}
            span={AROUND}
            more={more}
          />
        ),
      }}
    />
  );
}
