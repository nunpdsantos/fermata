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
