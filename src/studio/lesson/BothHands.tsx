import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { subscribeExternalNotes } from '../../services/externalNotes';
import { useMic } from '../../services/microphone/micSwitch';
import { useAppStore } from '../../state/store';
import { Board, type Mark } from '../Board';
import { tone, type Voicing } from '../music';
import { useWords } from '../words';
import {
  eventsRead,
  gridOf,
  barsOf,
  heardFrom,
  judgeDuet,
  leadOf,
  lengthOf,
  linesIn,
  momentsOf,
  pressesOf,
  reachOf,
  type Duet,
  type DuetRead,
  type HandRead,
  type Hand,
  type Tap,
  pedalled,
} from './duet';
import { placed, withOpens } from './highLow';
import type { Look } from './layOut';
import { Actions, Page, type Action, type StepProps } from './parts';
import { Bookmark, Slips } from './place';
import { barAt, beatUnder, countedIn, FEELS, GAP, hushed, starts, together } from './pulse';
import { later } from './chords';
import { Sheet } from './Sheet';
import { spelled } from './spelling';
import { PACES } from './staff';
import { usePlayedAlone, useStay } from './stay';
import { keyAt, stringsFor } from './strings';
import { useHandNames } from './useHandNames';
import { useHelp } from './useHelp';
import { useNames } from './useNames';
import { useNearly } from './useNearly';
import type { useOctave } from './useOctave';
import type { Player } from './usePlayer';
import { usePhrases } from './usePhrases';
import { useSlip } from './useSlip';

