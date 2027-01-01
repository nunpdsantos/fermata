import { useContext, useRef, useState, type ReactNode } from 'react';
import { useMic } from '../../services/microphone/micSwitch';
import { useWords } from '../words';
import { Chart } from './Chart';
import { Circle } from './Circle';
import { Drum } from './Drum';
import { moveTo, type Span } from './highLow';
import { Bookmark, Slips } from './place';
import { Actions, Instrument, Page, STAGE, type Action, type StepProps } from './parts';
import {
  barAt,
  beatUnder,
  countedIn,
  exact,
  FEELS,
  GAP,
  lasting,
  starts,
  sung,
  together,
  told,
  type Score as Sounds,
  under,
  hushed,
} from './pulse';
import { later } from './chords';
import type { Card } from './cards';
import { isLong, layOut, type Look } from './layOut';
import { Score } from './Score';
import { flatsIn, spelled, write } from './spelling';
import {
  BAR,
  gridOf,
  toldIn,
  judgeTune,
  leadIn,
  lengthOf,
  PACES,
  type Played,
  type Reading,
  type Clef,
  type Sound,
  type Tune,
} from './staff';
import { useStay } from './stay';
import { ARROW } from './useHunt';
import { useNames } from './useNames';
import { useNearly } from './useNearly';
import { usePhrases } from './usePhrases';
import { useHelp } from './useHelp';
import { useEight, useOctave } from './useOctave';
import { useRounds } from './useRounds';
import { useSlip } from './useSlip';

/** The other voice on the same staff, as it is written there. */
const beside = (tune: Tune<Sound>) =>
  tune.other && { notes: write({ ...tune, ...tune.other, turns: undefined }), low: tune.other.low };
/** The other voice as it sounds, after so many beats, softer than the learner's own. */
const besides = ({ other }: Pick<Tune<Sound>, 'other'>, low: number, gap: number, lead = 0): Sounds[] =>
  other ? [later(sung(other, low, gap, 0.45), lead * gap)] : [];

/** Which finger plays each note of a line, by the note's place in it: under the staff, and on the key or the fret. */
export interface Fingers {
  under: readonly string[];
  /** On the guitar the hand on the neck has numbers, and the one that plucks its letters. */
  on?: readonly string[];
  /** Where on the neck, when that is not the place nearest the nut. */
  stops?: readonly { row: number; fret: number }[];
  /** Notes pressed together, from the first to the last: all of them are shown while any of them is to be played. */
  chords?: readonly (readonly [from: number, to: number])[];
}
/** The note to press now, in the one place its finger goes to; without fingers, wherever it is. */
const pressed = (
  octave: ReturnType<typeof useOctave>,
  n: number,
  i: number,
  flats?: readonly number[],
  fingers?: Fingers,
) => {
  const stop = fingers?.stops?.[i];
  return stop ? { notes: [spelled(flats)(n)], stops: [{ ...stop, n }] } : octave.show([n], flats, !!fingers);
};
/** The frets the hand is over, where the line says so. */
const inHand = (octave: ReturnType<typeof useOctave>, fingers?: Fingers) => {
  const frets = fingers?.stops?.map((s) => s.fret);
  return frets ? ([Math.min(...frets), Math.max(...frets)] as const) : octave.hold;
};
const fingerAt = (i: number, fingers?: Fingers) => (i < 0 ? undefined : (fingers?.on ?? fingers?.under)?.[i]);
/** The rest of a chord that is put down whole: where it is pressed, and by which finger. */
const heldWith = (
  octave: ReturnType<typeof useOctave>,
  notes: readonly Sound[],
  i: number,
  flats?: readonly number[],
  fingers?: Fingers,
) => {
  const chord = fingers?.chords?.find(([a, b]) => i >= a && i <= b);
  if (!chord) return undefined;
  const all = notes.slice(chord[0], chord[1] + 1).flatMap((n, k, those) => {
    if (n === null || those.indexOf(n) < k) return [];
    const at = octave.at(n);
    return [{ at, finger: fingerAt(chord[0] + k, fingers), shown: octave.show([at], flats, true) }];
  });
  return {
    guides: { notes: all.flatMap((x) => x.shown.notes), stops: all.flatMap((x) => x.shown.stops) },
    finger: (n: number) => all.find((x) => x.at === n)?.finger,
  };
};
const fingered = <T extends object>(notes: readonly T[], fingers?: Fingers) =>
  fingers ? notes.map((x, i) => ({ ...x, name: fingers.under[i]?.trim() || undefined })) : [...notes];

