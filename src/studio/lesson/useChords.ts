import type { PitchedNote } from '../../core/types/music';
import { fromSymbol, tone, type Voicing } from '../music';
import { useWords } from '../words';
import type { Card } from './cards';
import { FLATTED, KEYS, MINOR_KEY, onKeys, REACH, REACH_MINOR, strummed, type Place } from './chords';
import { useNames } from './useNames';
import { useOctave } from './useOctave';
import type { Player } from './usePlayer';

/** Chords as the learner's own instrument plays them, and what they are called; `dark`: those of A minor. */
export function useChords(player: Player, dark = false) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const note = useNames(FLATTED);
  const { piano } = player;
  const key = dark ? MINOR_KEY : KEYS[piano ? 'piano' : 'guitar'];
  /** "Am", or "Lám". */
  const name = (place: Place) => {
    const symbol = key.at[place];
    return noteName(fromSymbol(symbol).actual.root) + (symbol.match(/[m7]$/)?.[0] ?? '');
  };
  /** On the piano, its notes from the lowest up, as they are written; on the guitar, as songbooks draw it. */
  const shape = (place: Place): Voicing =>
    piano ? { notes: onKeys(place, dark).map(tone), stops: [] } : player.shape(key.at[place]);
  const major = w('major', 'maior', 'mayor');
  const minor = w('minor', 'menor', 'menor');
  /** Notes at the same moment, as they are written; `at` tells the first column of the staff. */
  const ring = (id: string, notes: readonly PitchedNote[], finished?: () => void) =>
    player.phrase(id, strummed([notes], [1], 1.6, { guitar: !piano }), finished);
  return {
    ...key,
    piano,
    octave,
    note,
    name,
    shape,
    /** What the instrument keeps in view. */
    hold: piano ? (dark ? REACH_MINOR : REACH) : undefined,
    major,
    minor,
    /** As songbooks write it, when that is not its name here already. */
    letters: (place: Place) => (name(place) === key.at[place] ? undefined : key.at[place]),
    dim: w('diminished', 'diminuto', 'disminuido'),
    mood: (dark: boolean) => (dark ? minor : major),
    ring,
    /** Every quiz about notes over one another. */
    hear: (card: Card, finished?: () => void) => {
      const { n, over = [] } = (card.shown ?? card.notes)[0];
      ring(
        'card',
        [n!, ...over.map((x) => x.n)].map((x) => tone(octave.at(x))),
        finished,
      );
    },
  };
}
