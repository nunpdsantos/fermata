import { mod } from '../music';
import { useWords } from '../words';
import { useNames } from './useNames';

/** What a wrong note was, in half steps from the lesson's C: its name, or the right name in another octave. */
export function useSlip(flats?: readonly number[]) {
  const { w } = useWords();
  const name = useNames(flats);
  return (n: number, want?: number) =>
    want === undefined || mod(n - want)
      ? w('That was ', 'Esse era o ', 'Ese era ') + name(n) + '.'
      : w('That is another ', 'Esse é outro ', 'Ese es otro ') +
        name(n) +
        (want > n
          ? w('. This one is higher.', '. Este é mais agudo.', '. Este es más agudo.')
          : w('. This one is lower.', '. Este é mais grave.', '. Este es más grave.'));
}
