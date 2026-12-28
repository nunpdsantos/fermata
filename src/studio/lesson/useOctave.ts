import { spelled } from './spelling';
import { fretsFor, heldAt, lowestC, OCTAVE, placed, withOpens, type Span } from './highLow';
import { tone, type Voicing } from '../music';
import { useCapo } from './neck';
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
  const capo = useCapo();
  const { piano, opens } = player;
  const low = isLow(clef) && piano ? 48 : clef === 'grand' ? 60 : lowestC(piano, opens, capo, under);
  const frets = fretsFor(low, opens, capo, span, clef === 'grand');
  const show = (notes: readonly number[], flats?: readonly number[], once?: boolean) =>
    placed(notes, piano ? null : opens, frets, spelled(flats), once);
  return {
    low,
    capo,
    at: (offset: number) => low + offset,
    /** The same, to be heard; a rest is nothing to hear. */
    tone: (n: Sound) => (n === null ? null : tone(low + n)),
    hold: piano ? ([low - under, low + over] as const) : frets,
    /** `flats`: the black keys, from C, with the name of the note above. */
    show,
    /** Notes to find one's way from: on the guitar with every open string, which one goes by there. */
    guides: (notes: readonly number[]): Voicing =>
      piano || frets[0] > capo ? show(notes) : withOpens(show(notes), opens, capo),
    /** Notes that sound together, as one hand holds them: on the guitar one place for each, not all there are. */
    grip: (notes: readonly number[], flats?: readonly number[]): Voicing => {
      const stops = piano || notes.length < 2 ? undefined : heldAt(notes, opens, frets);
      return stops ? { notes: stops.map((s) => spelled(flats)(s.n)), stops } : show(notes, flats);
    },
  };
}

/** The guitar is written an octave above where it sounds, unless the capo has moved the lesson up there. */
export function useEight(player: Player) {
  const { low } = useOctave(player);
  return !player.piano && low === 48;
}