/** What the lessons on reading are made of: a tune to watch, a question about the staff, a line to read at your own pace, a line to read with the beat. */

interface QuizProps extends StepProps {
  label: string;
  ask?: string;
  /** What to do first, where "Listen: " and the question do not say it well. */
  first?: string;
  copy?: ReactNode;
  cards: readonly Card[];
  /** The notes sound when the answer is in, and when asked for: seconds apart, or beats. */
  hear: (card: Card, finished?: () => void) => void;
  /** The ear answers: the notes sound first. */
  byEar?: boolean;
  /** "Another note", "Two more". */
  more: string;
  named?: boolean;
  /** Answers that need the whole width stand one under another. */
  rows?: boolean;
  /** Answers of a word and something under it: smaller letters. */
  wordy?: boolean;
  /** "Help" is there for whoever wants it: notes to count from, or how the lengths are counted. */
  help?: boolean;
}
export function Quiz({
  player,
  done,
  label,
  ask,
  first,
  copy,
  cards,
  hear,
  byEar,
  more,
  named,
  rows,
  wordy,
  help: helps,
}: QuizProps) {
  const { w } = useWords();
  const { back } = usePhrases();
  const eight = useEight(player);
  const rounds = useRounds(cards.length);
  const [heard, setHeard] = useState(!byEar);
  const [answer, setAnswer] = useState<number | null>(null);
  const card = cards[rounds.at];
  const { options } = card;
  // Names that come with the answer have their room from the start.
  const hasNames = named || cards.some((c) => c.shown?.some((x) => x.name));
  const { last } = rounds;
  const answered = answer !== null;
  const right = answer === card.right;
  const { now } = player;
  const open = heard && !answered;
  const octave = useOctave(player, card.span, card.clef);
  const help = useHelp(octave, {
    notes: card.notes.flatMap(({ n, over = [] }) => [n, ...over.map((x) => x.n)]),
    clef: card.clef,
    rhythm: card.rhythm,
  });
  /** How the lengths are counted, under what is still being asked; the answer comes without. */
  const counts = !(answered && card.shown) ? help.counts : undefined;
  const notes = ((answered && card.shown) || card.notes).map((x, i) =>
    counts ? { ...x, name: counts[i] } : x,
  );
  /** A long word among three, or four of anything, with a ✓ before it: smaller letters. */
  const tight =
    !!options &&
    (wordy || options.length > 3 || (options.length > 2 && options.some((o) => String(o.label).length > 5)));
  const long = tight && (wordy || options.some((o) => String(o.label).length > 7));
  function pick(i: number) {
    if (!open) return;
    setAnswer(i);
    hear(card);
    if (rounds.answer(i === card.right)) done();
  }
  function look(i: number): Look | undefined {
    // While something is hidden the page may have fewer notes than what sounds.
    if (now.id === 'card' && now.at === i && notes.length === (card.shown ?? notes).length) return 'on';
    if (options || !answered) return undefined;
    return i === card.right ? 'right' : i === answer && !card.fits ? 'wrong' : undefined;
  }
  return (
    <Page
      label={`${label} · ${rounds.known} / ${cards.length}`}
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
              : (first ??
                w('Listen: ', 'Ouve: ', 'Escucha: ') +
                  (card.ask ?? ask ?? '').replace(/\p{L}/u, (c) => c.toLowerCase()))
      }
      copy={answered ? !right && (card.fits ? `${card.fits(answer)} ${back}` : back) : (help.copy ?? copy)}
      stage={
        card.sheet ? (
          card.sheet
        ) : card.circle ? (
          <Circle at={card.circle.at} center={answered ? card.circle.center : '?'} big />
        ) : card.chart ? (
          <Chart
            names={card.chart.names.map((name, i) =>
              answered || !card.chart!.hidden.includes(i) ? name : '?',
            )}
            look={look}
            label={card.chart.label}
            big
          />
        ) : (
          <Score
            key={rounds.round}
            notes={notes}
            look={look}
            eight={eight}
            named={hasNames || !!help.counts}
            guides={help.guides}
            size="big"
            bar={card.bar}
            meter={card.meter && (answered || !byEar)}
            signature={card.signature}
            unit={card.unit}
            groups={card.groups}
            clef={card.clef}
            changes={card.changes}
            // To the ear, the other voice would give it away.
            other={byEar && !answered ? undefined : card.other}
            pick={options ? undefined : pick}
            call={() => open}
          />
        )
      }
    >
      {options && (
        <div
          className="ft-choices"
          data-rows={rows || undefined}
          data-tight={(long ? 'long' : tight) || undefined}
          // Four long words stand two by two where the screen is narrow.
          data-four={(long && options.length > 3) || undefined}
          role="group"
          aria-label={w('Answers', 'Respostas', 'Respuestas')}
          // The picture comes after them in the page: whoever hears it is told of it first.
          aria-describedby={STAGE}
          style={
            rows || (long && options.length > 3)
              ? undefined
              : { gridTemplateColumns: `repeat(${options.length}, 1fr)` }
          }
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
                  rounds.go();
                  setAnswer(null);
                  if (!byEar) return;
                  setHeard(false);
                  hear(cards[rounds.then!], () => setHeard(true));
                },
              }
            : {
                id: 'card',
                label: w('Listen', 'Ouvir', 'Escuchar'),
                off: !byEar && !answered,
                run: () => hear(card, () => setHeard(true)),
              },
          ...(helps ? [help.action] : []),
          // What was missed can be heard once more before going on.
          ...(byEar && answered && !right && !last && !helps
            ? [
                {
                  id: 'card',
                  label: w('Listen again', 'Ouvir outra vez', 'Oír otra vez'),
                  run: () => hear(card),
                },
              ]
            : []),
        ]}
      />
    </Page>
  );
}

