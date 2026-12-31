import { useState } from 'react';
import { midi } from '../music';
import { useWords } from '../words';
import { Chart } from './Chart';
import { later, moved, strummed, under, type Changes, type Place } from './chords';
import { Pads } from './Pads';
import { Instrument, Page, type StepProps } from './parts';
import { GAP, sung, together } from './pulse';
import { useStay } from './stay';
import { useChords } from './useChords';

interface Props extends StepProps {
  label: string;
  copy?: string;
  /** With a tune, each right chord takes it on by a bar. */
  line: Changes;
  pads: readonly Place[];
  /** The chords of A minor. */
  dark?: boolean;
  won: string;
  wonCopy?: string;
}
/** Chords to play from a chart, one press each, at the learner's own pace. */
export function PadLine({ player, done, label, copy, line, pads, won, wonCopy, dark }: Props) {
  const { w } = useWords();
  const { name, shape, hold, ring, octave, home, piano } = useChords(player, dark);
  const [found, setFound] = useStay('pads ' + line.chords.join(), 0, line.chords.length);
  const [wrong, setWrong] = useState<Place | null>(null);
  const { chords, beats, bar, row, rows } = line;
  const finished = found === chords.length;
  const { now } = player;
  const at = now.id === 'pad' ? found - 1 : null;
  /** The chord to play next; the last one when all are played. */
  const next = chords[Math.min(found, chords.length - 1)];
  const grip = shape(at === null || wrong ? next : chords[at]);
  function hit(chord: Place) {
    if (finished || chord !== next) {
      if (!finished) setWrong(chord);
      return ring('chord', shape(chord).notes);
    }
    setWrong(null);
    setFound(found + 1);
    const sounds = strummed([shape(chord).notes], [line.tune ? beats[found] : 2], GAP * 0.8, {
      guitar: !piano,
    });
    const tune = line.tune && sung(moved(under(line, found), home), octave.low + 12, GAP * 0.8, 0.7);
    player.phrase('pad', tune ? together(sounds, later(tune, 0)) : sounds);
    if (found + 1 === chords.length) done();
  }
  return (
    <Page
      label={`${label} · ${found} / ${chords.length}`}
      verdict={finished ? 'right' : wrong ? 'wrong' : undefined}
      title={finished ? won : w('Press ', 'Carrega em ', 'Pulsa ') + name(next)}
      copy={
        finished
          ? wonCopy
          : wrong
            ? w('That was ', 'Esse era o ', 'Ese era ') + name(wrong) + '.'
            : !found && copy
      }
      stage={
        <>
          <Instrument player={player} hold={hold} grip={grip} lit={at === null ? [] : grip.notes.map(midi)} />
          <Pads
            player={player}
            dark={dark}
            chords={pads}
            hit={hit}
            call={() => !finished}
            wrong={wrong ?? undefined}
            on={at === null ? undefined : chords[at]}
          />
        </>
      }
    >
      <Chart
        names={chords.map(name)}
        beats={beats}
        bar={bar}
        row={row}
        rows={rows}
        follow={found}
        look={(i) => (i === at ? 'on' : i < found ? 'have' : i === found ? 'next' : undefined)}
      />
    </Page>
  );
}
