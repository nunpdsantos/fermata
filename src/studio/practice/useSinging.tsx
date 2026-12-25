import { useState } from 'react';
import { GAP } from '../lesson/pulse';
import { InTime, Watch } from '../lesson/reading';
import type { Tune } from '../lesson/staff';
import { useNames } from '../lesson/useNames';
import { usePhrases } from '../lesson/usePhrases';
import { useWords } from '../words';
import { dress, seeded } from './make';
import { keysOf, melody, phrases, POOLS, SUNG } from './makeHeard';
import type { Screens } from './Practice';
import { Sing } from './Sing';
import type { SingStep } from './skills';

const PACES = [60 / 60, 60 / 50, 60 / 42];
/** Sung along with first: the notes of the step, up and down. */
const ALONG: Record<SingStep, readonly number[]> = {
  one: [0, 0, 0],
  three: [0, 2, 4, 2, 0],
  five: [0, 2, 4, 5, 7, 5, 4, 2, 0],
  chord: [0, 4, 7, 4, 0],
  octave: [0, 2, 4, 5, 7, 9, 11, 12],
  wide: [0, 5, 0, 7, 0],
  minor: [-3, -1, 0, 2, 4, 2, 0, -1, -3],
  sight: [],
};

/** A step of "Singing": along with the instrument, by ear, by name with the beat, and from the staff. */
export function useSinging(step: SingStep): Screens {
  const { w } = useWords();
  const say = usePhrases();
  const name = useNames();
  const { pool, back, read, say: aloud } = SUNG[step];
  const [made] = useState(() => {
    const rnd = seeded(Math.random() * 2 ** 32);
    const kinds = keysOf(step);
    const tunes = (count: number, full: boolean) =>
      Array.from({ length: count }, (_, i) => melody(kinds[i % kinds.length], rnd, { full }));
    return {
      back: phrases(pool, back, rnd),
      read: phrases(pool, read, rnd),
      say: aloud ? tunes(2, step === 'sight') : [],
      tunes: step === 'sight' ? tunes(3, true) : [],
    };
  });
  const lines = (all: readonly (readonly number[])[]) =>
    all.map((notes) => ({ notes, ...dress(POOLS[pool]) }));
  const more = w('Another one', 'Outra', 'Otra');
  const notes = ALONG[step];
  const along: Tune = {
    notes,
    beats: notes.map((_, i) => (i === notes.length - 1 ? 4 : step === 'one' ? 2 : 1)),
    ...dress(POOLS[pool]),
  };
  const looking = w('From the staff', 'Pela pauta', 'Desde el pentagrama');
  return {
    along:
      step !== 'sight' &&
      ((props) => (
        <Watch
          {...props}
          label={say.watch}
          ask={w('Sing along', 'Canta ao mesmo tempo', 'Canta a la vez')}
          copy={w(
            'Higher or lower than the instrument is fine.',
            'Podes cantar mais agudo ou mais grave.',
            'Puedes cantar más agudo o más grave.',
          )}
          won={w('Now on your own', 'Agora sem ajuda', 'Ahora sin ayuda')}
          tune={along}
          names={notes.map(name)}
          gap={GAP * 1.4}
        />
      )),
    back:
      back.length > 0 &&
      ((props) => <Sing {...props} label={say.ears} lines={lines(made.back)} more={more} />),
    say:
      aloud &&
      ((props) => (
        <InTime
          {...props}
          label={w('Names in time', 'Nomes a tempo', 'Nombres a tiempo')}
          ask={w('Say the names and tap', 'Diz os nomes e bate', 'Di los nombres y toca')}
          copy={say.lead(made.say[0].bar!)}
          won={w('In time!', 'A tempo!', '¡A tiempo!')}
          tunes={made.say}
          paces={PACES}
          more={w('Another tune', 'Outra melodia', 'Otra melodía')}
          drum
          meter
        />
      )),
    read: (props) => <Sing {...props} label={looking} lines={lines(made.read)} more={more} read />,
    tune:
      step === 'sight' &&
      ((props) => (
        <Sing
          {...props}
          label={w('A tune', 'Uma melodia', 'Una melodía')}
          lines={made.tunes}
          more={more}
          read
        />
      )),
  };
}
