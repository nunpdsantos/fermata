import { useWords } from '../words';
import { deal } from './cards';
import { Circle } from './Circle';
import { majorOf, minorOf, signsOf, useKeyNames } from './useKeyNames';
import { BACK, BACK_SPAN, JIGS, RELATIVES, ROUND, SLEEVES, WHICH_KEY } from './minors';
import { LessonFrame } from './parts';
import { usePlace } from './place';
import { Reach } from './Reach';
import { InTime, Quiz, ReadLine } from './reading';
import { spell } from './spelling';
import { useIntervals } from './useIntervals';
import { useOctave } from './useOctave';
import { usePhrases } from './usePhrases';
import { usePlayer } from './usePlayer';

const SLOW = [60 / 50, 60 / 42, 60 / 36];
const FLATS = [3, 10];
const UP_TO_D = { over: 14 };
/** "The circle of fifths": how the keys follow one another, a sign at a time, and the minor each one hides. */
export default function CircleLesson() {
  const player = usePlayer();
  const { w, noteName } = useWords();
  const say = usePhrases();
  const { runs } = usePlace('circle');
  const octave = useOctave(player);
  const { from } = useIntervals(player);
  const { major, minor } = useKeyNames();
  const dark = w(' minor', ' menor', ' menor');
  const bright = w(' major', ' maior', ' mayor');
  /** The home chord of a key, note by note. */
  const hear = (home: number, third: number) => (finished?: () => void) =>
    player.line(
      'card',
      [0, third, 7, 0].map((n) => octave.tone((home > 6 ? home - 12 : home) + n)),
      { gap: 0.4, ring: 0.6 },
      finished,
    );
  /** The instrument is shorter than the circle: now and then it goes on from the same note an octave away. */
  const asks = (list: typeof ROUND, flats?: readonly number[]) =>
    list.map((r, i) => {
      const moved = i ? r.from - list[i - 1].to : 0;
      const name = noteName(spell(r.from, flats));
      return {
        ...r,
        ask: from([r.from, r.to]),
        copy: moved
          ? w('The same ', 'O mesmo ', 'El mismo ') +
            name +
            (moved > 0
              ? w(', an octave higher.', ', uma oitava acima.', ', una octava arriba.')
              : w(', an octave lower.', ', uma oitava abaixo.', ', una octava abajo.'))
          : undefined,
      };
    });
  const walk = { hear: w('Hear them', 'Ouvir', 'Oírlas') };
  return (
    <LessonFrame
      id="circle"
      player={player}
      screens={{
        round: (props) => (
          <Reach
            {...props}
            {...walk}
            label={w('Up in fifths', 'Subir por quintas', 'Subir por quintas')}
            copy={w(
              'Seven half steps each time.',
              'Sete meios-tons de cada vez.',
              'Siete semitonos cada vez.',
            )}
            asks={asks(ROUND)}
            span={UP_TO_D}
            won={w('One more ♯ each time', 'Cada quinta, mais um ♯', 'Cada quinta, un ♯ más')}
            wonCopy={ROUND.map((_, i) => `${major(i + 1)}: ${signsOf(i + 1)}`).join(' · ')}
            picture={(found) => (
              <Circle
                at={found}
                met={ROUND.map((_, i) => i).filter((i) => i < found)}
                center={signsOf(found)}
              />
            )}
          />
        ),
        back: (props) => (
          <Reach
            {...props}
            {...walk}
            label={w('Down in fifths', 'Descer por quintas', 'Bajar por quintas')}
            asks={asks(BACK, FLATS)}
            span={BACK_SPAN}
            flats={FLATS}
            won={w('One more ♭ each time', 'Cada quinta, mais um ♭', 'Cada quinta, un ♭ más')}
            wonCopy={BACK.map((_, i) => `${major(-1 - i)}: ${signsOf(-1 - i)}`).join(' · ')}
            picture={(found) => (
              <Circle
                at={found ? -found : 0}
                met={BACK.map((_, i) => (i ? -i : 0)).filter((k) => -k < found)}
                center={signsOf(-found)}
              />
            )}
          />
        ),
        key: (props) => (
          <Quiz
            {...props}
            label={say.look}
            ask={w('Which major key is this?', 'Que tonalidade maior é?', '¿Qué tonalidad mayor es?')}
            copy={
              w('From ', 'Desde ', 'Desde ') +
              major(0) +
              w(
                ': each ♯ a 5th up, each ♭ a 5th down.',
                ': cada ♯, 5.ª acima; cada ♭, abaixo.',
                ': cada ♯, 5.ª arriba; cada ♭, abajo.',
              )
            }
            cards={deal(WHICH_KEY, runs, ({ signature, from }) => ({
              notes: [{ n: 0, hidden: true }],
              shown: [{ n: majorOf(signature), name: major(signature), flat: signature < 0 }],
              signature,
              options: from.map((k) => ({ label: major(k) })),
              right: from.indexOf(signature),
              yes: say.yes + major(signature) + bright,
              no: say.no + major(signature) + bright,
            }))}
            hear={({ signature }, finished) => hear(majorOf(signature!), 4)(finished)}
            more={w('Another key', 'Outra tonalidade', 'Otra tonalidad')}
            named
          />
        ),
        minor: (props) => (
          <Quiz
            {...props}
            label={w('Same signs', 'Os mesmos sinais', 'Los mismos signos')}
            copy={w('Three half steps down.', 'Três meios-tons abaixo.', 'Tres semitonos abajo.')}
            cards={deal(RELATIVES, runs, ({ signature, from }) => ({
              ask:
                w('Which minor goes with ', 'A relativa menor de ', '¿La relativa menor de ') +
                major(signature) +
                '?',
              notes: [],
              circle: { at: signature, center: minor(signature) + 'm' },
              options: from.map((k) => ({ label: minor(k) + 'm' })),
              right: from.indexOf(signature),
              yes: say.yes + minor(signature) + dark,
              no: w('No, ', 'Não, ', 'No, ') + minor(signature) + dark,
              signature,
            }))}
            hear={({ signature }, finished) => hear(minorOf(signature!), 3)(finished)}
            more={w('Another key', 'Outra tonalidade', 'Otra tonalidad')}
          />
        ),
        line: (props) => (
          <ReadLine
            {...props}
            label={say.tune}
            copy={
              minor(1) +
              dark +
              ': ' +
              w('one ♯, like ', 'um ♯, como ', 'un ♯, como ') +
              major(1) +
              bright +
              '.'
            }
            {...SLEEVES}
            meter
            won={w('A tune 400 years old', 'Uma melodia com 400 anos', 'Una melodía de 400 años')}
            wonCopy={<cite>Greensleeves</cite>}
          />
        ),
        jig: (props) => (
          <InTime
            {...props}
            {...say.tap}
            ask={w('Listen, then tap it back', 'Ouve, e bate igual', 'Escucha y repítelo')}
            copy={w('Long, quick, medium.', 'Longa, rápida, média.', 'Larga, rápida, media.')}
            tunes={[JIGS]}
            paces={SLOW}
            wonCopy={w(
              'The tune skips along like that.',
              'A melodia anda aos saltinhos assim.',
              'La melodía va a saltitos así.',
            )}
            drum
            echo
            meter
          />
        ),
        tune: (props) => (
          <InTime
            {...props}
            {...say.time}
            tunes={[SLEEVES]}
            paces={SLOW}
            wonCopy={<cite>Greensleeves</cite>}
            meter
            end
          />
        ),
      }}
    />
  );
}
