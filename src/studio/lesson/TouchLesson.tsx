import { useWords } from '../words';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import {
  CRASH,
  crash,
  CUT,
  GOINGS,
  LEVELS,
  LOUDLY,
  SMOOTH,
  SOFTER,
  SOFTLY,
  SURPRISE,
  TIPTOE,
  TIPTOE_SPAN,
  TOUCHES,
  touched,
  type Going,
  type Touch,
} from './playing';
import { GAP, sung } from './pulse';
import { InTime, Quiz, ReadLine } from './reading';
import { write } from './spelling';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const PACES = [60 / 58, 60 / 50, 60 / 42];
/** "Loud and soft": how strong a note is, and how long it is held. */
export default function TouchLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('touch');
  const octave = useOctave(player);
  const word: Record<Touch | Going, string> = {
    pp: w('Very soft', 'Muito suave', 'Muy suave'),
    p: w('Soft', 'Suave', 'Suave'),
    f: w('Loud', 'Forte', 'Fuerte'),
    ff: w('Very loud', 'Muito forte', 'Muy fuerte'),
    short: w('Short', 'Curtas', 'Cortas'),
    smooth: w('Joined', 'Ligadas', 'Ligadas'),
    louder: w('Louder', 'Mais forte', 'Más fuerte'),
    softer: w('Softer', 'Mais suave', 'Más suave'),
  };
  const answer = <T extends Touch | Going>(all: readonly T[], is: T) => ({
    options: all.map((k) => ({ label: word[k] })),
    right: all.indexOf(is),
    yes: say.yes + word[is].toLowerCase(),
    no: w('No, ', 'Não, ', 'No, ') + word[is].toLowerCase(),
  });
  const quiz = {
    hear: ({ sounds }: Card, finished?: () => void) =>
      player.phrase('card', sung(sounds!, octave.low, GAP * 0.8), finished),
    more: w('Another one', 'Outro', 'Otro'),
  };
  const haydn = (
    <cite>{w('“Surprise” Symphony, Haydn', 'Sinfonia Surpresa, Haydn', 'Sinfonía Sorpresa, Haydn')}</cite>
  );
  return (
    <LessonFrame
      id="touch"
      player={player}
      screens={{
        loud: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: word.f,
                tune: LOUDLY,
                copy: w('f is for “forte”.', 'f é de “forte”.', 'f es de “forte”.'),
                spot: [],
              },
              {
                name: word.p,
                tune: SOFTLY,
                copy: w('p is for “piano”.', 'p é de “piano”.', 'p es de “piano”.'),
                spot: [],
              },
            ]}
            won={w(
              'One letter says how strong',
              'Uma letra diz com que força',
              'Una letra dice con qué fuerza',
            )}
            wonCopy={w('Two of them: even more so.', 'Duas letras: ainda mais.', 'Dos letras: todavía más.')}
          />
        ),
        short: (props) => (
          <Compare
            {...props}
            label={say.watch}
            two={[
              {
                name: word.short,
                tune: CUT,
                copy: w('A dot under each note.', 'Um ponto em cada nota.', 'Un punto en cada nota.'),
                spot: [],
                gap: GAP,
              },
              {
                name: word.smooth,
                tune: SMOOTH,
                copy: w(
                  'One curved line over them all.',
                  'Uma linha curva por cima de todas.',
                  'Una línea curva sobre todas.',
                ),
                spot: [],
                gap: GAP,
              },
            ]}
            won={w('Staccato and legato', 'Staccato e legato', 'Staccato y legato')}
            wonCopy={w(
              'A dot cuts a note, a line joins them.',
              'O ponto corta, a linha liga.',
              'El punto corta, la línea une.',
            )}
          />
        ),
        look: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={w('How do you play these?', 'Como se tocam estas?', '¿Cómo se tocan estas?')}
            cards={deal(TOUCHES, runs, (touch) => ({
              notes: write(touched(touch)),
              sounds: touched(touch),
              ...(touch === 'short' || touch === 'smooth'
                ? answer(['short', 'smooth'], touch)
                : answer(LEVELS, touch)),
            }))}
          />
        ),
        ear: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.ears}
            cards={deal(GOINGS, runs, ({ is, tune }) => {
              const cut = is === 'short' || is === 'smooth';
              return {
                notes: [{ n: 4, hidden: true }],
                shown: write(tune),
                sounds: tune,
                ask: cut
                  ? w('Short or joined?', 'Curtas ou ligadas?', '¿Cortas o ligadas?')
                  : w('Louder or softer?', 'Mais forte ou mais suave?', '¿Más fuerte o más suave?'),
                ...(cut ? answer(['short', 'smooth'], is) : answer(['louder', 'softer'], is)),
              };
            })}
            byEar
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            {...joined(TIPTOE)}
            label={say.read}
            ask={w('Play it on tiptoe', 'Toca em bicos de pés', 'Tócala de puntillas')}
            copy={haydn}
            lines={TIPTOE.map((l) => l.notes.length)}
            bar={2}
            span={TIPTOE_SPAN}
            short={SURPRISE.short}
            levels={SURPRISE.levels}
            won={w('You have the notes', 'Já tens as notas', 'Ya tienes las notas')}
            wonCopy={w(
              'Hear it: short, and soft.',
              'Ouve como soa: curtas e suaves.',
              'Oye cómo suena: cortas y suaves.',
            )}
            meter
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={w('And wait for the end…', 'E espera pelo fim…', 'Y espera al final…')}
            tunes={[SOFTER]}
            paces={PACES}
            band={(gap, lead) => crash(gap, lead + CRASH)}
            won={w('Surprise!', 'Surpresa!', '¡Sorpresa!')}
            wonCopy={haydn}
            meter
            end
          />
        ),
      }}
    />
  );
}
