import { useWords } from '../words';
import { deal } from './cards';
import { Meet } from './Meet';
import { LessonFrame } from './parts';
import { joined } from './pieces';
import { usePlace } from './place';
import { ACROSS, ANSWERED, GRAND_SPAN, NAME_BOTH, POSTS, WHICH_CLEF } from './readings';
import { InTime, Quiz, ReadLine } from './reading';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const TWO = { clef: 'grand', span: GRAND_SPAN } as const;
/** "Two staves": the treble and the bass clef at once, middle C between them. */
export default function GrandLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('grand');
  const say = usePhrases();
  const name = useNames();
  const octave = useOctave(player, GRAND_SPAN, 'grand');
  const quiz = {
    hear: (card: { notes: readonly { n: number | null }[] }, finished?: () => void) =>
      player.line(
        'card',
        card.notes.map(({ n }) => octave.tone(n)),
        {},
        finished,
      ),
    more: say.other,
  };
  const song = <cite>Frère Jacques</cite>;
  return (
    <LessonFrame
      id="grand"
      player={player}
      screens={{
        meet: (props) => (
          <Meet
            {...props}
            {...TWO}
            label={say.meet}
            notes={POSTS}
            hints={[
              w(
                'The bass clef’s two dots hold it.',
                'Está entre os dois pontos da clave.',
                'Está entre los dos puntos de la clave.',
              ),
              w(
                'Alone, between the two staves.',
                'Sozinho, entre as duas pautas.',
                'Solo, entre los dos pentagramas.',
              ),
              w(
                'The treble clef curls around it.',
                'A clave de Sol enrola-se nele.',
                'La clave de Sol se enrosca en él.',
              ),
            ]}
            won={w('Three notes to count from', 'Três notas para contar', 'Tres notas para contar')}
            wonCopy={w(
              'High notes above, low notes below.',
              'Agudos em cima, graves em baixo.',
              'Agudos arriba, graves abajo.',
            )}
            hear={say.hear}
          />
        ),
        clef: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.look}
            ask={w('In which clef is it?', 'Em que clave está?', '¿En qué clave está?')}
            cards={deal(WHICH_CLEF, runs, (n) => {
              const all = [
                w('Treble', 'Clave de Sol', 'Clave de Sol'),
                w('Bass', 'Clave de Fá', 'Clave de Fa'),
              ];
              const right = n < 0 ? 1 : 0;
              return {
                ...TWO,
                notes: [{ n }],
                shown: [{ n, name: name(n) }],
                options: all.map((label) => ({ label })),
                right,
                yes: all[right] + ': ' + name(n),
                no:
                  w('No, ', 'Não, ', 'No, ') +
                  (right
                    ? w('the lower staff', 'é a pauta de baixo', 'es el pentagrama de abajo')
                    : w('the upper staff', 'é a pauta de cima', 'es el pentagrama de arriba')),
              };
            })}
            named
          />
        ),
        name: (props) => (
          <Quiz
            {...props}
            {...quiz}
            label={say.name}
            ask={say.what}
            cards={deal(NAME_BOTH, runs, ({ note, from }) => ({
              ...TWO,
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
            {...TWO}
            label={say.read}
            notes={ACROSS}
            won={w('From one staff to the other', 'De uma pauta para a outra', 'De un pentagrama al otro')}
            wonCopy={w('It is one long ladder.', 'É uma escada só.', 'Es una sola escalera.')}
          />
        ),
        tune: (props) => (
          <ReadLine
            {...props}
            {...TWO}
            {...joined(ANSWERED)}
            label={say.tune}
            ask={w('Play it high, then low', 'Toca no agudo e no grave', 'Toca en agudo y en grave')}
            copy={song}
            lines={ANSWERED.map((l) => l.notes.length)}
            won={
              props.player.piano
                ? w('One tune, two hands', 'Uma melodia, duas mãos', 'Una melodía, dos manos')
                : w('One tune, two staves', 'Uma melodia, duas pautas', 'Una melodía, dos pentagramas')
            }
            wonCopy={song}
            meter
            end
          />
        ),
        time: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[{ ...joined(ANSWERED), ...TWO }]}
            wonCopy={song}
            meter
            end
          />
        ),
      }}
    />
  );
}
