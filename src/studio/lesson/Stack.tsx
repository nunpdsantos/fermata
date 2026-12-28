import { useState } from 'react';
import { pile } from './chords';
import { flatsOver, spelled } from './spelling';
import { mod, tone } from '../music';
import { useWords } from '../words';
import { Actions, Instrument, Page, type StepProps } from './parts';
import { Score } from './Score';
import { useChords } from './useChords';
import { useEight, useOctave } from './useOctave';
import { useNames } from './useNames';
import { useSlip } from './useSlip';
import type { Span } from './highLow';
import type { Clef } from './staff';
import { usePhrases } from './usePhrases';

export interface Round {
  ask: string;
  copy?: string;
  /** There from the start. */
  given?: readonly number[];
  /** The notes to play, in any order. */
  want: readonly number[];
  /** What they make. */
  chord: readonly number[];
  won: string;
  wonCopy: string;
  /** The black keys named after the note above, where the chord does not say it by itself. */
  flats?: readonly number[];
  /** It is read: all of it is on the staff from the start. */
  read?: boolean;
}
interface Props extends StepProps {
  label: string;
  rounds: readonly Round[];
  /** "Another chord". */
  more: string;
  /** What of the instrument is needed, from the lesson's C. */
  span?: Span;
  /** What it is written in, when that is not the treble clef. */
  clef?: Clef;
}
const UP_TO_D: Span = { over: 14 };
/** As the chords of a round are written: the one that is there, and the one it becomes. */
const flatsOf = ({ given = [], chord }: Round) =>
  [given, chord].flatMap((x) => (x.length > 1 ? flatsOver(x) : []));
/** Notes played one by one until they make a chord; then it sounds. */
export function Stack({ player, done, label, rounds, more: next, span = UP_TO_D, clef }: Props) {
  const { w } = useWords();
  const say = usePhrases();
  const eight = useEight(player);
  const [round, setRound] = useState(0);
  const { flats = flatsOf(rounds[round]) } = rounds[round];
  const wrong = useSlip(flats);
  const note = useNames(flats);
  const { ring } = useChords(player);
  const octave = useOctave(
    player,
    { ...span, chords: rounds.flatMap(({ given = [], chord }) => [given, chord]) },
    clef,
  );
  const [found, setFound] = useState<readonly number[]>([]);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const { ask, copy, given = [], want, chord, won, wonCopy, read } = rounds[round];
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
  /** What is there so far, where it stays when the chord is whole. */
  const seen = [...here, ...(shown ? [missing!] : [])];
  const inIt = seen.every((n) => chord.includes(n));
  const { stops } = octave.grip((inIt ? chord : here).map(octave.at), flats);
  /** Too close together for one hand on the strings: what lights up is where each note is. */
  const loose = !player.piano && finished && new Set(stops.map((s) => s.row)).size < stops.length;
  const held = stops.filter((s) => seen.map(octave.at).includes(s.n));
  const rest = seen.map(octave.at).filter((n) => !held.some((s) => s.n === n));
  const more = octave.show(rest, flats);
  return (
    <Page
      label={`${label} · ${round + 1} / ${rounds.length}`}
      verdict={finished ? 'right' : slip ? 'wrong' : undefined}
      title={finished ? won : ask}
      copy={
        finished
          ? wonCopy +
            (loose ? w(': notes, not a grip.', ': notas, não uma posição.', ': notas, no una postura.') : '')
          : slip
            ? wrong(last.n, twin)
            : copy
      }
      call={!finished}
      stage={
        <Instrument
          player={player}
          flats={flats}
          hold={octave.hold}
          grip={{
            notes: [...held.map((s) => spelled(flats)(s.n)), ...more.notes],
            stops: [...held, ...more.stops],
          }}
          target={shown ? octave.at(missing!) : undefined}
          lit={lit}
          mark={last && !finished ? { n: octave.at(last.n), sign: note(last.n), wrong: !last.ok } : undefined}
          onTap={tap}
        />
      }
    >
      <Score
        key={round}
        notes={[read ? pile(chord, flats) : here.length ? pile(here, flats) : { n: 0, hidden: true }]}
        look={() => (lit.length ? 'on' : finished ? 'have' : read ? undefined : 'next')}
        eight={eight}
        clef={clef}
      />
      <Actions
        player={player}
        call={finished && !over}
        items={[
          finished && !over
            ? {
                id: 'more',
                label: next,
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
