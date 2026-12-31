import { useRef, useState } from 'react';
import { useWords } from '../words';
import { Chart } from './Chart';
import { later, moved, splitIn, type Changes, type Place } from './chords';
import type { Look } from './layOut';
import { Pads } from './Pads';
import { Actions, Page, type StepProps } from './parts';
import { starts, sung, ticks, together } from './pulse';
import { BAR, judgeTune, lengthOf, PACES, type Played, type Reading } from './staff';
import { useChords } from './useChords';
import { useNearly } from './useNearly';

interface Props extends StepProps {
  label: string;
  ask: string;
  copy?: string;
  line: Changes;
  pads: readonly Place[];
  /** The chords of A minor. */
  dark?: boolean;
  won: string;
  wonCopy?: string;
  /** The pad whose turn it is lights up, also at the first go. */
  guide?: boolean;
}
/** Chords to play from a chart as it goes by: a bar to get ready, then one press for each. */
export function PadTime({ player, done, label, ask, copy, line, pads, won, wonCopy, guide, dark }: Props) {
  const { w } = useWords();
  const nearly = useNearly();
  const { name, shape, octave, home } = useChords(player, dark);
  const played = useRef<Played[]>([]);
  const [read, setRead] = useState<Reading | null>(null);
  const [over, setOver] = useState(false);
  const [misses, setMisses] = useState(0);
  const [gap, setGap] = useState(PACES[0]);
  const { chords, beats, bar = BAR, row, rows, tune } = line;
  const asked = { notes: chords, beats, bar };
  const from = starts(beats);
  const lead = bar;
  const { now } = player;
  const on = now.id === 'round';
  const at = on ? now.at : null;
  const listening = on && (at === null || at < 0);
  const good = over && !!read?.good;
  /** The chord whose turn it is, or the first while the count goes on. */
  const turn = at === null || at < 0 ? 0 : from.filter((b) => b <= at).length - 1;
  const helped = on && !listening && (guide || misses > 0) && read?.notes[turn] === undefined;
  const tell = (g: number) => {
    const result = judgeTune(played.current, asked, lead * g, g, 'chords');
    setRead(result);
    return result;
  };
  function start() {
    const tried = good ? 0 : misses;
    const pace = PACES[Math.min(tried, PACES.length - 1)];
    nearly.begin();
    played.current = [];
    setMisses(tried);
    setRead(null);
    setOver(false);
    setGap(pace);
    const beat = ticks(lengthOf(asked), lead, pace, bar);
    const melody =
      tune && later(sung(moved(tune, home), octave.low + 12, pace, 0.7), (lead - (tune.up ?? 0)) * pace);
    player.phrase('round', melody ? together(beat, melody) : beat, () => {
      setOver(true);
      if (tell(pace).good) done();
      else setMisses(tried + 1);
    });
  }
  function hit(chord: Place, when: number) {
    const t = (when - player.began()) / 1000;
    const beat = t / gap - lead;
    // The chord rings until the next one is due.
    const until = from.find((b) => b > beat + 0.5) ?? lengthOf(asked);
    const early = !on || beat < -0.5;
    if (on && early) nearly.soon();
    player.strike(shape(chord).notes, early ? 0.6 : Math.max(0.3, (until - beat) * gap * 0.96), 0.55);
    if (early) return;
    played.current = [...played.current, { t, n: chord }];
    tell(gap);
  }
  function look(i: number): Look | undefined {
    const how = read?.notes[i];
    if (how !== undefined) return how ? 'right' : 'wrong';
    if (over) return 'wrong';
    if (at !== null && at >= 0 && i === turn) return 'on';
    return listening && !i ? 'next' : undefined;
  }
  /** "Once in every bar" is not all there is to it where a bar holds two chords. */
  const [first, second] = splitIn(beats, bar).map((i) => beats[i]);
  const twice = first
    ? w(
        `${bar} beats each; one bar has ${first} + ${second}.`,
        `${bar} tempos cada; um compasso tem ${first} + ${second}.`,
        `${bar} tiempos cada uno; un compás, ${first} + ${second}.`,
      )
    : undefined;
  const missed = chords.findIndex((_, i) => look(i) === 'wrong');
  const kept = chords.filter((_, i) => look(i) === 'right').length;
  /** Good enough to go on, and still not all of it: which one it was. */
  const almost =
    missed >= 0 &&
    `${kept}${w(' of ', ' de ', ' de ')}${chords.length}. ${w('Bar ', 'Compasso ', 'Compás ')}${
      Math.floor(from[missed] / bar) + 1
    }: ${name(chords[missed])}.`;
  const count = at === null ? null : (((Math.floor(at) % bar) + bar) % bar) + 1;
  return (
    <Page
      label={label}
      verdict={over ? (good ? 'right' : 'wrong') : undefined}
      title={
        over ? (
          good ? (
            almost ? (
              w('Nearly all, in time', 'Quase todos, a tempo', 'Casi todos, a tiempo')
            ) : (
              won
            )
          ) : (
            nearly.say(read, true).title
          )
        ) : listening ? (
          <>
            {w('Get ready', 'Prepara-te', 'Prepárate')}{' '}
            <span className="ft-lead" aria-hidden="true">
              {count}
            </span>
          </>
        ) : on ? (
          <>
            {w('Play!', 'Toca!', '¡Toca!')}{' '}
            <span className="ft-lead" aria-hidden="true">
              {count}
            </span>
          </>
        ) : (
          ask
        )
      }
      copy={good ? almost || wonCopy : !on && (over ? nearly.say(read, true).why : (copy ?? twice))}
      stage={
        <Pads
          player={player}
          dark={dark}
          chords={pads}
          hit={hit}
          call={(chord) => (helped ? chords[turn] === chord : on && !listening && !guide && !misses)}
          timed
        />
      }
    >
      <Chart
        names={chords.map(name)}
        beats={beats}
        bar={bar}
        row={row}
        rows={rows}
        follow={over ? Math.max(0, missed) : turn}
        look={look}
      />
      <Actions
        player={player}
        call={!good}
        items={[
          {
            id: 'round',
            label: !over
              ? w('Start', 'Começar', 'Empezar')
              : good || misses >= PACES.length
                ? w('Again', 'Outra vez', 'Otra vez')
                : w('Again, slower', 'Outra vez, mais devagar', 'Otra vez, más despacio'),
            run: start,
          },
        ]}
      />
    </Page>
  );
}
