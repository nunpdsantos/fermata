import { useWords } from '../words';
import { LessonFrame } from './parts';
import { InTime, ReadLine } from './reading';
import { HANS, WHOLE } from './staff';
import { usePlayer } from './usePlayer';

/** "A whole page": a tune read line by line, then with the beat, then from the first note to the last. */
export default function PageLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const ask = w('Read and play', 'Lê e toca', 'Lee y toca');
  const name = <cite>Hänschen klein</cite>;
  const line = w('Line ', 'Linha ', 'Línea ');
  return (
    <LessonFrame
      id="page"
      player={player}
      screens={{
        one: (props) => (
          <ReadLine
            {...props}
            label={line + 1}
            ask={ask}
            {...HANS[0]}
            won={w('One line read', 'Uma linha lida', 'Una línea leída')}
            wonCopy={w('Do you know the tune?', 'Conheces a melodia?', '¿Conoces la melodía?')}
          />
        ),
        two: (props) => (
          <ReadLine
            {...props}
            label={line + 2}
            ask={ask}
            copy={w('It begins like the first.', 'Começa como a primeira.', 'Empieza como la primera.')}
            {...HANS[1]}
            won={w('And another', 'E outra', 'Y otra')}
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            label={w('With the beat', 'Com a pulsação', 'Con el pulso')}
            ask={w('Play it in time', 'Toca a tempo', 'Tócala a tiempo')}
            copy={w('Four beats, then you.', 'Quatro tempos, depois tu.', 'Cuatro tiempos, luego tú.')}
            tunes={[HANS[0]]}
            won={w('You read it in time', 'Leste a tempo', 'La has leído a tiempo')}
          />
        ),
        whole: (props) => (
          <ReadLine
            {...props}
            label={w('The whole page', 'A página inteira', 'La página entera')}
            ask={w('Now all of it', 'Agora tudo', 'Ahora todo')}
            copy={w(
              'Four lines, one after another.',
              'Quatro linhas, uma a seguir à outra.',
              'Cuatro líneas, una tras otra.',
            )}
            {...WHOLE}
            lines={HANS.map((l) => l.notes.length)}
            won={w('You read a whole tune', 'Leste uma melodia inteira', 'Has leído una melodía entera')}
            wonCopy={name}
            end
          />
        ),
      }}
    />
  );
}
