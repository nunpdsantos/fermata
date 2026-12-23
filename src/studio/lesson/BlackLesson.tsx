import { useWords } from '../words';
import { deal } from './cards';
import { Meet } from './Meet';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Quiz, ReadLine } from './reading';
import { BLACK, E_FLAT, FLATS, RAG, READ_BLACK, SIGNED } from './scales';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

/** "Sharps and flats": the notes in between, by both of their names. */
export default function BlackLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('black');
  const say = usePhrases();
  const octave = useOctave(player);
  const name = useNames(FLATS);
  const sharp = useNames();
  const both = sharp(E_FLAT) + w(' and ', ' e ', ' y ') + name(E_FLAT);
  return (
    <LessonFrame
      id="black"
      player={player}
      screens={{
        meet: (props) => (
          <Meet
            {...props}
            label={say.meet}
            notes={BLACK}
            flats={FLATS}
            hints={[
              w('♯ is a half step up.', '♯ sobe meio-tom.', '♯ sube un semitono.'),
              w('♭ is a half step down.', '♭ desce meio-tom.', '♭ baja un semitono.'),
              w('A half step above ', 'Meio-tom acima do ', 'Un semitono encima de ') + name(0) + '.',
              w('A half step below ', 'Meio-tom abaixo do ', 'Un semitono debajo de ') + name(4) + '.',
            ]}
            won={w('Sharps and flats', 'Sustenidos e bemóis', 'Sostenidos y bemoles')}
            wonCopy={w('♯ goes up, ♭ goes down.', '♯ sobe, ♭ desce.', '♯ sube, ♭ baja.')}
            hear={say.hear}
          />
        ),
        read: (props) => (
          <Quiz
            {...props}
            label={say.name}
            ask={say.what}
            cards={deal(READ_BLACK, runs, ({ note, from }) => {
              const notes = write({ notes: [note], flats: FLATS });
              return {
                notes,
                shown: notes.map((x) => ({ ...x, name: name(note) })),
                options: from.map((n) => ({ label: name(n) })),
                right: from.indexOf(note),
                yes: say.yes + name(note),
                no: say.no + name(note),
              };
            })}
            hear={({ notes }) => player.line('card', [octave.tone(notes[0].n)], { ring: 1 })}
            more={say.other}
            named
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            ask={say.play}
            copy={w('♮ takes the sign away.', '♮ tira o sinal.', '♮ quita el signo.')}
            notes={SIGNED}
            flats={FLATS}
            won={w('You can read them all', 'Já as lês todas', 'Ya las lees todas')}
          />
        ),
        rag: (props) => (
          <ReadLine
            {...props}
            label={say.tune}
            ask={say.now}
            copy={
              player.piano
                ? both + w(' are the same key.', ' são a mesma tecla.', ' son la misma tecla.')
                : both + w(' are the same fret.', ' são o mesmo traste.', ' son el mismo traste.')
            }
            notes={RAG.notes}
            timing={RAG.beats}
            won={w('That is ragtime', 'Isso é ragtime', 'Eso es ragtime')}
            wonCopy={
              <>
                <cite>The Entertainer</cite>, Scott Joplin
              </>
            }
          />
        ),
      }}
    />
  );
}
