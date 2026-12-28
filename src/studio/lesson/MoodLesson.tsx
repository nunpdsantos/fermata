import { useWords } from '../words';
import { deal } from './cards';
import { minorOnWhite, MOODS, ONE_DARK, pile, triad, TURN, WHITE } from './chords';
import { PadLine } from './PadLine';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Quiz } from './reading';
import { Stack } from './Stack';
import { useChords } from './useChords';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Bright or dark": the middle note makes a chord major or minor. */
export default function MoodLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('mood');
  const { note, name, mood, major, minor, hear } = useChords(player);
  const capital = (x: string) => x[0].toUpperCase() + x.slice(1);
  const options = [major, minor].map((x) => ({ label: capital(x) }));
  const answer = (dark: boolean) => ({
    options,
    right: dark ? 1 : 0,
    yes: say.yes + mood(dark),
    no: w('No, ', 'Não, ', 'No, ') + mood(dark),
  });
  const ask = w('Major or minor?', 'Maior ou menor?', '¿Mayor o menor?');
  const more = w('Another chord', 'Outro acorde', 'Otro acorde');
  /** On the white keys: a small third holds one of these. */
  const inside = `${note(4)}–${note(5)}${w(' or ', ' ou ', ' o ')}${note(11)}–${note(12)}`;
  return (
    <LessonFrame
      id="mood"
      player={player}
      screens={{
        turn: (props) => (
          <Stack
            {...props}
            label={w('One note', 'Uma nota', 'Una nota')}
            rounds={TURN.map(({ root, minor: dark }) => {
              const moved = triad(root, !dark)[1];
              return {
                ask: dark
                  ? w(
                      'Raise the middle note a half step',
                      'Sobe a do meio um meio-tom',
                      'Sube la nota del medio un semitono',
                    )
                  : w(
                      'Lower the middle note a half step',
                      'Desce a do meio um meio-tom',
                      'Baja la nota del medio un semitono',
                    ),

                given: triad(root, dark),
                want: [moved],
                chord: triad(root, !dark),
                won: `${note(root)} ${mood(!dark)}`,
                wonCopy: dark
                  ? w('Raised, it is major.', 'Se sobe, é maior.', 'Si sube, es mayor.')
                  : w('Lowered, it is minor.', 'Se desce, é menor.', 'Si baja, es menor.'),
              };
            })}
            more={more}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={ask}
            copy={w('Major is brighter.', 'O maior é mais claro.', 'El mayor es más claro.')}
            cards={deal(MOODS, runs, ({ root, minor: dark }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: [pile(triad(root, dark))],
              ...answer(dark),
            }))}
            hear={hear}
            byEar
            more={more}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={ask}
            copy={
              // No sign on any of these cards: it holds for the plain notes only.
              w('No ♯ or ♭, lower two hold ', 'Sem ♯ nem ♭, ', 'Sin ♯ ni ♭, ') +
              inside +
              w(': minor.', ' nas de baixo: menor.', ' en las de abajo: menor.')
            }
            cards={deal(WHITE, runs, (root) => ({
              notes: [pile(triad(root, minorOnWhite(root)))],
              ...answer(minorOnWhite(root)),
            }))}
            hear={hear}
            more={more}
          />
        ),
        press: (props) => (
          <PadLine
            {...props}
            label={w('Read and play', 'Lê e toca', 'Lee y toca')}
            copy={`${name(6)}: ${minor}.`}
            line={{ chords: ONE_DARK, beats: ONE_DARK.map(() => 4) }}
            pads={[1, 4, 6]}
            won={w('One dark, two bright', 'Um escuro, dois claros', 'Uno oscuro, dos claros')}
            wonCopy={w(
              'A small m means minor.',
              'Um m pequeno quer dizer menor.',
              'Una m pequeña quiere decir menor.',
            )}
          />
        ),
      }}
    />
  );
}
