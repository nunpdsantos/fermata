import { useWords } from '../words';
import { Hunt } from './Hunt';
import { ALL, BIRTHDAY } from './intervals';
import { LessonFrame, type StepProps } from './parts';
import { FLATS } from './scales';
import { usePlayer } from './usePlayer';

/** A line of the tune: what is found is written down as it is found. */
function Line({ i, ...props }: StepProps & { i: number }) {
  const { w } = useWords();
  return (
    <Hunt
      {...props}
      staff={{ flats: FLATS, signature: -1 }}
      label={w('Line ', 'Linha ', 'Línea ') + (i + 1)}
      {...BIRTHDAY[i]}
      won={w('That’s it', 'É isso', 'Eso es')}
      after={
        [
          w('The jump is a fourth.', 'O salto é uma quarta.', 'El salto es una cuarta.'),
          w('This time it is a fifth.', 'Desta vez é uma quinta.', 'Esta vez es una quinta.'),
          w(
            'An octave up, thirds down.',
            'Sobe uma oitava, desce por terceiras.',
            'Sube una octava, baja por terceras.',
          ),
          w('And home, to the key note.', 'E volta a casa.', 'Y vuelve a casa.'),
        ][i]
      }
    />
  );
}
/** "Work out a tune": one that everybody knows, line by line, with what the level taught as the help. */
export default function WorkLesson() {
  const player = usePlayer();
  const { w } = useWords();
  return (
    <LessonFrame
      id="work"
      player={player}
      screens={{
        one: (props) => <Line {...props} i={0} />,
        two: (props) => <Line {...props} i={1} />,
        three: (props) => <Line {...props} i={2} />,
        four: (props) => <Line {...props} i={3} />,
        whole: (props) => (
          <Hunt
            {...props}
            staff={{ flats: FLATS, signature: -1 }}
            label={w('All of it', 'Tudo seguido', 'Todo seguido')}
            known
            ask={w('Now play the whole tune', 'Agora toca a melodia toda', 'Ahora toca toda la melodía')}
            {...ALL}
            won={w('You worked it out', 'Descobriste-a', 'La has sacado')}
            after={w('Happy Birthday', 'Parabéns a você', 'Cumpleaños feliz')}
          />
        ),
      }}
    />
  );
}