const BOTH: readonly Hand[] = ['right', 'left'];
/** A white key narrower than this asks for a keyboard for each hand, in pixels. */
const NARROW = 34;
const whites = (from: number, to: number) => {
  let count = 0;
  for (let n = from; n <= to; n++) if ([0, 2, 4, 5, 7, 9, 11].includes(((n % 12) + 12) % 12)) count++;
  return count;
};
/** The black keys that are written as flats somewhere in the piece. */
const flatsOf = ({ parts, signature = 0 }: Duet) => [
  ...new Set([
    ...(signature < 0 ? [10, 3, 8, 1, 6].slice(0, -signature) : []),
    ...parts.flatMap((p) =>
      p.events.flatMap((e) => e.notes.flatMap((x) => (x.flat ? [((x.n % 12) + 12) % 12] : []))),
    ),
  ]),
];
/** Where the piece lies on the learner's instrument. */
function usePlace(player: Player, duet: Duet) {
  const { piano, opens } = player;
  const low = piano ? 60 : 48;
  const [under, over] = reachOf(pressesOf(duet));
  const strings = useMemo(() => (piano ? null : stringsFor(duet, low, opens)), [piano, duet, low, opens]);
  const frets = [0, Math.max(4, ...(strings ? [...strings.values()].map((s) => s.fret) : []))] as const;
  const at = (offset: number) => low + offset;
  const flats = flatsOf(duet);
  const show: ReturnType<typeof useOctave>['show'] = (notes, _, once) =>
    placed(notes, piano ? null : opens, frets, spelled(flats), once);
  return {
    low,
    // The course has none (neck.ts).
    capo: 0,
    at,
    flats,
    tone: (n: number | null) => (n === null ? null : tone(low + n)),
    hold: piano ? ([low + under, low + over] as [number, number]) : (frets as unknown as [number, number]),
    show,
    grip: show,
    guides: (notes: readonly number[]) => (piano ? show(notes) : withOpens(show(notes), opens, 0)),
    /** What is played on a beat, each note on a string of its own; anything else, the nearest the nut. */
    strung: (notes: readonly number[], beat?: number): Voicing => {
      if (!strings) return show(notes);
      const { notes: names, stops } = show(notes, undefined, true);
      return {
        notes: names,
        stops: stops.map((s) => ({
          ...s,
          ...(beat !== undefined && strings.get(keyAt(beat, s.n - low))),
        })),
      };
    },
  };
}
interface KeysProps {
  player: Player;
  duet: Duet;
  hands: readonly Hand[];
  place: ReturnType<typeof usePlace>;
  targets?: readonly number[];
  marks?: readonly Mark[];
  lit?: readonly number[];
  /** The beat they are played on, which says whose each of them is, and on the guitar the string. */
  at?: number;
  guides?: ReturnType<typeof useHelp>['board'];
  /** `aside`: on the neck, not at the place that the finger shown for it is for. */
  tap: (n: number, aside?: boolean) => void;
}
/** The instrument: on the piano one long keyboard where it fits, and where it does not a keyboard for each hand, the right one above, as on the page. */
function Keys({
  player,
  duet,
  hands,
  place,
  targets = [],
  marks = [],
  lit = [],
  at,
  guides,
  tap,
}: KeysProps) {
  const names = useHandNames(player.piano);
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  /** The keyboard touched last, where each hand has its own: what goes wrong shows on that one. */
  const [touched, touch] = useState<Hand>('right');
  const played = useRef(tap);
  useEffect(() => {
    played.current = tap;
  });
  // Once, however many keyboards there are.
  useEffect(
    () =>
      subscribeExternalNotes(({ midi, on }) => {
        if (on && !document.querySelector('[role="dialog"]')) played.current(midi);
      }),
    [],
  );
  const holdOf = (of: readonly Hand[]): readonly [number, number] => {
    if (!player.piano) return place.hold;
    const [a, b] = reachOf(pressesOf(duet, of));
    return [place.at(a), place.at(b)];
  };
  const [from, to] = holdOf(hands);
  const presses = pressesOf(duet);
  const two = player.piano && hands.length > 1 && !!width && width / whites(from, to) < NARROW;
  const board = (of: readonly Hand[]) => {
    const [a, b] = holdOf(of);
    /** On a keyboard of its own a hand is asked for its own notes, not for the other's that are there too. */
    const mine = (n: number) => {
      if (!two) return true;
      const its = presses.filter((p) => p.at === at && place.at(p.n) === n);
      return its.length ? its.some((p) => p.hand === of[0]) : n >= a && n <= b && of[0] === touched;
    };
    const shown = targets.filter(mine);
    return (
      <Board
        bare
        hold={[a, b]}
        free={null}
        still
        grip={place.strung([...new Set([...shown, ...lit.filter(mine)])], at)}
        opens={player.opens}
        sounding={lit.filter(mine)}
        target={shown}
        mark={marks.filter((m) => mine(m.n))}
        named={spelled(place.flats)}
        canReveal
        guides={guides}
        finger={(n) => presses.find((p) => p.at === at && place.at(p.n) === n && of.includes(p.hand))?.finger}
        tap={(n, asked, _, stop) => {
          touch(of[0]);
          // Only where the page has a finger for it: a note alone may be played wherever it is.
          const told = presses.some((p) => p.at === at && place.at(p.n) === n && p.finger);
          const [its] = told && stop ? place.strung([n], at).stops : [];
          tap(n, !!its && !!stop && (its.row !== stop.row || its.fret !== stop.fret));
          if (asked) player.strike(tone(n), 0.8);
        }}
      />
    );
  };
  return (
    <div className="ft-keys" ref={ref} data-two={two || undefined}>
      {two
        ? BOTH.map((hand) => (
            <div key={hand} role="group" aria-label={names[hand]}>
              <p aria-hidden="true">{names[hand]}</p>
              {board([hand])}
            </div>
          ))
        : board(hands)}
    </div>
  );
}

