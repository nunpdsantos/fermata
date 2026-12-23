import { useWords } from '../words';
import { deal, type Card } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { DARK, darker, E_FLAT, FLATS, JACQUES, MOODS } from './scales';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const DARKER = darker(JACQUES);

/** "Major and minor": one note, a half step lower, and the tune is another. */
export default function MinorLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('minor');
  const say = usePhrases();
  const octave = useOctave(player);
  const name = useNames(FLATS);
  const major = w('Major', 'Maior', 'Mayor');
  const minor = w('Minor', 'Menor', 'Menor');
  const hear = (card: Card, finished?: () => void) =>
    player.line(
      'card',
      card.shown!.map(({ n }) => octave.tone(n)),
      { gap: 0.5, ring: 0.6 },
      finished,
    );
  return (
    <LessonFrame
      id="minor"
      player={player}
      screens={{
        two: (props) => (
          <Compare
            {...props}
            label={say.watch}
            ask={w('Listen to both', 'Ouve as duas', 'Escucha las dos')}
            copy={w('The same tune, twice.', 'A mesma melodia, duas vezes.', 'La misma melodía, dos veces.')}
            two={[
              { name: major, tune: JACQUES, copy: w('With ', 'Com ', 'Con ') + name(4) + '.', spot: [4] },
              {
                name: minor,
                tune: DARKER,
                copy: w('With ', 'Com ', 'Con ') + name(E_FLAT) + '.',
                spot: [E_FLAT],
              },
            ]}
            won={w('One note changed', 'Só mudou uma nota', 'Solo ha cambiado una nota')}
            wonCopy={
              w('With ', 'Com ', 'Con ') +
              name(4) +
              w(' it is major, with ', ' é maior, com ', ' es mayor, con ') +
              name(E_FLAT) +
              w(' minor.', ' menor.', ' menor.')
            }
          />
        ),
        hear: (props) => (
          <Quiz
            {...props}
            label={say.ears}
            ask={w('Major or minor?', 'Maior ou menor?', '¿Mayor o menor?')}
            copy={w('Minor sounds darker.', 'O menor soa mais escuro.', 'El menor suena más oscuro.')}
            cards={deal(MOODS, runs, (mood) => {
              const it = mood.minor ? w('minor', 'menor', 'menor') : w('major', 'maior', 'mayor');
              return {
                notes: [{ n: 0, hidden: true }],
                shown: write({ notes: mood.notes, flats: FLATS }).map((x) => ({ ...x, name: name(x.n!) })),
                options: [{ label: major }, { label: minor }],
                right: mood.minor ? 1 : 0,
                yes: say.yes + it,
                no: w('No, ', 'Não, ', 'No, ') + it,
              };
            })}
            hear={hear}
            byEar
            more={w('Another one', 'Outra', 'Otra')}
            named
          />
        ),
        play: (props) => (
          <ReadLine
            {...props}
            label={say.read}
            ask={say.play}
            notes={DARK}
            flats={FLATS}
            won={w('You played in minor', 'Tocaste em menor', 'Has tocado en menor')}
          />
        ),
        tune: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.four}
            tunes={[DARKER]}
            wonCopy={
              <>
                <cite>Frère Jacques</cite>
                {w(', in minor', ', em menor', ', en menor')}
              </>
            }
          />
        ),
      }}
    />
  );
}
