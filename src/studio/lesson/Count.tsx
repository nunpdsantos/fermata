import { useState } from 'react';
import { useWords } from '../words';
import { between, COUNTS, sizeOf } from './intervals';
import { Actions, Instrument, Page, type StepProps } from './parts';
import { Score } from './Score';
import { useIntervals } from './useIntervals';
import { useEight, useOctave } from './useOctave';
import { usePhrases } from './usePhrases';

/** From one note to another, played and counted: how many there are is what the distance is called. */
export function Count({ player, done }: StepProps) {
  const { w } = useWords();
  const say = usePhrases();
  const octave = useOctave(player);
  const eight = useEight(player);
  const { long, name, white } = useIntervals(player);
  const [round, setRound] = useState(0);
  const [found, setFound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const [from, to] = COUNTS[round];
  const line = between(COUNTS[round]);
  const finished = found === line.length;
  const over = round === COUNTS.length - 1;
  const want = finished ? undefined : octave.at(line[found]);
  const shown = misses > 2;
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
    if (found + 1 === line.length && over) done();
  }
  const slip = last && !last.ok;
  return (
    <Page
      label={w('Count', 'Conta', 'Cuenta') + ` · ${round + 1} / ${COUNTS.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={
        finished
          ? name(from) + w(' to ', ' a ', ' a ') + name(to) + ': ' + long(sizeOf([from, to]))
          : w('Play every note, ', 'Toca cada nota, de ', 'Toca cada nota, de ') +
            name(from) +
            w(' to ', ' a ', ' a ') +
            name(to)
      }
      copy={
        finished
          ? w('Both ends count.', 'As duas pontas contam.', 'Los dos extremos cuentan.')
          : slip
            ? w('That was ', 'Esse era o ', 'Ese era ') + name(last.n - octave.low) + '.'
            : !found && white
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          hold={octave.hold}
          grip={octave.show([...line.slice(0, found).map(octave.at), ...(shown && !finished ? [want!] : [])])}
          target={shown ? want : undefined}
          lit={at !== null ? [octave.at(line[at])] : []}
          mark={
            last && !finished ? { n: last.n, sign: name(last.n - octave.low), wrong: !last.ok } : undefined
          }
          onTap={tap}
        />
      }
    >
      <Score
        key={round}
        notes={line.map((n, i) => ({
          n,
          ...(i < found && { name: String(i + 1) }),
          ...(i >= found && i > 0 && i < line.length - 1 && { hidden: true }),
        }))}
        look={(i) => (i === at ? 'on' : i < found ? 'have' : i === found ? 'next' : undefined)}
        eight={eight}
        named
      />
      <Actions
        player={player}
        call={finished && !over}
        items={[
          finished && !over
            ? {
                id: 'more',
                label: say.two,
                run: () => {
                  player.stop();
                  setRound(round + 1);
                  setFound(0);
                  setLast(null);
                },
              }
            : {
                id: 'all',
                label: say.hear,
                off: !finished,
                run: () => player.line('all', line.map(octave.tone), { gap: 0.5, ring: 0.6 }),
              },
        ]}
      />
    </Page>
  );
}
