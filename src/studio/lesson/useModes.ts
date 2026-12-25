import { useWords } from '../words';
import type { Heard, Look, Mode } from './pieces';

/** What the modes and the scales from elsewhere are called, on a button. */
export function useModes(): Record<Mode | Heard | Look, string> {
  const { w } = useWords();
  return {
    major: w('Major', 'Maior', 'Mayor'),
    minor: w('Minor', 'Menor', 'Menor'),
    dorian: w('Dorian', 'Dórico', 'Dórico'),
    mixolydian: w('Mixolydian', 'Mixolídio', 'Mixolidio'),
    harmonic: w('Harmonic minor', 'Menor harmónica', 'Menor armónica'),
    spanish: w('Spanish-Arab', 'Hispano-árabe', 'Hispano-árabe'),
    hungarian: w('Hungarian', 'Húngara', 'Húngara'),
  };
}
