import { useState } from 'react';
import { useLesson } from '../lesson/place';
import { GAP } from '../lesson/pulse';
import { InTime, Watch } from '../lesson/reading';
import type { Sound, Tune } from '../lesson/staff';
import { useNames } from '../lesson/useNames';
import { usePhrases } from '../lesson/usePhrases';
import { useWords } from '../words';
import { beneath, dress, flatsOf, seeded, shuffled, type Random } from './make';
import { flatsFor, keysOf, melody, phrases, POOLS, SUNG, type Pool } from './makeHeard';
import type { Screens } from './Practice';
import { Sing } from './Sing';
import type { SingStep } from './skills';
import { TwoHands } from './TwoHands';
import { seedOf } from './seeds';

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
  harmonic: [-3, -1, 0, 2, 0, -1, -3, -4, -3],
  sixths: [0, 9, 0, 4, 12, 4, 0],
  keys: [2, 4, 6, 7, 9, 11, 13, 14],
  two: [],
  melodic: [-3, -1, 0, 2, 4, 6, 8, 9, 7, 5, 4, 2, 0, -1, -3],
  signs: [-3, -1, 1, 2, 4, 6, 8, 9],
  jumps: [0, 11, 12, 11, 5, 4, 0],
  clefs: [],
  four: [-4, -2, 0, 1, 3, 5, 7, 8],
  modes: [2, 4, 5, 7, 9, 11, 12, 14, 12, 11, 9, 7, 5, 4, 2],
  // Every key there is: without a scale, the half step is all there is to hold on to.
  free: [0, 1, 2, 3, 4, 3, 2, 1, 0],
  all: [],
};

/** So many notes at a time, from one pool and then the other. */
const lines = (pools: readonly Pool[], how: readonly number[], rnd: Random) => {
  const made = pools.map((p) => phrases(p, how, rnd));
  return how.map((_, i) => {
    const k = i % pools.length;
    const { signature } = POOLS[pools[k]];
    const notes = made[k][i];
    // Without a key each line says itself which of its notes are flats.
    const flats = pools[k] === 'free' ? flatsFor(notes) : flatsOf(signature);
    return { notes, flats, ...dress(POOLS[pools[k]]) };
  });
};