export interface PieceProps extends StepProps {
  label: string;
  /** The piece, a line at a time. */
  lines: readonly Duet[];
  whole: Duet;
  won: string;
  wonCopy?: ReactNode;
  /** How many times slower than the course's own pace it goes. */
  slow?: number;
  copy?: ReactNode;
  /** Said once the first notes are found, for as long as it takes to read. */
  tip?: ReactNode;
}
/** So many moments of the piece. */
const TIP = 6;
const HEAR = 'line';
const WITH = 'with';
/** Each hand by itself and then the two, to be heard and seen: whose is what on the page. */
export function HearHands({
  player,
  done,
  label,
  whole,
  copy,
  about,
  won,
  wonCopy,
}: StepProps & {
  label: string;
  whole: Duet;
  copy: string;
  /** What is said of each while it sounds. */
  about: Record<Hand | 'both', string>;
  won: string;
  wonCopy: string;
}) {
  const place = usePlace(player, whole);
  const names = useHandNames(player.piano);
  const say = usePhrases();
  const all = ['right', 'left', 'both'] as const;
  const [heard, setHeard] = useState<readonly string[]>([]);
  const { now } = player;
  const on = all.find((x) => x === now.id);
  const at = on ? now.at : null;
  const next = all.find((x) => !heard.includes(x));
  const its = (hand: Hand) => !on || on === 'both' || on === hand;
  const last = whole.parts.map((p) => starts(p.events.map((e) => e.beats)));
  const presses = pressesOf(whole);
  const sounding = at === null ? [] : presses.filter((p) => its(p.hand) && p.at === at);
  return (
    <Page
      label={label}
      title={on ? names[on] : next ? say.press(names[next], !!heard.length) : won}
      copy={on ? about[on] : next ? copy : wonCopy}
      stage={
        <Keys
          player={player}
          duet={whole}
          hands={BOTH}
          place={place}
          lit={sounding.map((p) => place.at(p.n))}
          at={at ?? undefined}
          tap={() => undefined}
        />
      }
    >
      <Sheet
        duet={whole}
        look={(p, i) =>
          at !== null &&
          its(whole.parts[p].hand) &&
          whole.parts[p].events[i].notes.length &&
          last[p][i] <= at &&
          at < last[p][i] + whole.parts[p].events[i].beats
            ? 'on'
            : undefined
        }
        here={at === null ? undefined : { at, is: 'on' }}
        pale={on === 'right' ? 'left' : on === 'left' ? 'right' : undefined}
        eight={!player.piano}
        meter
      />
      <div
        className="ft-choices"
        data-tight
        role="group"
        aria-label={label}
        style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
      >
        {all.map((id) => (
          <button
            key={id}
            type="button"
            data-on={on === id || undefined}
            data-call={(id === next && !on) || undefined}
            onClick={() => {
              if (on === id) return player.stop();
              const loud = {
                ...(id !== 'left' && { right: 0.75 }),
                ...(id !== 'right' && { left: 0.6 }),
              };
              const finished = () => {
                if (heard.includes(id)) return;
                setHeard([...heard, id]);
                if (heard.length + 1 === all.length) done();
              };
              player.phrase(id, heardFrom(whole, place.low, GAP, loud), finished, barsOf(whole, GAP));
            }}
          >
            {names[id]}
          </button>
        ))}
      </div>
    </Page>
  );
}

