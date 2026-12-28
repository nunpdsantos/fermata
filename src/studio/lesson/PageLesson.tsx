import { useWords } from '../words';
import { LessonFrame } from './parts';
import { InTime, ReadLine } from './reading';
import { HANS, WHOLE } from './staff';
import { usePlayer } from './usePlayer';

/** "A whole page": a tune read line by line, then with the beat, then from the first note to the last. */
export default function PageLesson() {
  const player = usePlayer();
  const { w } = useWords();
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
            {...HANS[0]}
            won={w('One line read', 'Uma linha lida', 'Una línea leída')}
            wonCopy={w('Do you know the tune?', 'Conheces a melodia?', '¿Conoces la melodía?')}
          />
        ),
        two: (props) => (
          <ReadLine {...props} label={line + 2} {...HANS[1]} won={w('And another', 'E outra', 'Y otra')} />
        ),
        three: (props) => (
          <ReadLine
            {...props}
            label={line + 3}
            ask={w(
              'Now one with repeated notes',
              'Agora uma com notas repetidas',
              'Ahora una con notas repetidas',
            )}
            {...HANS[2]}
            won={w('You know every line', 'Já conheces as linhas todas', 'Ya conoces todas las líneas')}
            wonCopy={w(
              'The fourth is the second again.',
              'A quarta é a segunda outra vez.',
              'La cuarta es la segunda otra vez.',
            )}
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            label={w('With the beat', 'Com a pulsação', 'Con el pulso')}
            tunes={[HANS[0]]}
            won={w('You read it in time', 'Leste a tempo', 'La has leído a tiempo')}
          />
        ),
        whole: (props) => (
          <ReadLine
            {...props}
            label={w('The whole page', 'A página inteira', 'La página entera')}
            ask={w('Play all four lines', 'Toca as quatro linhas', 'Toca las cuatro líneas')}
            copy={w('Line 4 is line 2 again.', 'A linha 4 é igual à 2.', 'La línea 4 es igual a la 2.')}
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
