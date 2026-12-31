import { useState, type ReactNode } from 'react';
import { useWords } from '../words';
import { Actions, Instrument, Page, type StepProps } from './parts';
import type { Span } from './highLow';
import { Score } from './Score';
import { write } from './spelling';
import { useNames } from './useNames';
import { useSlip } from './useSlip';
import { useStay } from './stay';
import { useEight, useOctave } from './useOctave';

export interface Reaching {
  from: number;
  to: number;
  ask: string;
  /** What is said of this one, instead of the page's own copy. */
  copy?: string;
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
  span?: Span;
  /** Found by counting keys, or frets along one string, up or down: those on the way are counted out loud. */
  counted?: boolean;
  /** Something else to look at than the staff, by how many are found. */
  picture?: (found: number) => ReactNode;
  /** "Hear the scale". */
  hear: string;
}
/** Notes to find by how far they lie from the one before. */
export function Reach({
  player,
  done,
  label,
  copy,
  asks,
  flats,
  won,
  wonCopy,
  staff,
  span,
  counted,
  picture,
  hear,
}: Props) {
  const { w } = useWords();
  const octave = useOctave(player, {
    ...span,
    count: counted
      ? asks.map(({ from, to }) => [Math.min(from, to), Math.abs(to - from)] as const)
      : undefined,
  });
  const eight = useEight(player);
  const name = useNames(flats);
  const say = useSlip(flats);
  const [found, setFound] = useStay(
    'reach ' + JSON.stringify(asks.map((a) => [a.from, a.to])),
    0,
    asks.length,
  );
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean; step?: number } | null>(null);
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
    const step = (n - octave.at(ask.from)) * Math.sign(ask.to - ask.from);
    if (counted && step > 0 && step < Math.abs(ask.to - ask.from)) return setLast({ n, ok: true, step });
    const ok = n === octave.at(ask.to);
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    // The next one begins in another octave: what was played last is no longer where to count from.
    if (asks[found + 1] && asks[found + 1].from !== ask.to) setLast(null);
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
            ? say(last.n - octave.low, to)
            : last?.step
              ? w('That is ', 'Já contaste ', 'Llevas ') +
                last.step +
                w('. Keep going.', '. Continua.', '. Sigue.')
              : (ask?.copy ?? copy)
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          flats={flats}
          hold={octave.hold}
          // Counting up starts from one place: from another string the frets would run out. Down, an open string is where they do.
          grip={octave.show(board.map(octave.at), flats, counted && to > from)}
          target={shown && ask ? octave.at(ask.to) : undefined}
          lit={at !== null ? [octave.at(line[at])] : []}
          mark={
            last && !finished
              ? {
                  n: last.n,
                  sign: last.step ? String(last.step) : name(last.n - octave.low),
                  wrong: !last.ok,
                  step: !!last.step,
                }
              : undefined
          }
          onTap={tap}
        />
      }
    >
      {picture?.(found)}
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
