import { useAppStore } from '../../state/store';
import { fretsFor, lowestC, OCTAVE, placed } from './highLow';
import type { Player } from './usePlayer';

/** The octave the lesson uses on the learner's own instrument, and how to show it. */
export function useOctave(player: Player) {
  const capo = useAppStore((s) => s.capoFret);
  const { piano, opens } = player;
  const low = lowestC(piano, opens, capo);
  const frets = fretsFor(low, opens, capo);
  return {
    low,
    capo,
    at: (offset: number) => low + offset,
    hold: piano ? ([low, low + OCTAVE] as const) : frets,
    show: (notes: readonly number[]) => placed(notes, piano ? null : opens, frets),
  };
}
