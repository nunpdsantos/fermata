import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { AULD, FOURTH_FIFTH, LEAPS, STARLIGHT, type Pair } from './intervals';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz } from './reading';
import { useIntervals } from './useIntervals';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Fourths and fifths": two tunes to know them by, then on the instrument, by ear and on the staff. */
export default function FifthLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('fifth');
  const say = usePhrases();
  const { card, quiz, short, from, name, white } = useIntervals(player);
  const ask = w('4th or 5th?', '4.ª ou 5.ª?', '¿4.ª o 5.ª?');
  const begins = (tune: string, [a, b]: Pair) => `${tune}: ${name(a)}–${name(b)}.`;
  return (
    <LessonFrame
      id="fifth"
      player={player}
      screens={{
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            ask={w('Hear how they begin', 'Ouve como começam', 'Escucha cómo empiezan')}
            copy={w('Two tunes, two jumps.', 'Duas melodias, dois saltos.', 'Dos melodías, dos saltos.')}
            two={[
              { name: short(4), tune: AULD, copy: begins('Auld Lang Syne', [0, 5]), spot: [0, 5] },
              {
                name: short(5),
                tune: STARLIGHT,
                copy: begins(w('Twinkle, Twinkle', 'Brilha, brilha, estrelinha', 'Estrellita'), [0, 7]),
                spot: [0, 7],
              },
            ]}
            won={w('That is how to tell them', 'É assim que se distinguem', 'Así las reconoces')}
            wonCopy={[4, 5].map((size, i) => `${short(size)}: ${name(0)}–${name([5, 7][i])}`).join(' · ')}
          />
        ),
        play: (props) => (
          <Reach
            {...props}
            label={w('Jump', 'Salta', 'Salta')}
            copy={white}
            asks={LEAPS.map((pair) => ({ from: pair[0], to: pair[1], ask: from(pair) }))}
            won={w('Fourths and fifths', 'Quartas e quintas', 'Cuartas y quintas')}
            wonCopy={w('5 and 7 half steps.', '5 e 7 meios-tons.', '5 y 7 semitonos.')}
            hear={say.hear}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            ask={ask}
            copy={w('The 5th is Twinkle’s.', 'A 5.ª é a da estrelinha.', 'La 5.ª es la de Estrellita.')}
            cards={deal(FOURTH_FIFTH, runs, (pair) => card(pair, [4, 5], true))}
            byEar
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={ask}
            copy={w(
              '5th: line to line, or space to space.',
              '5.ª: linha a linha, espaço a espaço.',
              '5.ª: línea a línea, espacio a espacio.',
            )}
            cards={deal(FOURTH_FIFTH, runs, (pair) => card(pair, [4, 5]))}
          />
        ),
      }}
    />
  );
}
