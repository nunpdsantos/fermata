import { useWords } from '../words';
import { deal } from './cards';
import { Meet } from './Meet';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { FIND, HIGHER_UP, MORE, STAR, WHICH } from './scales';
import { G, type Sound } from './staff';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Three more notes": A, B and the C above them, and a tune that needs one of them. */
export default function MoreLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('more');
  const say = usePhrases();
  const octave = useOctave(player);
  const name = useNames();
  const hear = (n: Sound) => player.line('card', [octave.tone(n)], { ring: 1 });
  return (
    <LessonFrame
      id="more"
      player={player}
      screens={{
        meet: (props) => (
          <Meet
            {...props}
            label={say.meet}
            notes={MORE}
            hints={[
              w('Just above ', 'Logo acima do ', 'Justo encima de ') + name(G) + '.',
              w('On the middle line.', 'Na linha do meio.', 'En la línea del medio.'),
              w('The same name, higher up.', 'O mesmo nome, mais acima.', 'El mismo nombre, más arriba.'),
            ]}
            won={w('Now you have eight', 'Já tens oito notas', 'Ya tienes ocho notas')}
            wonCopy={
              w('From ', 'De ', 'De ') +
              name(0) +
              w(' to ', ' a ', ' a ') +
              name(12) +
              w(': an octave.', ': uma oitava.', ': una octava.')
            }
            hear={say.hear}
          />
        ),
        which: (props) => (
          <Quiz
            {...props}
            label={say.name}
            ask={say.what}
            cards={deal(WHICH, runs, (n) => ({
              notes: [{ n }],
              shown: [{ n, name: name(n) }],
              options: MORE.map((m) => ({ label: name(m) })),
              right: MORE.indexOf(n),
              yes: say.yes + name(n),
              no: say.no + name(n),
            }))}
            hear={({ notes }) => hear(notes[0].n)}
            more={say.other}
            named
            help
          />
        ),
        find: (props) => (
          <Quiz
            {...props}
            label={say.find}
            cards={deal(FIND, runs, ({ note, from }) => ({
              ask: say.tapOn + name(note),
              notes: from.map((n) => ({ n })),
              shown: from.map((n) => ({ n, name: name(n) })),
              right: from.indexOf(note),
              yes: say.yes + name(note),
              no: say.here(name(note)),
            }))}
            hear={({ notes, right }) => hear(notes[right].n)}
            more={say.other}
            named
            help
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            notes={HIGHER_UP}
            won={w('You can read eight notes', 'Já lês oito notas', 'Ya lees ocho notas')}
          />
        ),
        song: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.four}
            tunes={[STAR]}
            wonCopy={
              <cite>
                {w(
                  'Twinkle, Twinkle, Little Star',
                  'Brilha, brilha, estrelinha',
                  'Estrellita, ¿dónde estás?',
                )}
              </cite>
            }
          />
        ),
      }}
    />
  );
}
