import { useWords } from '../words';
import { deal } from './cards';
import { FLATTED, pile } from './chords';
import { chordOf, EARS, KINDS, LEADS, LOOKS, LOWERED, type Kind } from './minors';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Quiz } from './reading';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const AROUND = { under: 1, over: 14 };
const STEPS: Record<Kind, string> = { major: '4 + 3', minor: '3 + 4', dim: '3 + 3' };
/** "Three kinds of chord": major, minor and diminished, and where a diminished one leads. */
export default function DimLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('dim');
  const { note, major, minor, dim, hear } = useChords(player);
  const word: Record<Kind, string> = { major, minor, dim };
  /** By eye, each kind says of how many half steps it is made. */
  const answer = (kind: Kind, look?: boolean) => ({
    options: KINDS.map((k) => {
      const said = word[k][0].toUpperCase() + word[k].slice(1);
      if (!look) return { label: said };
      return {
        label: (
          <>
            {said}
            <small>{STEPS[k]}</small>
          </>
        ),
        said: `${said}: ${STEPS[k]}`,
      };
    }),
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
      id="dim"
      player={player}
      screens={{
        lower: (props) => (
          <Stack
            {...props}
            label={w('One note', 'Uma nota', 'Una nota')}
            rounds={LOWERED.map((root) => {
              const [given, chord] = [chordOf(root, 'minor'), chordOf(root, 'dim')];
              return {
                ask: w(
                  'Lower the top note a half step',
                  'Desce a nota de cima meio-tom',
                  'Baja la nota de arriba un semitono',
                ),

                given,
                want: [chord[2]],
                chord,
                flats: FLATTED,
                won: note(root) + ' ' + dim,
                wonCopy: w(
                  'Minor, with its top note lowered.',
                  'Menor, com a nota de cima mais baixa.',
                  'Menor, con la nota de arriba más baja.',
                ),
              };
            })}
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
              notes: [pile(chordOf(root, kind))],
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
            copy={w('Diminished sounds tense.', 'O diminuto soa tenso.', 'El disminuido suena tenso.')}
            cards={deal(EARS, runs, ({ root, kind }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: [pile(chordOf(root, kind))],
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
                `${note(from[0])} → ${note(to[0])}, ${note(from[2])} → ${note(to[1])}: ` +
                w('a half step each.', 'meio-tom cada.', 'un semitono.'),
              given: from,
              want: to,
              chord: home,
              won: w('Home: ', 'Em casa: ', 'En casa: ') + note(home[0]) + ' ' + major,
              wonCopy: w(
                'A diminished chord wants to move on.',
                'Um acorde diminuto quer seguir caminho.',
                'Un acorde disminuido quiere seguir.',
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
