import { useState } from 'react';
import { useWords } from '../words';
import { Actions, Instrument, Page, type StepProps } from './parts';
import type { Span } from './highLow';
import type { Clef } from './staff';
import { Score } from './Score';
import { write } from './spelling';
import { useNames } from './useNames';
import { useSlip } from './useSlip';
import { useStay } from './stay';
import { useEight, useOctave } from './useOctave';

interface Props extends StepProps {
  label: string;
  /** Half steps from the lesson's C. */
  notes: readonly number[];
  /** What helps to find each of them. */
  hints: readonly string[];
  flats?: readonly number[];
  span?: Span;
  clef?: Clef;
  won: string;
  wonCopy: string;
  /** "Hear all three". */
  hear: string;
  /** For whoever has never seen them: the key or fret is lit from the start. */
  point?: boolean;
}
/** New notes, one at a time: where each is written, its name, and where it is played. */
export function Meet({
  player,
  done,
  label,
  notes,
  hints,
  flats,
  span,
  clef,
  won,
  wonCopy,
  hear,
  point,
}: Props) {
  const { w } = useWords();
  const octave = useOctave(player, span, clef);
  const eight = useEight(player);
  const name = useNames(flats);
  const say = useSlip(flats);
  const [found, setFound] = useStay('meet ' + notes.join(), 0, notes.length);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const finished = found === notes.length;
  const want = finished ? undefined : octave.at(notes[found]);
  const shown = point || misses > 2;
  const { now } = player;
  const at = now.id === 'all' ? now.at : null;
  function tap(n: number) {
    player.stop();
    if (want === undefined) return;
    const ok = n === want;
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    if (found + 1 === notes.length) done();
  }
  const slip = last && !last.ok;
  const known = shown && want !== undefined ? [want] : [];
  return (
    <Page
      label={`${label} · ${found} / ${notes.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={
        finished
          ? won
          : w('This is ', 'Este é o ', 'Este es ') +
            name(notes[found]) +
            w('. Play it', '. Toca-o', '. Tócalo')
      }
      copy={finished ? wonCopy : slip ? say(last.n - octave.low, notes[found]) : hints[found]}
      call={!finished}
      stage={
        <Instrument
          player={player}
          flats={flats}
          hold={octave.hold}
          grip={octave.show([...notes.slice(0, found).map(octave.at), ...known], flats)}
          target={shown ? want : undefined}
          lit={at !== null ? [octave.at(notes[at])] : []}
          mark={
            last && !finished ? { n: last.n, sign: name(last.n - octave.low), wrong: !last.ok } : undefined
          }
          onTap={tap}
        />
      }
    >
      <Score
        // Each with its own sign: they are met one by one, not as a line.
        notes={notes.map((n, i) => ({
          ...write({ notes: [n], flats })[0],
          ...(i <= found ? { name: name(n) } : { hidden: true }),
        }))}
        look={(i) => (i === at ? 'on' : i < found ? 'have' : i === found ? 'next' : undefined)}
        eight={eight}
        clef={clef}
        named
      />
      <Actions
        player={player}
        items={[
          {
            id: 'all',
            label: hear,
            off: !finished,
            run: () => player.line('all', notes.map(octave.tone), { gap: 0.8, ring: 0.9 }),
          },
        ]}
      />
    </Page>
  );
}
