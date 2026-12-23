import { useRef, useState, type ReactNode } from 'react';
import { atMidi, mod, tone } from '../music';
import { useWords } from '../words';
import { Drum } from './Drum';
import { moveTo } from './highLow';
import { Actions, Instrument, Page, type StepProps } from './parts';
import { GAP, starts, ticks } from './pulse';
import type { Card } from './cards';
import type { Look } from './layOut';
import { Score } from './Score';
import { BAR, judgeTune, PACES, type Played, type Reading, type Tune } from './staff';
import { ARROW } from './useHunt';
import { useEight, useOctave } from './useOctave';

/** The three kinds of screen that Level 2 is made of: a question about the staff, a line to read at your own pace, a line to read with the beat. */

interface QuizProps extends StepProps {
  label: string;
  ask?: string;
  copy?: ReactNode;
  cards: readonly Card[];
  /** The notes sound when the answer is in, and when asked for: seconds apart, or beats. */
  hear: (card: Card, finished?: () => void) => void;
  /** The ear answers: the notes sound first. */
  byEar?: boolean;
  /** "Another note", "Two more". */
  more: string;
  named?: boolean;
}
export function Quiz({ player, done, label, ask, copy, cards, hear, byEar, more, named }: QuizProps) {
  const { w } = useWords();
  const eight = useEight(player);
  const [round, setRound] = useState(0);
  const [heard, setHeard] = useState(!byEar);
  const [answer, setAnswer] = useState<number | null>(null);
  const card = cards[round];
  const { options } = card;
  const last = round === cards.length - 1;
  const answered = answer !== null;
  const right = answer === card.right;
  const { now } = player;
  const open = heard && !answered;
  const notes = (answered && card.shown) || card.notes;
  function pick(i: number) {
    if (!open) return;
    setAnswer(i);
    hear(card);
    if (last) done();
  }
  function look(i: number): Look | undefined {
    if (now.id === 'card' && now.at === i) return 'on';
    if (options || !answered) return undefined;
    return i === card.right ? 'right' : i === answer ? 'wrong' : undefined;
  }
  return (
    <Page
      label={`${label} · ${round + 1} / ${cards.length}`}
      verdict={answered ? (right ? 'right' : 'wrong') : undefined}
      title={
        answered
          ? right
            ? card.yes
            : card.no
          : heard
            ? (card.ask ?? ask)
            : now.id === 'card'
              ? w('Listen', 'Ouve', 'Escucha')
              : w('Listen first', 'Primeiro ouve', 'Primero escucha')
      }
      copy={!answered && copy}
      stage={
        <Score
          key={round}
          notes={notes}
          look={look}
          eight={eight}
          named={named}
          size="big"
          pick={options ? undefined : pick}
          call={() => open}
        />
      }
    >
      {options && (
        <div
          className="ft-choices"
          role="group"
          aria-label={w('Answers', 'Respostas', 'Respuestas')}
          style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
        >
          {options.map((o, i) => (
            <button
              key={i}
              aria-label={o.said}
              data-call={open || undefined}
              data-verdict={answer === i ? (right ? 'right' : 'wrong') : undefined}
              data-answer={(answered && !right && i === card.right) || undefined}
              disabled={!open}
              onClick={() => pick(i)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <Actions
        player={player}
        call={(byEar && !heard) || (answered && !last)}
        items={[
          answered && !last
            ? {
                id: 'more',
                label: more,
                run: () => {
                  player.stop();
                  setRound(round + 1);
                  setAnswer(null);
                  if (!byEar) return;
                  setHeard(false);
                  hear(cards[round + 1], () => setHeard(true));
                },
              }
            : {
                id: 'card',
                label: w('Listen', 'Ouvir', 'Escuchar'),
                off: !byEar && !answered,
                run: () => hear(card, () => setHeard(true)),
              },
        ]}
      />
    </Page>
  );
}

interface LineProps extends StepProps {
  label: string;
  ask: string;
  copy?: ReactNode;
  /** The line as it is written: with `beats`, notes with their lengths. */
  notes: readonly number[];
  beats?: readonly number[];
  /** A whole page, by the number of notes in each line: the one being read is on screen. */
  lines?: readonly number[];
  /** How long the notes last when they are heard, if the staff does not say yet. */
  timing?: readonly number[];
  won: string;
  wonCopy?: ReactNode;
  /** After a wrong note: which way to go, instead of the name of what was played. */
  way?: boolean;
  /** The first note is shown on the instrument. */
  first?: boolean;
  end?: boolean;
  gap?: number;
}
/** One line to play from the staff. It waits for each note. */
export function ReadLine({
  player,
  done,
  label,
  ask,
  copy,
  notes,
  beats,
  lines = [notes.length],
  timing = beats,
  won,
  wonCopy,
  way,
  first,
  end,
  gap = GAP * 0.8,
}: LineProps) {
  const { w, noteName } = useWords();
  const octave = useOctave(player);
  const eight = useEight(player);
  const [found, setFound] = useState(0);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean } | null>(null);
  const tune = notes.map(octave.at);
  const finished = found === tune.length;
  const want = finished ? undefined : tune[found];
  const shown = want !== undefined && (misses > 2 || (first && !found));
  const { now } = player;
  const at = now.id === 'line' ? now.at : null;
  const here = at ?? Math.min(found, tune.length - 1);
  const begins = lines.map((_, i) => lines.slice(0, i).reduce((a, b) => a + b, 0));
  const line = begins.filter((b) => b <= here).length - 1;
  /** One line of it; a page read to its end is shown whole. */
  const score = (i: number, size?: 'whole') => {
    const from = begins[i];
    const now = at ?? (finished ? -1 : found);
    return (
      <Score
        key={i}
        notes={notes.slice(from, from + lines[i]).map((n, k) => ({ n, beats: beats?.[from + k] }))}
        look={(k) =>
          from + k === at ? 'on' : from + k < found ? 'have' : from + k === found ? 'next' : undefined
        }
        follow={now >= from && now < from + lines[i] ? now - from : undefined}
        eight={eight}
        end={end && i === lines.length - 1}
        size={size}
      />
    );
  };
  function tap(n: number) {
    player.stop();
    if (want === undefined) return;
    const ok = n === want;
    setLast({ n, ok });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    if (found + 1 === tune.length) done();
  }
  const slip = last && !last.ok && want !== undefined ? last.n : null;
  const higher = slip !== null && want! > slip;
  const name = (n: number) => noteName(atMidi(n));
  const go = higher ? w('Higher', 'Mais agudo', 'Más agudo') : w('Lower', 'Mais grave', 'Más grave');
  const arrow = slip !== null ? ARROW[moveTo(slip, want!)] : '';
  /** The right name in the wrong octave. */
  const twin = slip !== null && mod(slip - want!) === 0;
  return (
    <Page
      label={`${label} · ${found} / ${tune.length}`}
      verdict={finished ? 'right' : slip !== null ? 'wrong' : undefined}
      sign={slip !== null && way ? arrow : undefined}
      title={
        finished
          ? won
          : slip !== null && way
            ? go
            : found && slip === null
              ? w('And the next', 'E a seguinte', 'Y la siguiente')
              : ask
      }
      copy={
        finished
          ? wonCopy
          : slip !== null
            ? !way &&
              (twin
                ? w('That is another ', 'Esse é outro ', 'Ese es otro ') +
                  name(slip) +
                  (higher
                    ? w('. This one is higher.', '. Este é mais agudo.', '. Este es más agudo.')
                    : w('. This one is lower.', '. Este é mais grave.', '. Este es más grave.'))
                : w('That was ', 'Esse foi o ', 'Ese era ') + name(slip) + '.')
            : !found && copy
      }
      call={!finished}
      stage={
        finished && lines.length > 1 ? (
          <div className="ft-whole">{lines.map((_, i) => score(i, 'whole'))}</div>
        ) : (
          <Instrument
            player={player}
            hold={octave.hold}
            grip={octave.show(finished ? tune : shown ? [want] : [])}
            target={shown ? want : undefined}
            lit={at !== null ? [tune[at]] : []}
            mark={
              last && !finished
                ? { n: last.n, sign: slip !== null && way ? arrow : name(last.n), wrong: !last.ok }
                : undefined
            }
            onTap={tap}
          />
        )
      }
    >
      {(!finished || lines.length === 1) && score(line)}
      <Actions
        player={player}
        items={[
          {
            id: 'line',
            label: w('Hear it', 'Ouvir', 'Oírla'),
            off: !finished,
            run: () => player.line('line', tune.map(tone), timing ? { gap, beats: timing } : {}),
          },
        ]}
      />
    </Page>
  );
}

interface TimeProps extends StepProps {
  label: string;
  ask: string;
  copy?: ReactNode;
  tune: Tune;
  /** Only the lengths are asked for: a drum plays the notes. */
  drum?: boolean;
  won: string;
  wonCopy?: ReactNode;
  end?: boolean;
}
/** One line to play as it goes by: four beats to get ready, then a note each time its turn comes. */
export function InTime({ player, done, label, ask, copy, tune, drum, won, wonCopy, end }: TimeProps) {
  const { w } = useWords();
  const octave = useOctave(player);
  const eight = useEight(player);
  const played = useRef<Played[]>([]);
  const [read, setRead] = useState<Reading | null>(null);
  const [over, setOver] = useState(false);
  const [misses, setMisses] = useState(0);
  const { now } = player;
  const on = now.id === 'round';
  const at = on ? now.at : null;
  const listening = on && (at === null || at < 0);
  const good = over && !!read?.good;
  const [gap, setGap] = useState(PACES[0]);
  const from = starts(tune.beats);
  const length = from.at(-1)! + tune.beats.at(-1)!;
  const tell = (g: number) => {
    const times = Array.from({ length }, (_, i) => (i + BAR) * g);
    const result = judgeTune(played.current, tune, times, g, drum);
    setRead(result);
    return result;
  };
  function start() {
    const pace = PACES[Math.min(misses, PACES.length - 1)];
    played.current = [];
    setRead(null);
    setOver(false);
    setGap(pace);
    player.phrase('round', ticks(length, BAR, pace), () => {
      setOver(true);
      if (tell(pace).good) done();
      else setMisses((n) => n + 1);
    });
  }
  function hit(n: number, when: number) {
    const t = (when - player.began()) / 1000;
    const early = !on || t < (BAR - 0.5) * gap;
    if (!early) {
      played.current = [...played.current, { t, n: n - octave.low }];
      const beat = tell(gap).hits.at(-1)?.beat ?? 0;
      if (!drum) return;
      const i = from.filter((b) => b <= beat).length - 1;
      player.strike(tone(octave.at(tune.notes[i])), tune.beats[i] * gap, 0.75);
    } else if (drum) player.strike(tone(octave.at(tune.notes[0])), 0.4);
  }
  function look(i: number): Look | undefined {
    const how = read?.notes[i];
    if (how !== undefined) return how ? 'right' : 'wrong';
    if (over) return 'wrong';
    if (at !== null && at >= from[i] && at < from[i] + tune.beats[i]) return 'on';
    return listening && !i ? 'next' : undefined;
  }
  /** While it goes by, the note whose turn it is; then the first that was missed. */
  const follow = over
    ? tune.notes.findIndex((_, i) => look(i) === 'wrong')
    : at === null
      ? -1
      : from.filter((b) => b <= at).length - 1;
  const count = at === null ? null : ((((at + BAR) % BAR) + BAR) % BAR) + 1;
  return (
    <Page
      label={label}
      verdict={over ? (good ? 'right' : 'wrong') : undefined}
      title={
        over ? (
          good ? (
            won
          ) : read?.order ? (
            w(
              'Right notes. Now with the beat',
              'Notas certas. Agora no tempo',
              'Notas correctas. Ahora a tiempo',
            )
          ) : (
            w('Nearly. Once more', 'Quase. Mais uma vez', 'Casi. Otra vez')
          )
        ) : listening ? (
          <>
            {w('Get ready', 'Prepara-te', 'Prepárate')}{' '}
            <span className="ft-lead" aria-hidden="true">
              {count}
            </span>
          </>
        ) : on ? (
          w('Play!', 'Toca!', '¡Toca!')
        ) : (
          ask
        )
      }
      copy={good ? wonCopy : !on && !over && copy}
      call={on && !drum}
      stage={
        drum ? (
          <Drum call={on && !listening} hit={(when) => hit(0, when)}>
            {count ?? w('Tap', 'Bate', 'Toca')}
          </Drum>
        ) : (
          <Instrument
            player={player}
            hold={octave.hold}
            grip={octave.show([])}
            lit={[]}
            over
            onTap={(n) => hit(n, performance.now())}
          />
        )
      }
    >
      <Score
        notes={tune.notes.map((n, i) => ({ n, beats: tune.beats[i] }))}
        look={look}
        follow={follow < 0 ? undefined : follow}
        eight={eight}
        end={end}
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
