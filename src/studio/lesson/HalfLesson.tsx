import { useWords } from '../words';
import { deal, type Card } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz } from './reading';
import { LOOKS, NEXT, OVER, STEPS } from './scales';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Half and whole steps": the next key or fret, or over one; heard, then seen where the staff hides it. */
export default function HalfLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('half');
  const say = usePhrases();
  const octave = useOctave(player);
  const name = useNames();
  const { piano } = player;
  const half = w('Half step', 'Meio-tom', 'Semitono');
  const whole = w('Whole step', 'Tom', 'Tono');
  const ask = w('Half or whole step?', 'Meio-tom ou tom?', '¿Semitono o tono?');
  const card = ([a, b]: readonly [number, number]): Card => {
    const isHalf = b - a === 1;
    const it = isHalf ? w('a half step', 'meio-tom', 'un semitono') : w('a whole step', 'um tom', 'un tono');
    return {
      notes: [a, b].map((n) => ({ n, name: name(n) })),
      options: [{ label: w('Half', half, half) }, { label: w('Whole', whole, whole) }],
      right: isHalf ? 0 : 1,
      yes: say.yes + it,
      no: w('No, ', 'Não, ', 'No, ') + it,
    };
  };
  const hear = (pair: Card, finished?: () => void) =>
    player.line(
      'card',
      (pair.shown ?? pair.notes).map(({ n }) => octave.tone(n)),
      { gap: 0.7, ring: 0.8 },
      finished,
    );
  const gaps = [
    [4, 5],
    [11, 12],
  ].map((pair) => pair.map(name).join('–'));
  return (
    <LessonFrame
      id="half"
      player={player}
      screens={{
        next: (props) => (
          <Reach
            {...props}
            label={half}
            copy={
              piano
                ? w(
                    'Black keys count too.',
                    'As teclas pretas também contam.',
                    'Las teclas negras también cuentan.',
                  )
                : w('On the same string.', 'Na mesma corda.', 'En la misma cuerda.')
            }
            asks={NEXT.map((n) => ({
              from: n,
              to: n + 1,
              ask:
                (piano
                  ? w('Go up 1 key from ', 'Sobe 1 tecla desde o ', 'Sube 1 tecla desde ')
                  : w('Go up 1 fret from ', 'Sobe 1 traste desde o ', 'Sube 1 traste desde ')) + name(n),
            }))}
            won={w('That is a half step', 'Isso é meio-tom', 'Eso es un semitono')}
            wonCopy={
              piano
                ? w('No key in between.', 'Sem teclas pelo meio.', 'Sin teclas en medio.')
                : w('No fret in between.', 'Sem trastes pelo meio.', 'Sin trastes en medio.')
            }
            hear={say.hear}
            counted
          />
        ),
        over: (props) => (
          <Reach
            {...props}
            label={whole}
            copy={
              piano
                ? w('Jump over one key.', 'Salta uma tecla.', 'Salta una tecla.')
                : w('Jump over one fret.', 'Salta um traste.', 'Salta un traste.')
            }
            asks={OVER.map((n) => ({
              from: n,
              to: n + 2,
              ask:
                (piano
                  ? w('Go up 2 keys from ', 'Sobe 2 teclas desde o ', 'Sube 2 teclas desde ')
                  : w('Go up 2 frets from ', 'Sobe 2 trastes desde o ', 'Sube 2 trastes desde ')) + name(n),
            }))}
            won={w('That is a whole step', 'Isso é um tom', 'Eso es un tono')}
            wonCopy={w('Two half steps.', 'Dois meios-tons.', 'Dos semitonos.')}
            hear={say.hear}
            counted
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={ask}
            copy={w(
              'The half step is narrower.',
              'O meio-tom é mais estreito.',
              'El semitono es más estrecho.',
            )}
            cards={deal(STEPS, runs, (pair) => {
              const { notes, ...rest } = card(pair);
              return { ...rest, notes: [notes[0], { ...notes[1], hidden: true }], shown: notes };
            })}
            hear={hear}
            byEar
            more={say.two}
            named
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={ask}
            copy={
              piano
                ? w('Only ', 'Só ', 'Solo ') +
                  gaps.join(w(' and ', ' e ', ' y ')) +
                  w(
                    ' have no black key between.',
                    ' não têm tecla preta pelo meio.',
                    ' no tienen tecla negra en medio.',
                  )
                : gaps.join(w(' and ', ' e ', ' y ')) +
                  w(': neighbouring frets.', ': trastes vizinhos.', ': trastes vecinos.')
            }
            cards={deal(LOOKS, runs, card)}
            hear={hear}
            more={say.two}
            named
            help
          />
        ),
      }}
    />
  );
}
