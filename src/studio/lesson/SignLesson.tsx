import { useWords } from '../words';
import { deal } from './cards';
import { Compare } from './Compare';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { InTime, Quiz, ReadLine } from './reading';
import { B_FLAT, CHANGED, F, FLATS, JOY_IN_C, JOY_IN_F, JOY_SPELLED, KEYS, MOON, WHICH_KEY } from './scales';
import { write } from './spelling';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const F_SHARP = 6;

/** "Two keys": the signs at the start of the line, and one tune in C and in F. */
export default function SignLesson() {
  const player = usePlayer();
  const { w } = useWords();
  const { runs } = usePlace('sign');
  const say = usePhrases();
  const octave = useOctave(player);
  const name = useNames(FLATS);
  const inKey = (n: number) => w('In ', 'Em ', 'En ') + name(n);
  return (
    <LessonFrame
      id="sign"
      player={player}
      screens={{
        see: (props) => (
          <Compare
            {...props}
            label={say.watch}
            ask={w('Listen to both', 'Ouve as duas', 'Escucha las dos')}
            copy={w('Look where the ♭ is.', 'Repara onde está o ♭.', 'Mira dónde está el ♭.')}
            two={[
              {
                name: w('♭ each time', '♭ sempre', '♭ siempre'),
                tune: JOY_SPELLED,
                copy: w('Before each ', 'Antes de cada ', 'Antes de cada ') + name(11) + '.',
                spot: [B_FLAT],
              },
              {
                name: w('♭ once', '♭ uma vez', '♭ una vez'),
                tune: JOY_IN_F,
                copy: w('At the start of the line.', 'No início da linha.', 'Al principio de la línea.'),
                spot: [B_FLAT],
              },
            ]}
            won={w('They sound the same', 'Soam iguais', 'Suenan igual')}
            wonCopy={
              w('♭ at the start: every ', '♭ no início: cada ', '♭ al principio: cada ') +
              name(11) +
              w(' is ', ' é ', ' es ') +
              name(B_FLAT) +
              '.'
            }
          />
        ),
        changed: (props) => (
          <Quiz
            {...props}
            label={say.find}
            copy={w(
              'The sign is on its line or in its space.',
              'O sinal está na linha ou no espaço dela.',
              'El signo está en su línea o en su espacio.',
            )}
            cards={deal(CHANGED, runs, ({ signature, notes, right }) => {
              const sign = signature < 0 ? '♭' : '♯';
              const written = write({ notes, signature });
              return {
                ask: w('Which note is ', 'Que nota tem ', '¿Qué nota lleva ') + sign + '?',
                notes: written,
                shown: written.map((x) => ({ ...x, name: name(x.n!) })),
                right,
                signature,
                yes: say.yes + name(notes[right]),
                no: say.here(name(notes[right])),
              };
            })}
            hear={({ notes, right }) => player.line('card', [octave.tone(notes[right].n)], { ring: 1 })}
            more={say.other}
            named
          />
        ),
        moon: (props) => (
          <ReadLine
            {...props}
            label={say.tune}
            ask={say.now}
            copy={w('Every ', 'Cada ', 'Cada ') + name(F) + w(' is ', ' é ', ' es ') + name(F_SHARP) + '.'}
            {...MOON}
            won={w('You read a key signature', 'Leste uma armação', 'Leíste una armadura')}
            wonCopy={<cite>Au clair de la lune</cite>}
          />
        ),
        key: (props) => (
          <Quiz
            {...props}
            label={w('Where is home?', 'Onde é a casa?', '¿Dónde está la casa?')}
            ask={w('Which key is this?', 'Que tonalidade é?', '¿Qué tonalidad es?')}
            copy={KEYS.map(
              ({ signature, home }) =>
                (signature ? (signature < 0 ? '♭' : '♯') : w('No sign', 'Sem sinal', 'Sin signo')) +
                ': ' +
                name(home),
            ).join(' · ')}
            cards={deal(WHICH_KEY, runs, (i) => ({
              notes: [{ n: KEYS[i].home, hidden: true }],
              shown: [{ n: KEYS[i].home, name: name(KEYS[i].home) }],
              signature: KEYS[i].signature,
              options: KEYS.map(({ home }) => ({ label: name(home) })),
              right: i,
              yes: say.yes + name(KEYS[i].home),
              no: say.no + name(KEYS[i].home),
            }))}
            hear={({ notes }) => player.line('card', [octave.tone(notes[0].n)], { ring: 1 })}
            more={w('Another one', 'Outra', 'Otra')}
            named
          />
        ),
        two: (props) => (
          <InTime
            {...props}
            {...say.time}
            copy={say.four}
            tunes={[JOY_IN_C, JOY_IN_F]}
            won={[
              inKey(0) + w(', in time', ', a tempo', ', a tiempo'),
              w('One tune, two keys', 'Duas tonalidades', 'Dos tonalidades'),
            ]}
            wonCopy={<cite>{w('Ode to Joy', 'Ode à Alegria', 'Himno de la alegría')}</cite>}
            more={w('Now in ', 'Agora em ', 'Ahora en ') + name(F)}
            end
          />
        ),
      }}
    />
  );
}
