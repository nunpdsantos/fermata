import { useAppStore } from '../../state/store';
import { spelled } from './spelling';
import { fretsFor, lowestC, OCTAVE, placed, type Span } from './highLow';
import { tone } from '../music';
import { isLow, type Clef, type Sound } from './staff';
import type { Player } from './usePlayer';

/**
 * The octave the lesson uses on the learner's own instrument, and how to show
 * it. `span`: what it needs in view, when that is not exactly the octave.
 * `clef`: the two low ones are read an octave below middle C; two staves have
 * middle C between them, on the guitar too.
 */
export function useOctave(player: Player, span: Span = {}, clef?: Clef) {
  const { under = 0, over = OCTAVE } = span;
  const capo = useAppStore((s) => s.capoFret);
  const { piano, opens } = player;
  const low = isLow(clef) && piano ? 48 : clef === 'grand' ? 60 : lowestC(piano, opens, capo, under);
  const frets = fretsFor(low, opens, capo, span, clef === 'grand');
  return {
    low,
    capo,
    at: (offset: number) => low + offset,
    /** The same, to be heard; a rest is nothing to hear. */
    tone: (n: Sound) => (n === null ? null : tone(low + n)),
    hold: piano ? ([low - under, low + over] as const) : frets,
    /** `flats`: the black keys, from C, with the name of the note above. */
    show: (notes: readonly number[], flats?: readonly number[], once?: boolean) =>
      placed(notes, piano ? null : opens, frets, spelled(flats), once),
  };
}

/** The guitar is written an octave above where it sounds, unless the capo has moved the lesson up there. */
export function useEight(player: Player) {
  const { low } = useOctave(player);
  return !player.piano && low === 48;
}
