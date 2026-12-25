import { useWords } from '../words';
import { deal, type Card } from './cards';
import { FEELS, GAP, sung, together, under } from './pulse';
import { Rhythm } from './Rhythm';
import type { Which } from './keeping';
import { lengthOf, type Sound, type Tune } from './staff';
import { useOctave } from './useOctave';
import type { Player } from './usePlayer';

/** Rhythms as questions for the ear: a bar over its beat, and which of two it was. */
export function useRhythms(player: Player) {
  const { w } = useWords();
  const octave = useOctave(player);
  const hidden = { n: 4, hidden: true };
  /** A bar as it sounds, over its beat. */
  const play = (
    tune: Tune<Sound>,
    finished?: () => void,
    // Where the beat is a quarter note, or a dotted one, its own pace; the longer and the shorter ones by theirs.
    gap = GAP * 1.15 * (tune.unit === 1.5 ? 1 : FEELS[tune.unit ?? 1].pace),
  ) => {
    const beats = under(lengthOf(tune), 0, gap, tune);
    player.phrase(
      'card',
      together(sung(tune, octave.low, gap), { ...beats, at: beats.at.map(() => undefined) }),
      finished,
    );
  };
  const written = ({ notes, beats }: Tune<Sound>) => notes.map((n, i) => ({ n, beats: beats[i] }));
  const tuneOf = (card: Card): Tune<Sound> => {
    const notes = card.shown ?? card.notes;
    return {
      notes: notes.map((x) => x.n),
      beats: notes.map((x) => x.beats!),
      bar: card.bar,
      unit: card.unit,
    };
  };
  return {
    written,
    hidden,
    play,
    hear: (card: Card, finished?: () => void) => play(tuneOf(card), finished),
    which: (list: readonly Which[], runs: number) =>
      deal(list, runs, ({ from, right }) => ({
        notes: [hidden],
        shown: written(from[right]),
        options: from.map((tune, i) => ({
          label: <Rhythm tune={tune} />,
          said:
            w('Rhythm ', 'Ritmo ', 'Ritmo ') +
            (i + 1) +
            ': ' +
            tune.beats
              .map((b, k) => (tune.notes[k] === null ? w('rest ', 'pausa ', 'silencio ') : '') + b)
              .join(', '),
        })),
        right,
        bar: from[0].bar,
        unit: from[0].unit,
        yes: w('Yes, that one', 'Sim, foi esse', 'Sí, era ese'),
        no: w('No, the other one', 'Não, foi o outro', 'No, era el otro'),
      })),
  };
}
