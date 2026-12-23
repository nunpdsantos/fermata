import { useAppStore } from '../../state/store';
import { spelled } from './spelling';
import { fretsFor, lowestC, OCTAVE, placed } from './highLow';
import { tone } from '../music';
import type { Sound } from './staff';
import type { Player } from './usePlayer';

/**
 * The octave the lesson uses on the learner's own instrument, and how to show
 * it. `under` and `over`: the half steps below its C and up from it that the
 * lesson needs in view on the piano, when not exactly the octave.
 */
export function useOctave(player: Player, { under = 0, over = OCTAVE } = {}) {
  const capo = useAppStore((s) => s.capoFret);
  const { piano, opens } = player;
  const low = lowestC(piano, opens, capo, under);
  const frets = fretsFor(low, opens, capo);
  return {
    low,
    capo,
    at: (offset: number) => low + offset,
    /** The same, to be heard; a rest is nothing to hear. */
    tone: (n: Sound) => (n === null ? null : tone(low + n)),
    hold: piano ? ([low - under, low + over] as const) : frets,
    /** `flats`: the black keys, from C, with the name of the note above. */
    show: (notes: readonly number[], flats?: readonly number[]) =>
      placed(notes, piano ? null : opens, frets, spelled(flats)),
  };
}

/** The guitar is written an octave above where it sounds, unless the capo has moved the lesson up there. */
export function useEight(player: Player) {
  const { low } = useOctave(player);
  return !player.piano && low === 48;
}