/** A step of "Singing": along with the instrument, by ear, by name with the beat, and from the staff. */
export function useSinging(step: SingStep): Screens {
  const { w } = useWords();
  const say = usePhrases();
  const { pools, back, read, say: aloud } = SUNG[step];
  const name = useNames(flatsOf(POOLS[pools[0]].signature));
  const all = step === 'sight' || step === 'all';
  const [reads] = useState(() => step !== 'one' || useLesson.getState().at.staff.done);
  const [made] = useState(() => {
    const rnd = seeded(seedOf('sing.' + step));
    // Of everything there is, something else each time.
    const pools = step === 'all' ? shuffled(SUNG.all.pools, rnd) : SUNG[step].pools;
    const kinds = step === 'all' ? pools.slice(3).map((p) => POOLS[p]) : keysOf(step);
    const tunes = (count: number, full: boolean) =>
      Array.from({ length: count }, (_, i) => melody(kinds[i % kinds.length], rnd, { full }));
    return {
      back: lines(pools, back, rnd),
      read: lines(pools, read, rnd),
      // One in each of the clefs.
      say: aloud ? tunes(step === 'clefs' ? kinds.length : 2, all) : [],
      tunes: all || step === 'clefs' ? tunes(3, all) : [],
      duets:
        step === 'two'
          ? Array.from({ length: 6 }, () => ({
              high: melody(kinds[0], rnd, { bars: 2 }) as Tune<Sound>,
              low: beneath(rnd),
            }))
          : [],
    };
  });
  const more = w('Another one', 'Outra', 'Otra');
  const notes = ALONG[step];
  const along: Tune = {
    notes,
    beats:
      step === 'keys' || step === 'signs' || step === 'four'
        ? [1, 1, 2, 2, 1, 1, 2, 2]
        : notes.map((_, i) => (i === notes.length - 1 ? 4 : step === 'one' ? 2 : 1)),
    ...dress(POOLS[pools[0]]),
  };
  if (step === 'two') {
    const two = {
      staff: true,
      paces: PACES,
      more: w('Another tune', 'Outra melodia', 'Otra melodía'),
    };
    const tapping = w('Sing and tap', 'Canta e bate', 'Canta y marca');
    return {
      hear: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={say.watch}
          ask={w('Hear a tune and a rhythm', 'Ouve melodia e ritmo', 'Oye melodía y ritmo')}
          won={w('Now the rhythm is yours', 'Agora o ritmo é teu', 'Ahora el ritmo es tuyo')}
          duets={made.duets.slice(0, 1)}
          taps={[]}
          heard
        />
      ),
      tap: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={w('The lower line', 'A linha de baixo', 'La línea de abajo')}
          ask={w('Tap the lower line', 'Bate a linha de baixo', 'Toca la línea de abajo')}
          copy={w('The tune plays by itself.', 'A melodia toca sozinha.', 'La melodía suena sola.')}
          won={w('In time!', 'A tempo!', '¡A tiempo!')}
          duets={made.duets.slice(0, 2)}
          taps={['low']}
          heard
        />
      ),
      along: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={tapping}
          ask={w('Sing along and tap', 'Canta com ela e bate', 'Canta con ella y marca')}
          copy={w(
            'Sing the tune, tap the line below.',
            'Canta a melodia, bate a linha de baixo.',
            'Canta la de arriba, marca la de abajo.',
          )}
          won={w('Two things at once!', 'Duas coisas ao mesmo tempo!', '¡Dos cosas a la vez!')}
          duets={made.duets.slice(2, 4)}
          taps={['low']}
          heard
        />
      ),
      alone: (props) => (
        <TwoHands
          {...props}
          {...two}
          label={tapping}
          ask={w('Now sing it alone', 'Agora canta sem ajuda', 'Ahora canta sin ayuda')}
          copy={w('Only the first note is given.', 'Só ouves a primeira nota.', 'Solo oyes la primera nota.')}
          won={w('Two lines, on your own!', 'Duas linhas, sem ajuda!', '¡Dos líneas, sin ayuda!')}
          wonCopy={w(
            'The rhythm by the beat, the tune by your ear.',
            'O ritmo pelo tempo, a melodia pelo ouvido.',
            'El ritmo por el pulso, la melodía de oído.',
          )}
          duets={made.duets.slice(4)}
          taps={['low']}
          give
        />
      ),
    };
  }
  const looking = w('From the staff', 'Pela pauta', 'Desde el pentagrama');
  return {
    along:
      notes.length > 0 &&
      ((props) => (
        <Watch
          {...props}
          label={say.watch}
          ask={w('Sing along', 'Canta ao mesmo tempo', 'Canta a la vez')}
          copy={w(
            'In any octave, where it feels easy.',
            'Em qualquer oitava, onde te for fácil.',
            'En cualquier octava, donde te sea fácil.',
          )}
          won={w('Now on your own', 'Agora sem ajuda', 'Ahora sin ayuda')}
          tune={along}
          names={notes.map(name)}
          gap={GAP * 1.4}
        />
      )),
    back: back.length > 0 && ((props) => <Sing {...props} label={say.ears} lines={made.back} more={more} />),
    say:
      aloud &&
      ((props) => (
        <InTime
          {...props}
          label={w('Names in time', 'Nomes a tempo', 'Nombres a tiempo')}
          ask={w('Say the names and tap', 'Diz os nomes e bate', 'Di los nombres y toca')}
          won={w('In time!', 'A tempo!', '¡A tiempo!')}
          tunes={made.say}
          paces={PACES}
          more={w('Another tune', 'Outra melodia', 'Otra melodía')}
          drum
          meter
        />
      )),
    // Before the lesson on the staff there is nothing to read from yet: two notes by ear.
    read: (props) => (
      <Sing {...props} label={reads ? looking : say.ears} lines={made.read} more={more} read={reads} />
    ),
    tune:
      made.tunes.length > 0 &&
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
