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
/** "Three kinds of chord": major, minor and diminished, and where a diminished one leads. */
export default function DimLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('dim');
  const { note, major, minor, dim, hear } = useChords(player);
  const word: Record<Kind, string> = { major, minor, dim };
  const answer = (kind: Kind) => ({
    options: KINDS.map((k) => ({ label: word[k][0].toUpperCase() + word[k].slice(1) })),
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
                ask: w('Lower the top note', 'Desce a nota de cima', 'Baja la nota de arriba'),
                copy:
                  w('From ', 'A partir do ', 'Desde ') +
                  note(given[2]) +
                  w(', a half step down.', ', meio-tom abaixo.', ', un semitono abajo.'),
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
            copy={`${major}: 4+3 · ${minor}: 3+4 · ${dim}: 3+3 ${w('half steps', 'meios-tons', 'semitonos')}`}
            cards={deal(LOOKS, runs, ({ root, kind }) => ({
              notes: [pile(chordOf(root, kind))],
              ...answer(kind),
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
                w('a half step each.', 'meio-tom cada.', 'un semitono cada una.'),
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
