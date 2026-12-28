import { useWords } from '../words';
import { deal, type Card } from './cards';
import { GAP, heardAt, sung, together, under } from './pulse';
import { Rhythm } from './Rhythm';
import type { Which } from './keeping';
import { lengthOf, type Sound, type Tune } from './staff';
import { useOctave } from './useOctave';
import type { Player } from './usePlayer';
import { useStaffWords } from './useStaffWords';

/** Rhythms as questions for the ear: a bar over its beat, and which of two it was. */
export function useRhythms(player: Player) {
  const { w } = useWords();
  const { figure } = useStaffWords();
  const octave = useOctave(player);
  const hidden = { n: 4, hidden: true };
  /** A bar as it sounds, over its beat. */
  const play = (tune: Tune<Sound>, finished?: () => void, gap = GAP * 1.15 * heardAt(tune.unit)) => {
    const beats = under(lengthOf(tune), 0, gap, tune);
    player.phrase(
      'card',
      together(sung(tune, octave.low, gap), { ...beats, at: beats.at.map(() => undefined) }),
      finished,
    );
  };
  const written = ({ notes, beats, ties }: Tune<Sound>) =>
    notes.map((n, i) => ({ n, beats: beats[i], ...(ties?.includes(i) && { tie: true }) }));
  const tuneOf = (card: Card): Tune<Sound> => {
    const notes = card.shown ?? card.notes;
    return {
      notes: notes.map((x) => x.n),
      beats: notes.map((x) => x.beats!),
      bar: card.bar,
      unit: card.unit,
      groups: card.groups,
      changes: card.changes,
      ties: notes.flatMap((x, i) => (x.tie ? [i] : [])),
    };
  };
  const flat = (cell: readonly number[]) => cell.map((b) => ({ n: b < 0 ? null : 4, beats: Math.abs(b) }));
  return {
    written,
    hidden,
    play,
    /** Bars with one beat not shown: which of the `cells` was it? `said`: what each is called. */
    missing: (
      list: readonly { beats: readonly (readonly number[])[]; gap: number }[],
      cells: readonly (readonly number[])[],
      said: readonly string[],
      runs: number,
    ) =>
      deal(list, runs, ({ beats, gap }) => ({
        notes: beats.flatMap((cell, i) => (i === gap ? [{ n: 4, beats: 1, hidden: true }] : flat(cell))),
        shown: beats.flatMap(flat),
        options: cells.map((cell, i) => ({
          label: <Rhythm tune={{ notes: flat(cell).map((x) => x.n), beats: cell.map(Math.abs) }} />,
          said: said[i],
        })),
        right: cells.indexOf(beats[gap]),
        yes: w('Yes, that was it', 'Sim, era isso', 'Sí, era eso'),
        no: w('No, listen again', 'Não, ouve outra vez', 'No, escucha otra vez'),
      })),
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
              .map(
                (b, k) =>
                  (tune.notes[k] === null ? w('rest ', 'pausa ', 'silencio ') : '') +
                  (tune.ties?.includes(k) ? w('tied ', 'ligada ', 'ligada ') : '') +
                  figure(b),
              )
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