interface LineProps extends StepProps {
  label: string;
  /** "Play these 8 notes", unless there is something better to say. */
  ask?: string;
  copy?: ReactNode;
  /** The line as it is written: with `beats`, notes with their lengths. */
  notes: readonly Sound[];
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
  /** Every note is, as in the first tune: for whoever cannot read it yet. */
  guided?: boolean;
  /** The switch for that, instead of the help: in a song, whoever plays it chooses. */
  show?: Action;
  end?: boolean;
  gap?: number;
  bar?: number;
  meter?: boolean;
  flats?: readonly number[];
  signature?: number;
  /** How far it goes beyond an octave. */
  span?: Span;
  /** Written in another clef, or in one more from some note on. */
  clef?: Clef;
  turns?: Tune['turns'];
  /** Beats before the first whole bar. */
  up?: number;
  /** 6/8 and its like: as in a tune (staff.ts). */
  unit?: number;
  /** A song: heard whenever one likes, not only once it has been read, and its name (`copy`) stays on the screen. */
  known?: boolean;
  /** Another voice on the same staff (staff.ts): it is heard with this one. */
  other?: Tune['other'];
  /** Tied notes, another bar on the way, beats that go together, and how it is played (staff.ts). */
  ties?: Tune['ties'];
  changes?: Tune['changes'];
  groups?: Tune['groups'];
  short?: Tune['short'];
  slurs?: Tune['slurs'];
  levels?: Tune['levels'];
  fingers?: Fingers;
  /** To find out how it is read: without help, and nothing to hear. */
  alone?: boolean;
}
/** One line to play from the staff. It waits for each note, and passes over the rests. */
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
  guided,
  show,
  end,
  gap = GAP * 0.8,
  bar,
  meter,
  flats,
  signature,
  span,
  clef,
  turns,
  up = 0,
  unit,
  known,
  other,
  ties,
  changes,
  groups,
  short,
  slurs,
  levels,
  fingers,
  alone,
}: LineProps) {
  const { w } = useWords();
  /** A key signature names its black keys as well as writes them. */
  const named = flatsIn({ flats, signature });
  const called = useNames(named);
  const say = useSlip(named);
  const phrases = usePhrases();
  const plain = write({
    notes,
    beats,
    bar,
    flats,
    signature,
    turns,
    up,
    ties,
    changes,
    short,
    slurs,
    levels,
  });
  const written = fingered(plain, fingers);
  const octave = useOctave(player, span, clef);
  const eight = useEight(player);
  const help = useHelp(octave, { notes, clef, turns });
  const mark = useContext(Bookmark);
  const slipped = useContext(Slips);
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ n: number; ok: boolean; elsewhere?: boolean } | null>(null);
  /** Where the notes to play stand in the line, rests left out, and what is tied to the note before. */
  const spots = notes.flatMap((n, i) => (n === null || ties?.includes(i) ? [] : [i]));
  const tune = spots.map((i) => octave.at(notes[i]!));
  const [found, setFound] = useStay(
    'line ' + JSON.stringify([notes, beats]),
    lines.length > 1 ? mark.from : 0,
    tune.length,
  );
  const finished = found === tune.length;
  /** The note to play, as the line counts them; past its end once all are played. */
  const next = finished ? notes.length : spots[found];
  const want = finished ? undefined : tune[found];
  const { now } = player;
  const at = now.id === 'line' ? now.at : null;
  /** While it is heard nothing is asked for: what lights up then is what sounds. */
  const shown = at === null && want !== undefined && (guided || (misses > 2 && !alone) || (first && !found));
  const chord = shown ? heldWith(octave, notes, next, named, fingers) : undefined;
  /** Up or down one string without the hand that plucks: those notes come out softer. */
  const soft = player.piano
    ? undefined
    : slurs?.flatMap(([a, b]) => notes.flatMap((_, i) => (i > a && i <= b ? [i] : [])));
  const here = at ?? Math.min(next, notes.length - 1);
  const begins = lines.map((_, i) => lines.slice(0, i).reduce((a, b) => a + b, 0));
  const line = begins.filter((b) => b <= here).length - 1;
  /** What comes before the first whole bar of a line: every line of a song may begin with an upbeat. */
  const upTo = (first: number) => {
    const from = beats?.slice(0, first).reduce((a, b) => a + b, 0) ?? 0;
    return beats && exact(((up - from) % (bar ?? BAR)) + (bar ?? BAR)) % (bar ?? BAR);
  };
  /** One long line among them, and all of them stand where it does: the screen does not turn over between two lines. */
  const across = lines.some((_, i) =>
    isLong(layOut(written.slice(begins[i], begins[i] + lines[i]), 'plain', 'line', { bar, unit, clef })),
  );
  /** One line of it; a page read to its end is shown whole. */
  const score = (i: number, size?: 'whole') => {
    const from = begins[i];
    const now = at ?? (finished ? -1 : next);
    return (
      <Score
        key={i}
        notes={written.slice(from, from + lines[i])}
        look={(k) =>
          from + k === at ? 'on' : from + k < next ? 'have' : from + k === next ? 'next' : undefined
        }
        follow={now >= from && now < from + lines[i] ? now - from : undefined}
        eight={eight}
        named={!!fingers}
        end={end && i === lines.length - 1}
        size={size}
        bar={bar}
        meter={meter && (!i || size !== 'whole')}
        signature={signature}
        clef={clef}
        up={upTo(begins[i])}
        // Counted from the first note, which is why it goes with one line only.
        changes={changes}
        unit={unit}
        groups={groups}
        guides={size ? undefined : help.guides}
        other={other && beats && beside({ notes, beats, bar, flats, signature, other })}
        across={across}
      />
    );
  };
  function tap(n: number, elsewhere?: boolean) {
    player.stop();
    if (want === undefined) return;
    const ok = n === want && !elsewhere;
    // `Page` tells of the first miss in a row. The next ones count too: each of them to find a level, else another wrong note.
    if (!ok && misses && (alone || n !== last?.n)) slipped();
    setLast({ n, ok, elsewhere });
    setMisses(ok ? 0 : misses + 1);
    if (!ok) return;
    setFound(found + 1);
    // Left now, a page goes on from the line one is in.
    if (begins.some((b) => b > spots[found] && b <= spots[found + 1])) mark.keep(found + 1);
    if (found + 1 < tune.length) return;
    mark.keep(0);
    done();
  }
  const slip = last && !last.ok && want !== undefined ? last.n : null;
  const higher = slip !== null && want! > slip;
  const name = (n: number) => called(n - octave.low);
  const go = higher ? w('Higher', 'Mais agudo', 'Más agudo') : w('Lower', 'Mais grave', 'Más grave');
  const arrow = slip !== null ? ARROW[moveTo(slip, want!)] : '';
  return (
    <Page
      label={`${label} · ${found} / ${tune.length}`}
      verdict={finished ? 'right' : slip !== null && at === null ? 'wrong' : undefined}
      sign={slip !== null && way ? arrow : undefined}
      title={
        finished
          ? won
          : at !== null
            ? phrases.follow
            : slip !== null && way
              ? go
              : found && slip === null
                ? w('And the next', 'E a seguinte', 'Y la siguiente')
                : (ask ??
                  w('Play these ', 'Toca estas ', 'Toca estas ') +
                    tune.length +
                    w(' notes', ' notas', ' notas'))
      }
      copy={
        finished
          ? wonCopy
          : slip !== null
            ? last?.elsewhere
              ? w(
                  'The same note, but on another string.',
                  'A mesma nota, mas noutra corda.',
                  'La misma nota, pero en otra cuerda.',
                )
              : !way && say(slip - octave.low, want! - octave.low)
            : (help.copy ?? ((!found || known) && copy))
      }
      call={!finished}
      stage={
        finished && lines.length > 1 ? (
          <div className="ft-whole">{lines.map((_, i) => score(i, 'whole'))}</div>
        ) : (
          <Instrument
            player={player}
            flats={named}
            hold={inHand(octave, fingers)}
            grip={
              shown
                ? pressed(octave, want, next, named, fingers)
                : octave.show(finished ? tune : [], named, !!fingers)
            }
            target={shown ? want : undefined}
            finger={shown ? (chord?.finger ?? fingerAt(next, fingers)) : undefined}
            lit={at !== null && notes[at] !== null ? [octave.at(notes[at])] : []}
            guides={help.board ?? chord?.guides}
            mark={
              last && !finished
                ? {
                    n: last.n,
                    sign: slip !== null && way ? arrow : name(last.n),
                    wrong: !last.ok,
                    elsewhere: last.elsewhere,
                  }
                : undefined
            }
            strict={!!fingers?.stops}
            onTap={tap}
          />
        )
      }
    >
      {(!finished || lines.length === 1) && score(line)}
      {!alone && (
        <Actions
          player={player}
          items={[
            {
              id: 'line',
              label: w('Hear it', 'Ouvir', 'Oírla'),
              // Whoever asks for help may hear it too.
              off: !finished && !known && !(show ?? help.action).on,
              run: () =>
                (other || ties || short || levels || soft) && beats
                  ? player.phrase(
                      'line',
                      together(
                        sung({ notes, beats, ties, short, levels, soft }, octave.low, gap),
                        ...besides({ other }, octave.low, gap),
                      ),
                    )
                  : player.line('line', notes.map(octave.tone), timing ? { gap, beats: timing } : {}),
            },
            // While only up and down count, there is nothing to count from yet.
            ...(way ? [] : [show ?? help.action]),
          ]}
        />
      )}
    </Page>
  );
}

