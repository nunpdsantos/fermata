import { useWords } from '../words';
import { deal, type Card } from './cards';
import { Meet } from './Meet';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import {
  ALTO_LINE,
  ALTO_LINE_SPAN,
  ALTO_MEET,
  ALTO_SPAN,
  NAME_ALTO,
  TENOR_STAR,
  VIOLA,
  WHERE_C,
} from './readings';
import { InTime, Quiz, ReadLine } from './reading';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const C = 12;
/** "The C clef": wherever it stands it points at middle C, on the third line for the viola and on the fourth for a high cello. */
export default function ClefsLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('clefs');
  const say = usePhrases();
  const name = useNames();
  const octave = useOctave(player, ALTO_LINE_SPAN, 'alto');
  const quiz = {
    hear: ({ notes, right, options }: Card, finished?: () => void) =>
      player.line(
        'card',
        (options ? notes : [notes[right]]).map(({ n }) => octave.tone(n)),
        {},
        finished,
      ),
    more: say.other,
  };
  const points = w('The clef points at ', 'A clave aponta para o ', 'La clave señala el ') + name(C) + '.';
  return (
    <LessonFrame
      id="clefs"
      player={player}
      screens={{
        meet: (props) => (
          <Meet
            {...props}
            label={say.meet}
            notes={ALTO_MEET}
            hints={[
              points,
              w('One step up from there.', 'Um passo acima.', 'Un paso más arriba.'),
              w('One step down from there.', 'Um passo abaixo.', 'Un paso más abajo.'),
            ]}
            clef="alto"
            span={ALTO_SPAN}
            won={w('This is the C clef', 'Esta é a clave de Dó', 'Esta es la clave de Do')}
            wonCopy={w('Violas read it.', 'É a que as violas leem.', 'Es la que leen las violas.')}
            hear={say.hear}
          />
        ),
        find: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.find}
            ask={say.tapOn + name(C)}
            copy={w(
              'The clef moves, and points at it.',
              'A clave muda, mas aponta para ele.',
              'La clave se mueve, pero lo señala.',
            )}
            cards={deal(WHERE_C, runs, ({ clef, notes }) => ({
              clef,
              notes: notes.map((n) => ({ n })),
              shown: notes.map((n) => ({ n, name: name(n) })),
              right: notes.indexOf(C),
              yes: w('Yes, where it points', 'Sim, para onde aponta', 'Sí, donde señala'),
              no: say.here(name(C)),
            }))}
            named
          />
        ),
        name: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.name}
            ask={say.what}
            copy={w('Count from the clef.', 'Conta a partir da clave.', 'Cuenta desde la clave.')}
            cards={deal(NAME_ALTO, runs, ({ clef, note, from }) => ({
              clef,
              notes: [{ n: note }],
              shown: [{ n: note, name: name(note) }],
              options: from.map((n) => ({ label: name(n) })),
              right: from.indexOf(note),
              yes: say.yes + name(note),
              no: say.no + name(note),
            }))}
            named
            help
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            notes={ALTO_LINE}
            clef="alto"
            span={ALTO_LINE_SPAN}
            won={w(
              'You read like a viola player',
              'Lês como quem toca viola',
              'Lees como quien toca la viola',
            )}
          />
        ),
        tune: (props) => (
          <ReadLine
            {...props}
            {...VIOLA}
            label={say.tune}
            ask={w('Play a tune you know', 'Toca uma melodia conhecida', 'Toca una melodía conocida')}
            won={w(
              'The same tune, another clef',
              'A mesma melodia, outra clave',
              'La misma melodía, otra clave',
            )}
            wonCopy={<cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>}
            meter
            end
          />
        ),
        cello: (props) => (
          <ReadLine
            {...props}
            {...TENOR_STAR}
            label={say.read}
            copy={w(
              'Now it points at the fourth line.',
              'Agora aponta para a quarta linha.',
              'Ahora señala la cuarta línea.',
            )}
            won={w('You have the notes', 'Já tens as notas', 'Ya tienes las notas')}
            wonCopy={w('Now with the beat.', 'Agora com a pulsação.', 'Ahora con el pulso.')}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[TENOR_STAR]}
            wonCopy={w(
              'A cello reads its high notes so.',
              'É assim que o violoncelo lê os agudos.',
              'Así lee el violonchelo sus agudos.',
            )}
            meter
            end
          />
        ),
      }}
    />
  );
}
