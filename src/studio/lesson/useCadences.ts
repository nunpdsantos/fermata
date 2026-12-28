import { useWords } from '../words';
import type { Cadence } from './pieces';

/** What each way to end a line of chords is called. */
export function useCadences(): Record<Cadence, string> {
  const { w } = useWords();
  return {
    authentic: w('Authentic', 'Perfeita', 'Auténtica'),
    plagal: w('Plagal', 'Plagal', 'Plagal'),
    half: w('Half', 'Suspensiva', 'Semicadencia'),
    deceptive: w('Deceptive', 'Interrompida', 'Rota'),
  };
}
/** What each does, as short as a title. */
export function useMeanings(): Record<Cadence, string> {
  const { w } = useWords();
  return {
    authentic: w('5 goes home', 'o 5 vai a casa', 'el 5 va a casa'),
    plagal: w('4 goes home', 'o 4 vai a casa', 'el 4 va a casa'),
    half: w('it stops on 5', 'para no 5', 'se para en 5'),
    deceptive: w('5 goes to 6', 'o 5 vai ao 6', 'el 5 va al 6'),
  };
}
