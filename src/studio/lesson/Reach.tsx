import { useState } from 'react';
import { useWords } from '../words';
import { Actions, Instrument, Page, type StepProps } from './parts';
import { Score } from './Score';
import { write } from './spelling';
import { useNames } from './useNames';
import { useEight, useOctave } from './useOctave';

export interface Reaching {
  from: number;
  to: number;
  ask: string;
}
interface Props extends StepProps {
  label: string;
  copy?: string;
  /** Each note is found from another one, which is shown. */
  asks: readonly Reaching[];
  flats?: readonly number[];
  won: string;
  wonCopy?: string;
  /** What is found is written down, one line from the first note on. */
  staff?: boolean;
  /** What of the instrument is needed, from the lesson's C. */
  span?: { under?: number; over?: number };
  /** "Hear the scale". */
  hear: string;
}
/** Notes to find by how far they lie from the one before. */
export function Reach({ player, done, label, copy, asks, flats, won, wonCopy, staff, span, hear }: Props) {
  const { w } = useWords();
  const octave = useOctave(player, span);
  const eight = useEight(player);
  const name = useNames(flats);
  const [found, setFound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const finished = found === asks.length;
  const ask = finished ? undefined : asks[found];
  const shown = misses > 2;
  const { now } = player;
  const at = now.id === 'reach' ? now.at : null;
  /** In one line, or each pair by itself. */
  const line = staff ? [asks[0].from, ...asks.map((a) => a.to)] : asks.flatMap((a) => [a.from, a.to]);
  function tap(n: number) {
    player.stop();
    if (!ask) return;
    // The note to start from may be heard again.
    if (n === octave.at(ask.from)) return setLast(null);
    const ok = n === octave.at(ask.to);
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    if (found + 1 === asks.length) done();
  }
  const slip = last && !last.ok;
  const { from, to } = ask ?? asks.at(-1)!;
  /** On the board: what has been found of the line, or this pair as far as it is known. */
  const known = staff ? line.slice(0, found + 1) : finished ? [from, to] : [from];
  const board = shown && ask ? [...known, to] : known;
  return (
    <Page
      label={`${label} · ${found} / ${asks.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={ask?.ask ?? won}
      copy={
        finished
          ? wonCopy
          : slip
            ? w('That was ', 'Esse foi o ', 'Ese era ') + name(last.n - octave.low) + '.'
            : copy
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          flats={flats}
          hold={octave.hold}
          grip={octave.show(board.map(octave.at), flats)}
          target={shown && ask ? octave.at(ask.to) : undefined}
          lit={at !== null ? [octave.at(line[at])] : []}
          mark={
            last && !finished ? { n: last.n, sign: name(last.n - octave.low), wrong: !last.ok } : undefined
          }
          onTap={tap}
        />
      }
    >
      {staff && (
        <Score
          notes={write({ notes: line, flats }).map((x, i) => ({
            ...x,
            ...(i <= found ? { name: name(line[i]) } : { hidden: true }),
          }))}
          look={(i) => (i === at ? 'on' : i < found ? 'have' : i === found && ask ? 'next' : undefined)}
          eight={eight}
          named
        />
      )}
      <Actions
        player={player}
        items={[
          {
            id: 'reach',
            label: hear,
            off: !finished,
            run: () => player.line('reach', line.map(octave.tone), { gap: staff ? 0.42 : 0.55, ring: 0.5 }),
          },
        ]}
      />
    </Page>
  );
}