interface TimeProps extends StepProps {
  label: string;
  /** What to do; without it, how far to count and then play, or tap. */
  ask?: string;
  copy?: ReactNode;
  /** What to play: one line, or several, one after another. */
  tunes: readonly Tune<Sound>[];
  /** Only the lengths are asked for: a drum plays the notes. */
  drum?: boolean;
  /** Heard first and played back: it is seen once it has been tried. */
  echo?: boolean;
  /** Who plays along with a tune, after `lead` beats: for as long as it lasts, or the learner waits for the end. */
  band?: (gap: number, lead: number, tune: Tune<Sound>) => Sounds;
  /** For each of the tunes, when they are not all the same. */
  won: string | readonly string[];
  wonCopy?: ReactNode;
  /** For each of the tunes, when they are not all the same. */
  wonCopies?: readonly ReactNode[];
  /** "Another rhythm". */
  more?: string;
  end?: boolean;
  meter?: boolean;
  /** How far it goes beyond an octave. */
  span?: Span;
  /** Seconds to a beat, slower after each miss. */
  paces?: readonly number[];
  /** Every note is shown on the instrument as its turn comes: for whoever cannot read it yet. */
  guided?: boolean;
  /** Another way on after a miss, instead of the help: `i` is the first note that went wrong. */
  missed?: (i: number) => Action | undefined;
  /** To be read at first sight: what is said when it took more than once, and another page, which has not been seen. */
  unseen?: { won: string; other?: Action };
  fingers?: Fingers;
}
/** One line to play as it goes by: a bar to get ready, then a note each time its turn comes. */
export function InTime({
  player,
  done,
  label,
  ask,
  copy,
  tunes,
  drum,
  echo,
  band,
  won,
  wonCopy,
  wonCopies = [],
  more = '',
  end,
  meter,
  span,
  paces = PACES,
  guided,
  missed,
  unseen,
  fingers,
}: TimeProps) {
  const { w } = useWords();
  const nearly = useNearly();
  const say = usePhrases();
  const [round, setRound] = useState(0);
  const tune = tunes[round];
  const octave = useOctave(player, tune.span ?? span, tune.clef);
  const eight = useEight(player);
  const help = useHelp(octave, { ...tune, rhythm: tune, played: !drum });
  const played = useRef<(Played & { elsewhere?: boolean })[]>([]);
  const [read, setRead] = useState<Reading | null>(null);
  /** All the right notes with the beat, and so many of them not on the string that is asked for. */
  const [strays, setStrays] = useState(0);
  /** The notes that have come out so far, of this time through. */
  const [seen, see] = useState<readonly number[]>([]);
  const [over, setOver] = useState(false);
  const [misses, setMisses] = useState(0);
  const [gap, setGap] = useState(paces[0]);
  const { now } = player;
  const on = now.id === 'round';
  const at = on ? now.at : null;
  const listening = on && (at === null || at < 0);
  const good = over && !!read?.good;
  const last = round === tunes.length - 1;
  const { bar = BAR, unit } = tune;
  const from = starts(tune.beats);
  /** A real instrument answers through the microphone, which hears it only while the app is quiet. */
  const mic = useMic((s) => s.state.kind === 'on') && !drum;
  const [quiet, setQuiet] = useState(false);
  /** Before the learner comes in: the count, or the line to give back and, for the microphone, a bar for it to fade in. */
  const leadOf = (t: Tune<Sound>, hush = quiet) =>
    echo ? lengthOf(t) + (hush ? (t.bar ?? BAR) : 0) : leadIn(t);
  const tell = (t: Tune<Sound>, g: number, hush = quiet) => {
    const judged = (all: readonly Played[]) =>
      judgeTune(all, t, leadOf(t, hush) * g, g, drum ? 'rhythm' : 'notes');
    const heard = judged(played.current);
    const placed = played.current.some((p) => p.elsewhere)
      ? judged(played.current.map((p) => (p.elsewhere ? { ...p, n: NaN } : p)))
      : heard;
    const stray = heard.notes.filter((ok, i) => ok && !placed.notes[i]).length;
    // What went wrong is told of the notes first, and of the strings once those are right.
    const result = stray ? { ...heard, notes: placed.notes, good: heard.good && placed.good } : heard;
    setStrays(heard.good ? stray : 0);
    setRead(result);
    return result;
  };
  function start(to: number, tried: number) {
    const t = tunes[to];
    const pace = paces[Math.min(tried, paces.length - 1)] * FEELS[t.unit ?? 1].pace;
    const [beats, lead] = [lengthOf(t), leadOf(t, mic)];
    nearly.begin();
    setQuiet(mic);
    played.current = [];
    setRound(to);
    setMisses(tried);
    setRead(null);
    see([]);
    setOver(false);
    setGap(pace);
    const model = echo && sung(t, octave.low, pace);
    const others = band?.(pace, lead, t);
    const sounds = together(
      beatUnder(beats, lead, pace, t, toldIn(t)),
      ...besides(t, octave.low, pace, lead),
      ...(model ? [{ ...model, at: model.at.map(() => undefined) }] : []),
      ...(others ? [others] : []),
      // The band goes on by itself, as the last voice of a round does: the screen is told.
      ...(others && others.length > (lead + beats + 2) * pace ? [told(beats, (lead + beats) * pace)] : []),
    );
    player.phrase('round', mic ? hushed(sounds, lead * pace) : sounds, () => {
      setOver(true);
      if (!tell(t, pace, mic).good) setMisses(tried + 1);
      else if (to === tunes.length - 1) done();
    });
  }
  const strike = (i: number, seconds: number) => {
    const n = octave.tone(tune.notes[i]);
    if (n) player.strike(n, seconds, 0.75);
  };
  function hit(n: number, when: number, elsewhere?: boolean) {
    const t = (when - player.began()) / 1000;
    const early = !on || t < (leadOf(tune) - 0.5 * gridOf(tune)) * gap;
    if (!early) {
      played.current = [...played.current, { t, n: n - octave.low, elsewhere }];
      const result = tell(tune, gap);
      see((was) => [...new Set([...was, ...result.notes.flatMap((ok, i) => (ok ? [i] : []))])]);
      const beat = result.hits.at(-1)?.beat ?? 0;
      if (!drum) return;
      const i = from.filter((b) => b <= beat).length - 1;
      // In a rest the drum still answers, shortly.
      if (tune.notes[i] === null) strike(i - 1, 0.12);
      else strike(i, lasting(tune, i) * gap);
    } else {
      if (on) nearly.soon();
      if (drum) strike(0, 0.4);
    }
  }
  function look(i: number): Look | undefined {
    const how = read?.notes[i];
    // While it goes by, a note once seen green stays green: the account is at the end.
    if (on && seen.includes(i)) return 'right';
    if (how !== undefined) return how ? 'right' : 'wrong';
    if (over) return tune.notes[i] === null ? undefined : 'wrong';
    if (echo) return undefined;
    if (at !== null && at >= from[i] && at < exact(from[i] + tune.beats[i])) return 'on';
    return listening && !i ? 'next' : undefined;
  }
  /** While it goes by, the note whose turn it is; then the first that was missed. */
  const follow = over
    ? tune.notes.findIndex((_, i) => look(i) === 'wrong')
    : at === null
      ? -1
      : from.filter((b) => b <= at).length - 1;
  /** The next one to play, while its key is shown: none that has gone by. */
  const turn =
    guided && on
      ? tune.notes.findIndex(
          (n, i) =>
            n !== null &&
            !tune.ties?.includes(i) &&
            read?.notes[i] === undefined &&
            exact(from[i] + tune.beats[i]) > (at ?? 0),
        )
      : -1;
  const wanted = turn < 0 ? undefined : octave.at(tune.notes[turn]!);
  const chord = over ? undefined : heldWith(octave, tune.notes, Math.max(turn, 0), flatsIn(tune), fingers);
  /** What went wrong can be practised by itself, unless nothing was heard at all. */
  const mend = over && read && follow >= 0 ? missed?.(follow) : undefined;
  /** Good enough to go on, and still not all of it: how much was right. */
  const asked = tune.notes.flatMap((n, i) => (n === null || tune.ties?.includes(i) ? [] : [i]));
  const kept = asked.filter((i) => read?.notes[i]).length;
  /** Taps that no note asked for; through the microphone one note may be heard as two. */
  const extra = !drum && !mic && read ? read.hits.length - asked.length : 0;
  const nearlyAll = kept < asked.length ? say.some(kept, asked.length) : extra > 0 && say.extra(extra);
  /** What is counted: beats, or in 6/8 eighth notes. */
  const here = at === null ? null : barAt(at, tune);
  const count = here && Math.floor((at! - here.from) / countedIn(here.unit)) + 1;
  const notes =
    help.counts && !fingers
      ? write(tune).map((x, i) => ({ ...x, name: help.counts![i] }))
      : fingered(write(tune), fingers);
  const across = tunes.some((t) =>
    isLong(layOut(write(t), 'plain', 'line', { ...t, key: t.signature, meter })),
  );
  return (
    <Page
      label={tunes.length > 1 ? `${label} · ${round + 1} / ${tunes.length}` : label}
      verdict={over ? (good ? 'right' : 'wrong') : undefined}
      title={
        over ? (
          good ? (
            unseen && misses ? (
              unseen.won
            ) : typeof won === 'string' ? (
              won
            ) : (
              won[round]
            )
          ) : strays ? (
            say.strays(strays).title
          ) : !drum && read?.order ? (
            w(
              'Right notes. Now with the beat',
              'Notas certas. Agora no tempo',
              'Notas correctas. Ahora a tiempo',
            )
          ) : (
            nearly.say(read).title
          )
        ) : listening ? (
          <>
            {echo ? w('Listen', 'Ouve', 'Escucha') : w('Get ready', 'Prepara-te', 'Prepárate')}{' '}
            <span className="ft-lead" aria-hidden="true">
              {count}
            </span>
          </>
        ) : at !== null && at >= lengthOf(tune) ? (
          w('Now listen to the end', 'Agora ouve até ao fim', 'Ahora escucha hasta el final')
        ) : on ? (
          echo ? (
            w('Your turn!', 'Agora tu!', '¡Te toca!')
          ) : (
            <>
              {w('Play!', 'Toca!', '¡Toca!')}
              {/* The letters under the notes stay what the fingers do: the count is here. */}
              {fingers && help.counts && (
                <span className="ft-lead" aria-hidden="true">
                  {' '}
                  {count}
                </span>
              )}
            </>
          )
        ) : ask ? (
          ask
        ) : // A tune that begins between two counts comes in half way through the last of them; a bar and a part of one is counted out.
        (leadIn(tune) / countedIn(unit)) % 1 || (leadIn(tune) > bar && leadIn(tune) % bar) ? (
          say.between(leadIn(tune) / countedIn(unit), bar / countedIn(unit), drum)
        ) : !drum && leadIn(tune) > bar ? (
          say.bars
        ) : (
          say.count(leadIn(tune) / countedIn(unit), drum)
        )
      }
      copy={
        good
          ? nearlyAll || (wonCopies[round] ?? wonCopy)
          : !on &&
            (over
              ? strays
                ? say.strays(strays).why
                : !drum && read?.order
                  ? say.timed(kept, asked.length)
                  : nearly.say(read).why
              : (help.copy ?? (mic ? say.quiet : copy)))
      }
      call={on && !drum}
      stage={
        drum ? (
          <Drum call={on && !listening} hit={(when) => hit(0, when)}>
            {count ?? w('Tap', 'Bate', 'Toca')}
          </Drum>
        ) : (
          <Instrument
            player={player}
            flats={flatsIn(tune)}
            hold={inHand(octave, fingers)}
            grip={
              wanted === undefined ? octave.show([]) : pressed(octave, wanted, turn, flatsIn(tune), fingers)
            }
            target={wanted}
            finger={chord?.finger ?? fingerAt(turn, fingers)}
            lit={[]}
            guides={help.board ?? chord?.guides}
            strict={!!fingers?.stops}
            onTap={(n, elsewhere) => hit(n, performance.now(), elsewhere)}
          />
        )
      }
    >
      <Score
        key={round}
        notes={echo && !over ? [{ ...notes[0], n: notes[0].n ?? 0, hidden: true }] : notes}
        look={look}
        follow={follow < 0 ? undefined : follow}
        eight={eight}
        end={end}
        bar={bar}
        meter={meter}
        signature={tune.signature}
        unit={unit}
        groups={tune.groups}
        clef={tune.clef}
        up={tune.up}
        changes={tune.changes}
        named={!!help.counts || !!fingers}
        guides={help.guides}
        other={beside(tune)}
        across={across}
      />
      <Actions
        player={player}
        call={!good || !last}
        items={[
          good && !last
            ? { id: 'round', label: more, run: () => start(round + 1, 0) }
            : {
                id: 'round',
                label: !over
                  ? w('Start', 'Começar', 'Empezar')
                  : good || misses >= paces.length
                    ? w('Again', 'Outra vez', 'Otra vez')
                    : w('Again, slower', 'Outra vez, mais devagar', 'Otra vez, más despacio'),
                run: () => start(round, good ? 0 : misses),
              },
          // An echo is for the ear.
          ...(over && unseen?.other ? [unseen.other] : mend ? [mend] : echo ? [] : [help.action]),
        ]}
      />
    </Page>
  );
}

