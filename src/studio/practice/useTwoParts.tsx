import { useState } from 'react';
import { HandsInTime, ReadHands } from '../lesson/BothHands';
import { wholeOf, type Hand } from '../lesson/duet';
import type { Player } from '../lesson/usePlayer';
import { usePhrases } from '../lesson/usePhrases';
import { useWords } from '../words';
import { seeded } from './make';
import { forTwo } from './makeTwo';
import type { Screens } from './Practice';
import { isTwo, type ReadStep, type TwoStep } from './skills';
import { useReading } from './useReading';
import { seedOf } from './seeds';

const BOTH: readonly Hand[] = ['right', 'left'];
/** How much slower than one line they go: there is twice as much to read. */
export const SLOW: Record<TwoStep, number> = {
  turns: 1.1,
  both: 1.3,
  waltz: 1.3,
  two: 1.3,
  moving: 1.3,
  eight: 1.5,
};
/** Two hands at first sight: two pieces at one's own pace, and one with the beat. */
function useTwoParts(step: TwoStep, player: Player): Screens {
  const { w } = useWords();
  const say = usePhrases();
  const [made] = useState(() =>
    forTwo(step, player.piano ? 'piano' : 'guitar', seeded(seedOf('two.' + step))),
  );
  const [first, second, last] = made;
  const won =
    step === 'turns'
      ? w('One after the other', 'Uma depois da outra', 'Una después de otra')
      : w('Both parts at once', 'As duas partes juntas', 'Las dos partes a la vez');
  const common = { label: say.read, hands: BOTH, slow: SLOW[step], won };
  return {
    read: (props) => <ReadHands {...props} {...common} lines={first} whole={wholeOf(first)} />,
    more: (props) => <ReadHands {...props} {...common} lines={second} whole={wholeOf(second)} />,
    time: (props) => <HandsInTime {...props} {...say.time} whole={wholeOf(last)} slow={SLOW[step]} />,
  };
}
/** The screens of any step of "Reading". */
export function useRead(step: ReadStep, player: Player): Screens {
  const two = isTwo(step);
  const lines = useReading(two ? 'five' : step, player);
  const parts = useTwoParts(two ? step : 'two', player);
  return two ? parts : lines;
}
