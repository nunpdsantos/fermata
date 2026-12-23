import { useState } from 'react';
import { FLATTED, pile } from './chords';
import { mod, tone } from '../music';
import { Actions, Instrument, Page, type StepProps } from './parts';
import { Score } from './Score';
import { useChords } from './useChords';
import { useEight, useOctave } from './useOctave';
import { useSlip } from './useSlip';
import { usePhrases } from './usePhrases';

export interface Round {
  ask: string;
  copy: string;
  /** There from the start. */
  given?: readonly number[];
  /** The notes to play, in any order. */
  want: readonly number[];
  /** What they make. */
  chord: readonly number[];
  won: string;
  wonCopy: string;
}
interface Props extends StepProps {
  label: string;
  rounds: readonly Round[];
  /** "Another chord". */
  more: string;
}
/** Notes played one by one until they make a chord; then it sounds. */
export function Stack({ player, done, label, rounds, more }: Props) {
  const say = usePhrases();
  const wrong = useSlip(FLATTED);
  const { ring, note } = useChords(player);
  const octave = useOctave(player, { over: 14 });
  const eight = useEight(player);
  const [round, setRound] = useState(0);
  const [found, setFound] = useState<readonly number[]>([]);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const { ask, copy, given = [], want, chord, won, wonCopy } = rounds[round];
  const finished = found.length === want.length;
  const over = round === rounds.length - 1;
  const missing = want.find((n) => !found.includes(n));
  const shown = !finished && misses > 2;
  const here = finished ? chord : given.length ? given : [...found].sort((a, b) => a - b);
  const sound = () =>
    ring(
      'all',
      chord.map((n) => tone(octave.at(n))),
    );
  function tap(key: number) {
    if (finished) return;
    const n = key - octave.low;
    // Pressed again: it is in already.
    if (found.includes(n)) return;
    const ok = want.includes(n);
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound([...found, n]);
    if (found.length + 1 < want.length) return;
    sound();
    if (over) done();
  }
  const slip = last && !last.ok && !finished;
  /** The note asked for that has the same name as the wrong one. */
  const twin = slip ? want.find((n) => !found.includes(n) && !mod(n - last.n)) : undefined;
  const lit = player.now.id === 'all' ? chord.map(octave.at) : [];
  return (
    <Page
      label={`${label} · ${round + 1} / ${rounds.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={finished ? won : ask}
      copy={finished ? wonCopy : slip ? wrong(last.n, twin) : copy}
      call={!finished}
      stage={
        <Instrument
          player={player}
          flats={FLATTED}
          hold={octave.hold}
          grip={octave.show([...here, ...(shown ? [missing!] : [])].map(octave.at), FLATTED)}
          target={shown ? octave.at(missing!) : undefined}
          lit={lit}
          mark={last && !finished ? { n: octave.at(last.n), sign: note(last.n), wrong: !last.ok } : undefined}
          onTap={tap}
        />
      }
    >
      <Score
        key={round}
        notes={[here.length ? pile(here) : { n: 0, hidden: true }]}
        look={() => (lit.length ? 'on' : finished ? 'have' : 'next')}
        eight={eight}
      />
      <Actions
        player={player}
        call={finished && !over}
        items={[
          finished && !over
            ? {
                id: 'more',
                label: more,
                run: () => {
                  player.stop();
                  setRound(round + 1);
                  setFound([]);
                  setLast(null);
                },
              }
            : { id: 'all', label: say.hear, off: !finished, run: sound },
        ]}
      />
    </Page>
  );
}