interface WatchProps extends StepProps {
  label: string;
  ask: string;
  copy?: ReactNode;
  /** What has been heard, in words. */
  won: string;
  wonCopy?: ReactNode;
  tune: Tune<Sound>;
  /** What stands under each note: how it is counted. */
  names?: readonly string[];
  /** A beat is heard under it. */
  beat?: boolean;
  gap?: number;
  meter?: boolean;
}
/** A tune to listen to while its notes light up, on the staff and on the instrument. */
export function Watch({
  player,
  done,
  label,
  ask,
  copy,
  won,
  wonCopy,
  tune,
  names,
  beat,
  gap = GAP,
  meter,
}: WatchProps) {
  const { w } = useWords();
  const octave = useOctave(player, tune.span, tune.clef);
  const eight = useEight(player);
  const [heard, setHeard] = useState(false);
  const { now } = player;
  const on = now.id === 'tune';
  const at = on ? now.at : null;
  const n = at === null ? null : tune.notes[at];
  const lit = n === null ? [] : [octave.at(n)];
  const finished = () => {
    setHeard(true);
    done();
  };
  return (
    <Page
      label={label}
      title={heard && !on ? won : ask}
      copy={heard && !on ? wonCopy : !heard && copy}
      stage={
        <Instrument player={player} hold={octave.hold} grip={octave.show(lit, flatsIn(tune))} lit={lit} />
      }
    >
      <Score
        notes={write(tune).map((x, i) => ({ ...x, name: names?.[i] }))}
        look={(i) => (i === at ? 'on' : undefined)}
        follow={at ?? undefined}
        eight={eight}
        named={!!names}
        bar={tune.bar}
        meter={meter}
        signature={tune.signature}
        unit={tune.unit}
        groups={tune.groups}
        clef={tune.clef}
        up={tune.up}
        changes={tune.changes}
        other={beside(tune)}
      />
      <Actions
        player={player}
        call={!heard}
        items={[
          {
            id: 'tune',
            label: heard
              ? w('Listen again', 'Ouvir outra vez', 'Escuchar otra vez')
              : w('Listen', 'Ouvir', 'Escuchar'),
            run: () => {
              const beats = under(lengthOf(tune), 0, gap, tune);
              const quiet = { ...beats, at: beats.notes.map(() => undefined) };
              const line = together(sung(tune, octave.low, gap), ...besides(tune, octave.low, gap));
              player.phrase('tune', beat ? together(line, quiet) : line, finished);
            },
          },
        ]}
      />
    </Page>
  );
}
