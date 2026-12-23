import { useWords } from '../words';
import { deal } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz } from './reading';
import { CELLS, EASY, HARD, MISSING, MIXED_UP } from './keeping';
import { Rhythm } from './Rhythm';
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
  const { which, hear } = useRhythms(player);
  const more = w('Another one', 'Outro', 'Otro');
  const echo = {
    label: w('Echo', 'Eco', 'Eco'),
    ask: w('Listen, then tap it back', 'Ouve e repete no tambor', 'Escucha y repítelo'),
    won: w('Just like it', 'Igualzinho', 'Igual de bien'),
    more,
    drum: true,
    echo: true,
  };
  /** The same rhythms, beginning with another each time. */
  const around = <T,>(list: readonly T[]) => list.map((_, i) => turn(list, runs * 2, i + runs));
  const cell = (i: number) => ({
    notes: CELLS[i].map((b) => (b < 0 ? null : 4)),
    beats: CELLS[i].map(Math.abs),
  });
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
              'One bar for it, one bar for you.',
              'Um compasso dele, um teu.',
              'Un compás suyo, otro tuyo.',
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
        two: (props) => (
          <InTime
            {...props}
            {...echo}
            copy={w(
              'Now with rests and dots.',
              'Agora com pausas e pontos.',
              'Ahora con silencios y puntillos.',
            )}
            tunes={around(HARD)}
          />
        ),
        gap: (props) => (
          <Quiz
            {...props}
            label={say.fill}
            ask={w('What was hidden?', 'O que estava escondido?', '¿Qué estaba oculto?')}
            cards={deal(MISSING, runs, ({ beats, gap }) => {
              const all = beats.map(cell);
              const notes = (c: { notes: (number | null)[]; beats: number[] }) =>
                c.notes.map((n, i) => ({ n, beats: c.beats[i] }));
              return {
                notes: all.flatMap((c, i) => (i === gap ? [{ n: 4, beats: 1, hidden: true }] : notes(c))),
                shown: all.flatMap(notes),
                options: CELLS.map((_, i) => ({ label: <Rhythm tune={cell(i)} />, said: cells[i] })),
                right: beats[gap],
                yes: w('Yes, that was it', 'Sim, era isso', 'Sí, era eso'),
                no: w('No, listen again', 'Não, ouve outra vez', 'No, escucha otra vez'),
              };
            })}
            hear={hear}
            byEar
            more={more}
          />
        ),
      }}
    />
  );
}
