import { useWords } from '../words';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz } from './reading';
import { CELLS, EASY, HARD, MISSING, MIXED_UP } from './keeping';
import { turn } from './staff';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';
import { useRhythms } from './useRhythms';

/** "Copy the rhythm": heard, played back, and recognised on paper. */
export default function CopyLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('copy');
  const say = usePhrases();
  const { which, hear, missing } = useRhythms(player);
  const more = w('Another one', 'Outro', 'Otro');
  const echo = {
    label: w('Echo', 'Eco', 'Eco'),
    ask: w('Listen, then tap it back', 'Ouve e repete no tambor', 'Escucha y repítelo'),
    won: w('Just like it', 'Igualzinho', '¡Idéntico!'),
    more,
    drum: true,
    echo: true,
  };
  /** The same rhythms, beginning with another each time. */
  const around = <T,>(list: readonly T[]) => list.map((_, i) => turn(list, runs * 2, i + runs));
  const cells = [
    w('One note', 'Uma nota', 'Una nota'),
    w('Two notes', 'Duas notas', 'Dos notas'),
    w('A rest', 'Uma pausa', 'Un silencio'),
  ];
  return (
    <LessonFrame
      id="copy"
      player={player}
      screens={{
        one: (props) => (
          <InTime
            {...props}
            {...echo}
            copy={w(
              'Hear one bar, then tap it back.',
              'Ouve um compasso e depois repete-o.',
              'Escucha un compás y después repítelo.',
            )}
            tunes={around(EASY)}
          />
        ),
        pick: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={say.which}
            cards={which(MIXED_UP, runs)}
            hear={hear}
            byEar
            rows
            more={more}
          />
        ),
        two: (props) => <InTime {...props} {...echo} tunes={around(HARD)} />,
        gap: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('What is hidden?', 'O que está escondido?', '¿Qué está oculto?')}
            cards={missing(
              MISSING.map(({ beats, gap }) => ({ beats: beats.map((i) => CELLS[i]), gap })),
              CELLS,
              cells,
              runs,
            )}
            hear={hear}
            byEar
            more={more}
          />
        ),
      }}
    />
  );
}