/** Read at one's own pace, with one hand or with both: what goes together is pressed in any order, and the hand that is not asked for sounds softly under it. */
export function ReadHands({
  player,
  done,
  label,
  lines,
  whole,
  hands,
  guided,
  show,
  won,
  wonCopy,
  slow = 1,
  copy,
  name,
  tip,
  alone,
}: PieceProps & {
  /** What it is called: it stays on the screen while it is played. */
  name?: ReactNode;
  hands: readonly Hand[];
  guided?: boolean;
  /** The switch for that, instead of the help (reading.tsx). */
  show?: Action;
  /** To find out how it is read: without help, and nothing to hear. */
  alone?: boolean;
}) {
  const { w } = useWords();
  const names = useHandNames(player.piano);
  const place = usePlace(player, whole);
  const called = useNames(place.flats);
  const say = useSlip(place.flats);
  const phrases = usePhrases();
  const help = useHelp(place, {
    notes: whole.grand ? [0] : [0, 12],
    clef: whole.grand ? 'grand' : undefined,
  });
  /** Played on end: a note held from one line into the next is written so in both. */
  const written = useMemo(() => linesIn(lines), [lines]);
  const presses = pressesOf(whole, hands);
  const moments = momentsOf(presses);
  /** The two never sound at the same moment. */
  const inTurn = !presses.some(
    (p) => p.hand === 'left' && presses.some((q) => q.hand === 'right' && q.at === p.at),
  );
  const slipped = useContext(Slips);
  const mark = useContext(Bookmark);
  const begins = lines.map((_, i) => lines.slice(0, i).reduce((s, l) => s + lengthOf(l.parts[0].events), 0));
  // Left half-way, it goes on from the line it was left in.
  const [found, setFound] = useStay(
    'hands ' + JSON.stringify([hands, moments.map((m) => [m.at, m.notes])]),
    mark.from < moments.length ? mark.from : 0,
    moments.length,
  );
  /** Of the moment to play now, what has been pressed already. */
  const [got, setGot] = useState<readonly number[]>([]);
  const [misses, setMisses] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  /** The last one was right, but not on the string of the finger shown. */
  const [aside, setAside] = useState(false);
  const finished = found === moments.length;
  const moment = finished ? undefined : moments[found];
  const left = moment?.notes.filter((n) => !got.includes(n)) ?? [];
  const gap = GAP * 0.8 * slow * FEELS[whole.unit ?? 1].pace;
  const { now } = player;
  const hearing = now.id === HEAR && now.at !== null ? now.at : null;
  const here = hearing ?? moment?.at ?? moments.at(-1)!.at;
  const line = begins.filter((b) => b <= here).length - 1;
  const other = hands.length > 1 ? undefined : BOTH.find((h) => !hands.includes(h));
  const eight = !player.piano;
  /** While it is heard nothing is asked for: what lights up then is what sounds. */
  const shown = hearing === null && !!moment && (guided || (misses > 2 && !alone));
  function tap(n: number, elsewhere = false) {
    if (!moment) return player.stop();
    const its = n - place.low;
    setAside(elsewhere && left.includes(its));
    if (got.includes(its)) return;
    if (!left.includes(its)) {
      player.stop();
      // As in one line (reading.tsx): `Page` tells of the first miss in a row.
      if (wrong !== null && (alone || n !== wrong)) slipped();
      setWrong(n);
      return setMisses(misses + 1);
    }
    setWrong(null);
    // The help that found one note of a pair stays for the other.
    if (left.length > 1) return setGot([...got, its]);
    setMisses(0);
    setGot([]);
    setFound(found + 1);
    const next = moments[found + 1];
    if (!next) mark.keep(0);
    else if (begins.some((b) => b > moment.at && b <= next.at)) mark.keep(found + 1);
    // The other hand goes along until the next note asked for.
    if (other)
      player.phrase(
        WITH,
        heardFrom(whole, place.low, gap, { [other]: 0.4 }, moment.at, moments[found + 1]?.at),
      );
    else player.stop();
    if (found + 1 === moments.length) done();
  }
  /** A new bass on a held pedal: the one before would sound on under it. */
  const pedal = useMemo(
    () => (player.piano && hands.includes('left') ? pedalled(whole).slice(1) : []),
    [player.piano, hands, whole],
  );
  const near =
    wrong === null || !left.length
      ? undefined
      : left.reduce((a, b) => (Math.abs(b + place.low - wrong) < Math.abs(a + place.low - wrong) ? b : a));
  const status = eventsRead(
    presses,
    presses.map((p) => !moment || p.at < moment.at || (p.at === moment.at && got.includes(p.n)) || undefined),
  );
  /** Its parts, as they are counted in the whole. */
  const before = (part: number) =>
    lines.slice(0, line).reduce((sum, l) => sum + l.parts[part].events.length, 0);
  return (
    <Page
      label={`${label} · ${found} / ${moments.length}`}
      verdict={finished ? 'right' : wrong !== null && hearing === null ? 'wrong' : undefined}
      title={
        finished
          ? won
          : hearing !== null
            ? phrases.follow
            : wrong !== null || !found || got.length
              ? got.length
                ? left.length > 1
                  ? w('Now the others', 'Agora as outras', 'Ahora las otras')
                  : w('Now the other one', 'Agora a outra', 'Ahora la otra')
                : guided
                  ? w('Tap what is green', 'Toca o que está verde', 'Toca lo que está verde')
                  : hands.length > 1
                    ? inTurn
                      ? w('Take turns', 'Uma de cada vez', 'Una cada vez')
                      : player.piano
                        ? w('Both together', 'As duas juntas', 'Las dos juntas')
                        : w('Melody and bass at once', 'Melodia e baixo juntos', 'Melodía y bajo a la vez')
                    : names[hands[0]]
              : w('And the next', 'E a seguinte', 'Y la siguiente')
      }
      copy={
        finished
          ? wonCopy
          : wrong !== null && near !== undefined
            ? say(wrong - place.low, near)
            : aside
              ? w(
                  'Right, but the finger is for another string.',
                  'Certa, mas o dedo é para outra corda.',
                  'Correcta, pero el dedo es para otra cuerda.',
                )
              : (help.copy ??
                (moment && pedal.includes(moment.at)
                  ? w(
                      'New bass: pedal up, then down again.',
                      'Baixo novo: solta o pedal e volta a pisar.',
                      'Bajo nuevo: suelta el pedal y písalo otra vez.',
                    )
                  : found
                    ? (found <= TIP && tip) || name
                    : copy))
      }
      call={!finished}
      stage={
        <Keys
          player={player}
          duet={whole}
          hands={hands}
          place={place}
          targets={shown ? left.map(place.at) : []}
          at={hearing ?? moment?.at}
          lit={
            hearing === null
              ? []
              : pressesOf(whole)
                  .filter((p) => p.at === hearing)
                  .map((p) => place.at(p.n))
          }
          marks={[
            ...got.map((n) => ({ n: place.at(n), sign: called(n) })),
            ...(wrong === null ? [] : [{ n: wrong, sign: called(wrong - place.low), wrong: true }]),
          ]}
          guides={help.board}
          tap={tap}
        />
      }
    >
      <Sheet
        key={line}
        duet={written[line]}
        joined={lines.length > 1}
        look={(p, i) => (status(p, before(p) + i) ? 'have' : undefined)}
        here={
          hearing !== null || moment
            ? { at: here - begins[line], is: hearing !== null ? 'on' : 'next' }
            : undefined
        }
        pale={hearing === null ? other : undefined}
        eight={eight}
        meter
        end={line === lines.length - 1}
        guides={help.guides}
      />
      {!alone && (
        <Actions
          player={player}
          items={[
            {
              id: HEAR,
              label: w('Hear it', 'Ouvir', 'Oírla'),
              run: () =>
                player.phrase(
                  HEAR,
                  heardFrom(whole, place.low, gap, { right: 0.75, left: 0.55 }),
                  undefined,
                  barsOf(whole, gap),
                ),
            },
            show ?? help.action,
          ]}
        />
      )}
    </Page>
  );
}

