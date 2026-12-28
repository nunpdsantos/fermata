import { useWords } from '../words';
import { deal } from './cards';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { Quiz, ReadLine } from './reading';
import { along, HABANERA, HALVES, STRANGE, STRANGERS, WHICH_SCALE, WHOLES, type Strange } from './sounds';
import { write } from './spelling';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Two strange scales": all by half steps, and all by whole steps. */
export default function TonesLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('tones');
  const say = usePhrases();
  const octave = useOctave(player);
  const word: Record<Strange, string> = {
    chromatic: w('Chromatic', 'Cromática', 'Cromática'),
    whole: w('Whole-tone', 'Tons inteiros', 'Tonos enteros'),
    major: w('Major', 'Maior', 'Mayor'),
  };
  const hear = w('Hear the scale', 'Ouvir a escala', 'Oír la escala');
  const label = w('Climb', 'Sobe', 'Sube');
  return (
    <LessonFrame
      id="tones"
      player={player}
      screens={{
        half: (props) => (
          <Reach
            {...props}
            label={label}
            copy={
              player.piano
                ? w('Leave out no key.', 'Não saltes nenhuma tecla.', 'No te saltes ninguna tecla.')
                : w('Leave out no fret.', 'Não saltes nenhum traste.', 'No te saltes ningún traste.')
            }
            asks={along(HALVES).map((a) => ({
              ...a,
              ask: w('Go up a half step', 'Sobe meio-tom', 'Sube un semitono'),
            }))}
            won={w('The chromatic scale', 'A escala cromática', 'La escala cromática')}
            wonCopy={w(
              'All half steps: twelve to an octave.',
              'Só meios-tons: doze numa oitava.',
              'Solo semitonos: doce en una octava.',
            )}
            hear={hear}
            staff
          />
        ),
        whole: (props) => (
          <Reach
            {...props}
            label={label}
            asks={along(WHOLES).map((a) => ({
              ...a,
              ask: w('Go up a whole step', 'Sobe um tom', 'Sube un tono'),
            }))}
            won={w('The whole-tone scale', 'A escala de tons inteiros', 'La escala de tonos enteros')}
            wonCopy={w(
              'Only six notes, and no home.',
              'Só seis notas, e sem casa.',
              'Solo seis notas, y sin casa.',
            )}
            hear={hear}
            staff
            counted
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Which scale is it?', 'Que escala é?', '¿Qué escala es?')}
            first={w('Listen to a scale', 'Ouve uma escala', 'Escucha una escala')}
            copy={w('Tiny steps, or a dream?', 'Passos mínimos, ou um sonho?', '¿Pasos mínimos, o un sueño?')}
            cards={deal(WHICH_SCALE, runs, ({ kind, down }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: write({ notes: down ? [...STRANGE[kind]].reverse() : STRANGE[kind] }),
              options: STRANGERS.map((k) => ({ label: word[k] })),
              right: STRANGERS.indexOf(kind),
              yes: say.yes + word[kind].toLowerCase(),
              no: w('No, ', 'Não, ', 'No, ') + word[kind].toLowerCase(),
            }))}
            hear={(card, finished) =>
              player.line(
                'card',
                card.shown!.map(({ n }) => octave.tone(n)),
                // Thirteen notes in about the time of eight.
                { gap: card.shown!.length > 8 ? 0.24 : 0.36, ring: 0.45 },
                finished,
              )
            }
            byEar
            more={w('Another one', 'Outra', 'Otra')}
          />
        ),
        carmen: (props) => (
          <ReadLine
            {...props}
            {...HABANERA}
            label={say.read}
            ask={w('Slide down like Carmen', 'Desce como a Carmen', 'Baja como Carmen')}
            copy={w(
              'Almost every step is a half step.',
              'Quase todos os passos são meios-tons.',
              'Casi todos los pasos son semitonos.',
            )}
            won={w('A chromatic tune', 'Uma melodia cromática', 'Una melodía cromática')}
            wonCopy={
              <>
                <cite>Habanera</cite>, Bizet
              </>
            }
            meter
          />
        ),
      }}
    />
  );
}
