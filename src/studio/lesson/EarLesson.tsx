import { useWords } from '../words';
import { ECHOES, ONCE, OVER, PHRASES, SUNG, UNDER } from './earTune';
import { Echoes, Hunt } from './Hunt';
import { LessonFrame, type StepProps } from './parts';
import { usePlayer } from './usePlayer';

/** What of the instrument the tune needs, from its C. */
const SPAN = { under: UNDER, over: OVER };

function Echo(props: StepProps) {
  const { w } = useWords();
  return (
    <Echoes
      {...props}
      label={w('Echo', 'Eco', 'Eco')}
      rounds={ECHOES}
      won={w('Four notes, by ear', 'Quatro notas, de ouvido', 'Cuatro notas, de oído')}
      span={SPAN}
    />
  );
}
function Part({ i, ...props }: StepProps & { i: number }) {
  const { w } = useWords();
  const parts = [
    w('First part', 'Primeira parte', 'Primera parte'),
    w('Second part', 'Segunda parte', 'Segunda parte'),
    w('Third part', 'Terceira parte', 'Tercera parte'),
    w('Last part', 'Última parte', 'Última parte'),
  ];
  return (
    <Hunt
      {...props}
      span={SPAN}
      label={parts[i]}
      {...PHRASES[i]}
      won={w('That’s it', 'É isso', 'Eso es')}
      after={
        [
          w('Do you know the tune?', 'Conheces a melodia?', '¿Conoces la melodía?'),
          w('Up it goes.', 'Vai a subir.', 'Va subiendo.'),
          w('The quick part.', 'A parte rápida.', 'La parte rápida.'),
          w('The bells: down and back.', 'Os sinos: desce e volta.', 'Las campanas: baja y vuelve.'),
        ][i]
      }
    />
  );
}
function Whole(props: StepProps) {
  const { w } = useWords();
  return (
    <Hunt
      {...props}
      span={SPAN}
      label={w('All of it', 'Tudo seguido', 'Todo seguido')}
      known
      ask={w('Now play the whole tune', 'Agora toca a melodia toda', 'Ahora toca toda la melodía')}
      notes={ONCE}
      beats={PHRASES.flatMap((p) => p.beats)}
      won={w('A whole tune, by ear', 'Uma melodia inteira, de ouvido', 'Una melodía entera, de oído')}
      after={w(
        'Frère Jacques. Each part is sung twice.',
        'Frei João. Cada parte canta-se duas vezes.',
        'Martinillo. Cada parte se canta dos veces.',
      )}
      whole={SUNG}
    />
  );
}

/** "A tune by ear": echoes, then a tune in four parts, then all of it. */
export default function EarLesson() {
  const player = usePlayer();
  return (
    <LessonFrame
      id="ear"
      player={player}
      screens={{
        echo: (props) => <Echo {...props} />,
        one: (props) => <Part {...props} i={0} />,
        two: (props) => <Part {...props} i={1} />,
        three: (props) => <Part {...props} i={2} />,
        four: (props) => <Part {...props} i={3} />,
        whole: (props) => <Whole {...props} />,
      }}
    />
  );
}