/** With a mouse and nothing else two keys cannot be pressed at once. */
const oneAtATime = () =>
  (window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false) &&
  !navigator.maxTouchPoints &&
  !useAppStore.getState().midiKeyboard;
/** Both hands as the beat goes by, each judged by itself; or one of them, while the app plays the other. */
export function HandsInTime({
  player,
  done,
  label,
  whole,
  won,
  wonCopy,
  slow = 1,
  guided,
  missed,
  copy,
}: Omit<PieceProps, 'lines'> & {
  /** Every note is shown on the instrument as its turn comes. */
  guided?: boolean;
  /** Another way on after a miss: `at` is the beat of the first thing that went wrong. */
  missed?: (at: number) => Action | undefined;
}) {
  const { w } = useWords();
  const nearly = useNearly();
  const phrases = usePhrases();
  const place = usePlace(player, whole);
  const help = useHelp(place, {
    notes: whole.grand ? [0] : [0, 12],
    clef: whole.grand ? 'grand' : undefined,
  });
  /** Through the microphone one note is heard at a time, and only while the app is quiet. */
  const mic = useMic((s) => s.state.kind === 'on');
  /** The hands that have something to play: in one line by itself, one of them may only wait. */
  const busy = BOTH.filter((h) => pressesOf(whole, [h]).length);
  /** Those played in time by themselves, while the app played the other. */
  const [alone, setAlone] = usePlayedAlone(
    (player.piano ? 'piano ' : 'guitar ') + JSON.stringify(pressesOf(whole, BOTH).map((p) => [p.at, p.n])),
    busy,
  );
  const [mine, setMine] = useState<Hand | 'both'>(() =>
    oneAtATime() || mic ? (busy.find((h) => !alone.includes(h)) ?? busy[0]) : 'both',
  );
  const asked = mine === 'both' ? BOTH : [mine];
  const other = BOTH.find((h) => !asked.includes(h));
  /** One key, or one note, at a time: the two together cannot be asked for. */
  const single = oneAtATime() || mic;
  const presses = pressesOf(whole, asked);
  const [read, setRead] = useState<DuetRead | null>(null);
  const [over, setOver] = useState(false);
  const [misses, setMisses] = useState(0);
  const paces = PACES.map((p) => p * slow * FEELS[whole.unit ?? 1].pace);
  const [gap, setGap] = useState(paces[0]);
  const played = useRef<Tap[]>([]);
  const { bar = 4, up = 0, unit = 1 } = whole;
  const lead = leadOf(whole);
  const beats = Math.max(...whole.parts.map((p) => lengthOf(p.events)));
  const grid = gridOf(whole);
  const { now } = player;
  const on = now.id === 'round';
  const at = on ? now.at : null;
  const listening = on && (at === null || at < 0);
  const good = over && !!read?.good;
  const tell = (g: number) => {
    const result = judgeDuet(played.current, presses, lead * g, g, whole);
    setRead(result);
    return result;
  };
  function start(tried: number) {
    const pace = paces[Math.min(tried, paces.length - 1)];
    nearly.begin();
    played.current = [];
    setMisses(tried);
    setRead(null);
    setOver(false);
    setGap(pace);
    const beat = beatUnder(beats, lead, pace, whole, grid);
    const sounds = other
      ? together(beat, later(heardFrom(whole, place.low, pace, { [other]: 0.5 }), lead * pace))
      : beat;
    player.phrase('round', mic ? hushed(sounds, lead * pace) : sounds, () => {
      setOver(true);
      if (!tell(pace).good) setMisses(tried + 1);
      else if (mine === 'both') {
        setAlone(alone, true);
        done();
      } else {
        const now = alone.includes(mine) ? alone : [...alone, mine];
        const all = single && now.length === busy.length;
        setAlone(now, all);
        if (all) done();
      }
    });
  }
  function hit(n: number, when: number) {
    if (!on) return;
    const t = (when - player.began()) / 1000;
    if (t < (lead - 0.5 * grid) * gap) return nearly.soon();
    played.current = [...played.current, { t, n: n - place.low }];
    tell(gap);
  }
  const status = eventsRead(presses, read?.presses ?? []);
  function look(p: number, i: number): Look | undefined {
    const { notes } = whole.parts[p].events[i];
    if (whole.parts[p].hand === other || notes.every((x) => x.held)) return undefined;
    const how = status(p, i);
    return how === undefined ? (over ? 'wrong' : undefined) : how ? 'right' : 'wrong';
  }
  const first = over && !good ? presses.find((_, i) => !read?.presses[i])?.at : undefined;
  const mend = first !== undefined && read?.tried ? missed?.(first) : undefined;
  const count =
    at === null ? null : Math.floor((at - barAt(at, { bar, up, unit }).from) / countedIn(unit)) + 1;
  /** Good enough to go on, and still not all of it: how much was right. */
  const [kept, asks] = (read?.hands ?? []).reduce(([k, a], h) => [k + h.kept, a + h.asked], [0, 0]);
  const nearlyAll = kept < asks && phrases.some(kept, asks);
  /** The hands that did not come out, and what went wrong: with the one, or with the two together. */
  const off = over && read ? read.hands.filter((h) => !h.good) : [];
  const slip = nearly.say(read?.tried && off.length ? off.reduce(added) : null);
  /** What to play now, for whoever is shown it: from half way through the one before. */
  const turn = on
    ? momentsOf(presses)
        .filter((m) => m.at <= Math.max(0, (at ?? 0) + 0.5 * grid))
        .at(-1)
    : undefined;
  const short = player.piano
    ? {
        right: w('Right', 'Direita', 'Derecha'),
        both: w('Both', 'Ambas', 'Las dos'),
        left: w('Left', 'Esquerda', 'Izquierda'),
      }
    : {
        right: w('Fingers', 'Dedos', 'Dedos'),
        both: w('Both', 'Ambos', 'Los dos'),
        left: w('Thumb', 'Polegar', 'Pulgar'),
      };
  /** One of the two came out: what to play after it. Nothing, once that is all that can be asked for here. */
  const after =
    !good || !other || !busy.includes(other)
      ? undefined
      : !alone.includes(other)
        ? other
        : single
          ? undefined
          : 'both';
  const pick = (id: Hand | 'both') => {
    player.stop();
    setMine(id);
    setRead(null);
    setOver(false);
    setMisses(0);
  };
  const last = over ? first : at !== null && at >= 0 ? at : listening ? 0 : undefined;
  const hands = useHandNames(player.piano);
  return (
    <Page
      label={label}
      corner={
        <div className="ft-whose" role="group" aria-label={w('What you play', 'O que tocas', 'Lo que tocas')}>
          {(['right', 'both', 'left'] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={mine === id}
              disabled={id !== 'both' && !busy.includes(id)}
              onClick={() => pick(id)}
            >
              {short[id]}
            </button>
          ))}
        </div>
      }
      verdict={over ? (good ? 'right' : 'wrong') : undefined}
      title={
        over ? (
          good ? (
            after ? (
              w('One part, in time!', 'Uma parte, a tempo!', '¡Una parte, a tiempo!')
            ) : (
              won
            )
          ) : read?.order ? (
            w(
              'Right notes. Now with the beat',
              'Notas certas. Agora no tempo',
              'Notas correctas. Ahora a tiempo',
            )
          ) : (
            slip.title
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
        ) : (lead / countedIn(unit)) % 1 || (lead > bar && lead % bar) ? (
          phrases.between(lead / countedIn(unit), bar / countedIn(unit))
        ) : lead > bar ? (
          phrases.bars
        ) : (
          phrases.count(lead / countedIn(unit))
        )
      }
      copy={
        good
          ? after === 'both'
            ? w('Now the two together.', 'Agora as duas juntas.', 'Ahora las dos juntas.')
            : after
              ? single
                ? w('Now the other one.', 'Agora a outra.', 'Ahora la otra.')
                : w(
                    'Now the other, then the two.',
                    'Agora a outra, depois as duas.',
                    'Ahora la otra, luego las dos.',
                  )
              : nearlyAll || wonCopy
          : !on &&
            // What went wrong comes before what "Help" has to say.
            (!over
              ? (help.copy ??
                (!mic
                  ? copy
                  : mine === 'both'
                    ? w(
                        'The microphone hears one note at a time.',
                        'O microfone ouve uma nota de cada vez.',
                        'El micrófono oye una nota cada vez.',
                      )
                    : phrases.quiet))
              : read?.order
                ? phrases.timed(kept, asks)
                : off.length === 1
                  ? `${hands[off[0].hand]}: ${lower(slip.why)}`
                  : read?.tried && off.length > 1 && !off[0].cut
                    ? off
                        .map((h) => short[h.hand] + ': ' + h.kept + w(' of ', ' de ', ' de ') + h.asked)
                        .join(' · ')
                    : slip.why)
      }
      call={on}
      stage={
        <Keys
          player={player}
          duet={whole}
          hands={asked}
          place={place}
          targets={guided && turn !== undefined ? turn.notes.map(place.at) : []}
          at={turn?.at}
          guides={help.board}
          tap={(n) => hit(n, performance.now())}
        />
      }
    >
      <Sheet
        duet={whole}
        look={look}
        here={last === undefined ? undefined : { at: last, is: on && !listening ? 'on' : 'next' }}
        pale={other}
        eight={!player.piano}
        meter
        end
        guides={help.guides}
      />
      <Actions
        player={player}
        call={!good || !!after}
        items={[
          ...(after ? [{ id: 'after', sign: null, label: hands[after], run: () => pick(after) }] : []),
          {
            id: 'round',
            label: !over
              ? w('Start', 'Começar', 'Empezar')
              : good || misses >= paces.length
                ? w('Again', 'Outra vez', 'Otra vez')
                : w('Again, slower', 'Outra vez, mais devagar', 'Otra vez, más despacio'),
            run: () => start(good ? 0 : misses),
          },
          ...(after ? [] : [mend ?? help.action]),
        ]}
      />
    </Page>
  );
}
/** Two hands as one, for what is said of them together. */
const added = (a: HandRead, b: HandRead): HandRead => ({
  ...a,
  hits: [...a.hits, ...b.hits],
  kept: a.kept + b.kept,
  asked: a.asked + b.asked,
  other: (a.other ?? 0) + (b.other ?? 0),
  cut: a.cut ?? b.cut,
});
const lower = (why = '') => why.replace(/^\p{Lu}/u, (c) => c.toLowerCase());
