import { useWords } from '../words';
import type { Heard, Look, Mode } from './pieces';

/** What the modes and the scales from elsewhere are called, on a button. */
export function useModes(): Record<Mode | Heard | Look | 'melodic' | 'chromatic' | 'whole', string> {
  const { w } = useWords();
  return {
    major: w('Major', 'Maior', 'Mayor'),
    minor: w('Minor', 'Menor', 'Menor'),
    dorian: w('Dorian', 'Dórico', 'Dórico'),
    lydian: w('Lydian', 'Lídio', 'Lidio'),
    phrygian: w('Phrygian', 'Frígio', 'Frigio'),
    mixolydian: w('Mixolydian', 'Mixolídio', 'Mixolidio'),
    harmonic: w('Harmonic minor', 'Menor harmónica', 'Menor armónica'),
    melodic: w('Melodic minor', 'Menor melódica', 'Menor melódica'),
    chromatic: w('Chromatic', 'Cromática', 'Cromática'),
    whole: w('Whole-tone', 'Tons inteiros', 'Tonos enteros'),
    spanish: w('Spanish-Arab', 'Hispano-árabe', 'Hispano-árabe'),
    hungarian: w('Hungarian', 'Húngara', 'Húngara'),
  };
}
/** The same inside a sentence: English keeps the capital of a mode and of a country, Portuguese and Spanish of none. */
export function useInside() {
  const { w } = useWords();
  return (name: string) => {
    const lower = name.toLowerCase();
    const proper = /^(Dorian|Lydian|Phrygian|Mixolydian|Spanish|Hungarian)/.test(name);
    return w(proper ? name : lower, lower, lower);
  };
}
