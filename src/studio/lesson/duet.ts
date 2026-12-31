/**
 * Music for two hands, pure: how it is typed and written, what has to be
 * pressed when, and how close the playing came. duet.test.ts checks it. On the
 * piano each hand has a staff of its own; on the guitar the fingers have the
 * upper voice and the thumb the lower one, on the same staff.
 */
import type { TimedNote } from '../../core/services/audio';
import { mod, tone } from '../pitch';
import type { Sign } from './glyphs';
import type { Head, Written } from './layOut';
import { barAt, countedIn, cutIn, exact, LAGS, starts, type Judged, type Score } from './pulse';
import { signed } from './spelling';
import { BAR, LOOSE, stepOf, THIRD, toldIn, type Sound, type Tune } from './staff';

export type Hand = 'right' | 'left';
/** One note of a chord, from the lesson's C; `held`: it is the one before, going on. */
export interface Struck {
  n: number;
  flat?: boolean;
  held?: boolean;
  /** The finger for it (front/fingers.ts). */
  finger?: string;
}
/** What one hand has at the same time; nothing: a rest, and `silent` one that is not written. */
export interface Event {
  notes: readonly Struck[];
  /** The last of its line: what goes on into the next one. */
  on?: readonly number[];
  beats: number;
  silent?: boolean;
}
/** One voice; its stems have a way of their own where two share a staff. */
export interface Part {
  hand: Hand;
  stems?: 'up' | 'down';
  events: readonly Event[];
}
export interface Duet {
  parts: readonly Part[];
  /** The piano's two staves; else one, with a voice for each hand. */
  grand?: boolean;
  bar?: number;
  up?: number;
  unit?: number;
  signature?: number;
}

const LETTERS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const WHOLE = /(\(3)?(\[[^\]]+\]|[\^_]?[A-Ga-gxz][,']*-?)(\d*)(\/?)(\d*)(-?)/g;
const ONE = /([\^_]?)([A-Ga-g])([,']*)(-?)/g;
/**
 * A voice as ABC, the way the songbook has its tunes: C is the lesson's C, an
 * eighth note as it stands; [CEG]2 a chord, z a rest, x one that is not
 * written, - what goes on into the next. Every black key is written out.
 */
export function voice(abc: string): Event[] {
  const events: Event[] = [];
  let three = 0;
  /** What the event before hands over to this one. */
  let ties = new Set<number>();
  for (const [, triplet, what, times, half, by, all] of abc.matchAll(WHOLE)) {
    if (triplet) three = 3;
    const beats = three ? THIRD : Number(times || 1) / (half ? Number(by || 2) : 1) / 2;
    if (three) three--;
    const notes = [...what.matchAll(ONE)].map(([, sign, letter, marks, tie]) => {
      const n =
        LETTERS[letter.toUpperCase()] +
        (letter > 'Z' ? 12 : 0) -
        12 * (marks.startsWith(',') ? marks.length : -marks.length) +
        (sign === '^' ? 1 : sign ? -1 : 0);
      return { n, flat: sign === '_', on: !!(tie || all) };
    });
    events.push({
      beats,
      notes: notes.map(({ n, flat }) => ({
        n,
        ...(flat && { flat }),
        ...(ties.has(n) && { held: true }),
      })),
      ...(what.startsWith('x') && { silent: true }),
    });
    ties = new Set(notes.filter((x) => x.on).map((x) => x.n));
  }
  if (ties.size) events[events.length - 1] = { ...events.at(-1)!, on: [...ties] };
  return events;
}
/** A line of one voice as a hand plays it, so many half steps higher. */
export const played = (
  { notes, beats, ties }: Pick<Tune<Sound>, 'notes' | 'beats' | 'ties'>,
  by = 0,
): Event[] =>
  notes.map((n, i) => ({
    beats: beats[i],
    notes: n === null ? [] : [{ n: n + by, ...(ties?.includes(i) && { held: true }) }],
  }));
/** From one beat to another, both on a bar line: what begins there. */
export const between = (duet: Duet, from: number, to: number): Duet => ({
  ...duet,
  parts: duet.parts.map((part) => {
    const at = starts(part.events.map((e) => e.beats));
    return { ...part, events: part.events.filter((_, i) => at[i] >= from && at[i] < to) };
  }),
});
export const lengthOf = (events: readonly Event[]) => exact(events.reduce((sum, e) => sum + e.beats, 0));
/** A voice that says nothing for so long, a bar at a time. */
export function silence(beats: number, bar = BAR, up = 0): Event[] {
  const all: Event[] = [];
  for (let left = beats, next = up || bar; left > 0; next = bar) {
    const it = Math.min(left, next);
    all.push({ notes: [], beats: it, silent: true });
    left = exact(left - it);
  }
  return all;
}
const VOICES = ['right', 'right2', 'left', 'left2'] as const;
type Voices<T> = { right: T; left: T } & Partial<Record<(typeof VOICES)[number], T>>;
/** The voices of a line as ABC; a second one of the same hand is the lower of the two. */
export type Typed = Voices<string>;
export const typed = (line: Typed) =>
  Object.fromEntries(Object.entries(line).map(([v, abc]) => [v, voice(abc)])) as Voices<Event[]>;
/** On the guitar the hands are the fingers and the thumb. */
export type Way = 'piano' | 'guitar';
export type Measured = Pick<Duet, 'bar' | 'up' | 'unit' | 'signature'>;
/**
 * The lines of a piece, all with the same parts, the highest first: a voice
 * that a line does without is there and says nothing. Where two share a staff
 * each has its stems its own way.
 */
export function linesOf(
  lines: readonly Voices<readonly Event[]>[],
  way: Way,
  { up = 0, ...measured }: Measured = {},
): Duet[] {
  const used = VOICES.filter((v) => lines.some((l) => l[v]));
  const { bar = BAR } = measured;
  let from = 0;
  return lines.map((line) => {
    const long = lengthOf(line.right);
    const own = exact((((up - from) % bar) + bar) % bar);
    from = exact(from + long);
    const parts = used.map((v): Part => {
      const hand = v.startsWith('right') ? 'right' : 'left';
      const shared = way === 'guitar' || !!line[`${hand}2` as const];
      const low = v.endsWith('2') || (way === 'guitar' && hand === 'left');
      return {
        hand,
        ...(shared && { stems: low ? 'down' : 'up' }),
        events: line[v] ?? silence(long, bar, own),
      };
    });
    return {
      ...measured,
      ...(own && { up: own }),
      ...(way === 'piano' && { grand: true }),
      parts,
    };
  });
}
/** All the lines as one: the same one for the same lines, so that a sheet is laid out once and not at every key. */
export const wholeOf = (lines: readonly Duet[]): Duet => {
  const made = wholes.get(lines) ?? joined(lines);
  wholes.set(lines, made);
  return made;
};
const wholes = new WeakMap<readonly Duet[], Duet>();
const joined = (lines: readonly Duet[]): Duet => ({
  ...lines[0],
  parts: lines[0].parts.map(({ hand }, p) => {
    // Where a voice joins in on the way, its staff is shared from the beginning.
    const stems = lines.map((l) => l.parts[p].stems).find(Boolean);
    const events = lines.flatMap((l) => l.parts[p].events);
    return {
      hand,
      ...(stems && { stems }),
      // What is struck where a line is played alone goes on from the one before here.
      events: events.map((e, i) => {
        const { on = [] } = events[i - 1] ?? {};
        if (!on.length) return e;
        return { ...e, notes: e.notes.map((x) => (on.includes(x.n) ? { ...x, held: true } : x)) };
      }),
    };
  }),
});
/** The same lines as they are played in it: what goes on from the line before is held there, and not struck again. */
export function linesIn(lines: readonly Duet[]): readonly Duet[] {
  if (lines.length < 2) return lines;
  const whole = wholeOf(lines);
  return lines.map((line, i) => ({
    ...line,
    parts: line.parts.map((part, p) => {
      const from = lines.slice(0, i).reduce((sum, l) => sum + l.parts[p].events.length, 0);
      return { ...part, events: whole.parts[p].events.slice(from, from + part.events.length) };
    }),
  }));
}
export const beginnings = (part: Part) => starts(part.events.map((e) => e.beats));

/**
 * As it is written, part by part: a sign where neither the key signature nor
 * the bar says it already, for all the voices of a staff together.
 */
export function writeDuet({ parts, grand, bar = BAR, up = 0, signature = 0 }: Duet): Written[][] {
  const key = signed(signature);
  const usual = (step: number): Sign =>
    key.some((n) => (stepOf(n, signature < 0) - step) % 7 === 0) ? (signature < 0 ? '♭' : '♯') : '♮';
  const signs = new Map<Struck, Sign>();
  for (const hand of ['right', 'left'] as const) {
    if (!grand && hand === 'left') break;
    const all = parts
      .filter((p) => !grand || p.hand === hand)
      .flatMap((p) => {
        const at = beginnings(p);
        return p.events.flatMap((e, i) => e.notes.map((note) => ({ note, at: at[i] })));
      })
      .sort((a, b) => a.at - b.at);
    let said = new Map<number, Sign>();
    let now: number | undefined;
    for (const { note, at } of all) {
      const { from } = barAt(at, { bar, up });
      if (from !== now) said = new Map();
      now = from;
      if (note.held) continue;
      const black = ![0, 2, 4, 5, 7, 9, 11].includes(mod(note.n));
      const step = stepOf(note.n, note.flat);
      const is: Sign = black ? (note.flat ? '♭' : '♯') : '♮';
      if ((said.get(step) ?? usual(step)) !== is) signs.set(note, is);
      said.set(step, is);
    }
  }
  const head = (note: Struck): Head => ({
    n: note.n,
    ...(note.flat && { flat: true }),
    ...(signs.has(note) && { sign: signs.get(note)! }),
  });
  return parts.map((p) =>
    p.events.map(({ notes, beats, silent }) => {
      if (!notes.length) return { n: null, beats, ...(silent && { hidden: true }) };
      const [first, ...over] = notes;
      return {
        ...head(first),
        beats,
        ...(over.length && { over: over.map(head) }),
        ...(notes.every((x) => x.held) && { tie: true }),
      };
    }),
  );
}

/** One key to press, and where it is written: twice, if two voices meet on it. */
export interface Press {
  at: number;
  n: number;
  hand: Hand;
  finger?: string;
  where: readonly (readonly [part: number, event: number])[];
}
export function pressesOf({ parts }: Duet, hands: readonly Hand[] = ['right', 'left']): Press[] {
  const all = new Map<string, Press>();
  parts.forEach((part, p) => {
    if (!hands.includes(part.hand)) return;
    const at = beginnings(part);
    part.events.forEach((e, i) => {
      for (const { n, held, finger } of e.notes) {
        if (held) continue;
        const id = at[i] + '/' + n;
        const same = all.get(id);
        const by = same?.finger ?? finger;
        all.set(id, {
          at: at[i],
          n,
          hand: same?.hand ?? part.hand,
          ...(by && { finger: by }),
          where: [...(same?.where ?? []), [p, i]],
        });
      }
    });
  });
  return [...all.values()].sort((a, b) => a.at - b.at || a.n - b.n);
}
/** What is pressed together. */
export interface Moment {
  at: number;
  notes: readonly number[];
}
export function momentsOf(presses: readonly Press[]): Moment[] {
  const at = [...new Set(presses.map((p) => p.at))];
  return at.map((b) => ({
    at: b,
    notes: presses.filter((p) => p.at === b).map((p) => p.n),
  }));
}
/** The lowest and the highest note of some hands. */
export function reachOf(presses: readonly Press[]): readonly [number, number] {
  const all = presses.map((p) => p.n);
  return [Math.min(...all), Math.max(...all)];
}

/** How long the note goes on that is struck by an event of a part: with all that is tied to it. */
function lastingOf({ events }: Part, i: number, n: number) {
  let lasts = events[i].beats;
  for (let k = i + 1; events[k]?.notes.some((x) => x.n === n && x.held); k++) lasts += events[k].beats;
  return lasts;
}
/** Everything struck, by all the voices together, and until when it sounds: the earliest first, and then the lowest. */
export function soundingOf({ parts }: Duet): { at: number; n: number; until: number; finger?: string }[] {
  const all = new Map<string, { at: number; n: number; until: number; finger?: string }>();
  for (const part of parts) {
    const at = beginnings(part);
    part.events.forEach((e, i) => {
      for (const { n, held, finger } of e.notes) {
        if (held) continue;
        const until = exact(at[i] + lastingOf(part, i, n));
        const same = all.get(at[i] + '/' + n);
        const by = same?.finger ?? finger;
        all.set(at[i] + '/' + n, {
          at: at[i],
          n,
          until: Math.max(until, same?.until ?? 0),
          ...(by && { finger: by }),
        });
      }
    });
  }
  return [...all.values()].sort((a, b) => a.at - b.at || a.n - b.n);
}

/** The beats on which the left hand plays a bass it has to leave while it still sounds, to reach what stands more than a tenth above it. */
export function pedalled(duet: Duet): readonly number[] {
  const left = soundingOf({ ...duet, parts: duet.parts.filter((p) => p.hand === 'left') });
  return left
    .filter((a) => left.some((b) => b.n - a.n > 16 && b.at < a.until && b.until > a.at))
    .map((a) => a.at);
}
export const needsPedal = (duet: Duet) => pedalled(duet).length > 0;
/** How it sounds from one beat to another, each hand as loud as said; `at` is the beat, for the first note of each. */
export function heardFrom(
  { parts }: Duet,
  low: number,
  gap: number,
  loud: Partial<Record<Hand, number>>,
  from = 0,
  to = Infinity,
): Score {
  const all: { n: number; note: TimedNote; beat: number }[] = [];
  let end = 0;
  for (const part of parts) {
    const at = beginnings(part);
    end = Math.max(end, lengthOf(part.events));
    const volume = loud[part.hand];
    if (!volume) continue;
    part.events.forEach((e, i) => {
      if (at[i] < from || at[i] >= to) return;
      for (const { n, held } of e.notes) {
        if (held) continue;
        // Two voices that meet on one key press it once: for as long as the longer of them.
        const lasts = lastingOf(part, i, n);
        const twin = all.find((x) => x.beat === at[i] && x.n === n);
        if (twin) {
          twin.note.duration = Math.max(twin.note.duration, lasts * gap * 0.96);
          twin.note.volume = Math.max(twin.note.volume ?? 1, volume);
          continue;
        }
        all.push({
          n,
          note: {
            note: tone(low + n),
            at: (at[i] - from) * gap,
            duration: lasts * gap * 0.96,
            // A chord is several notes: each a little softer than one alone.
            volume: volume * (e.notes.length > 2 ? 0.8 : 1),
          },
          beat: at[i],
        });
      }
    });
  }
  all.sort((a, b) => a.note.at - b.note.at);
  const until = Math.min(end, to);
  return {
    notes: all.map((x) => x.note),
    at: all.map(({ beat }, i) => (i && all[i - 1].beat === beat ? undefined : beat)),
    length: (until - from) * gap,
  };
}

/** Its beat and its bars, in seconds: for a hand that plays it only to be heard. */
export const barsOf = ({ bar = BAR, up = 0 }: Pick<Duet, 'bar' | 'up'>, gap: number) => ({
  beat: gap,
  bar,
  from: up * gap,
});

/** The step on which every note of its voices is told (staff.ts). */
export const gridOf = ({ parts }: Duet) =>
  toldIn({ beats: parts.flatMap((p) => p.events.map((e) => e.beats)) });

export interface Tap {
  /** Seconds since the count began, and the note. */
  t: number;
  n: number;
}
export interface HandRead extends Judged {
  hand: Hand;
}
export interface DuetRead {
  /** For each key to press: in time, pressed wrong, or not at all. */
  presses: (boolean | undefined)[];
  hands: HandRead[];
  good: boolean;
  /** The right notes in the right order, whatever the beat. */
  order: boolean;
  /** Anything was played at all. */
  tried: boolean;
}
/**
 * Both hands against what is written, each judged by itself. `from` is when the
 * first beat came, `gap` how long a beat lasts, in seconds. The same delay on
 * every note is the machine's, not the learner's (pulse.ts).
 */
export function judgeDuet(
  played: readonly Tap[],
  presses: readonly Press[],
  from: number,
  gap: number,
  bars: Pick<Duet, 'bar' | 'up'> = {},
): DuetRead {
  const hands = [...new Set(presses.map((p) => p.hand))];
  /** Half way to the nearest note of the same hand is no longer this one: a quick run asks for more care than the long notes around it. */
  const near = presses.map((p) => {
    const others = presses.filter((q) => q.hand === p.hand && q.at !== p.at);
    return Math.min(LOOSE, ...others.map((q) => 0.45 * Math.abs(q.at - p.at)));
  });
  const beatOf = (t: number, lag: number) => (t - lag - from) / gap;
  /** Each tap finds the nearest key still to be pressed that is the same note. */
  const match = (lag: number) => {
    const met = new Map<number, { tap: number; off: number }>();
    played.forEach(({ t, n }, tap) => {
      const b = beatOf(t, lag);
      let best = -1;
      presses.forEach((p, i) => {
        if (p.n !== n || met.has(i) || Math.abs(b - p.at) > near[i]) return;
        if (best < 0 || Math.abs(b - p.at) < Math.abs(b - presses[best].at)) best = i;
      });
      if (best >= 0) met.set(best, { tap, off: b - presses[best].at });
    });
    return {
      lag,
      met,
      far: [...met.values()].reduce((sum, m) => sum + Math.abs(m.off), 0),
    };
  };
  const { lag, met } = LAGS.map(match).reduce((a, b) =>
    b.met.size > a.met.size || (b.met.size === a.met.size && b.far < a.far) ? b : a,
  );
  const status: (boolean | undefined)[] = presses.map((_, i) => (met.has(i) ? true : undefined));
  const used = new Set([...met.values()].map((m) => m.tap));
  /** The rest were pressed for something: whatever is nearest, in time first and then on the keys. */
  const astray = played.flatMap(({ t, n }, tap) => {
    if (used.has(tap) || !presses.length) return [];
    const b = beatOf(t, lag);
    const far = (p: Press) => Math.abs(b - p.at) + Math.abs(n - p.n) / 12;
    const i = presses.reduce((best, p, k) => (far(p) < far(presses[best]) ? k : best), 0);
    if (status[i] === undefined && Math.abs(b - presses[i].at) < 0.75) status[i] = false;
    return [
      {
        hand: presses[i].hand,
        beat: presses[i].at,
        off: b - presses[i].at,
        ok: false,
        other: Math.abs(b - presses[i].at) <= near[i],
      },
    ];
  });
  const each = hands.map((hand): HandRead => {
    const mine = presses.flatMap((p, i) => (p.hand === hand ? [i] : []));
    const hits = [
      ...mine.flatMap((i) => (met.has(i) ? [{ beat: presses[i].at, off: met.get(i)!.off, ok: true }] : [])),
      ...astray.filter((x) => x.hand === hand),
    ];
    const kept = mine.filter((i) => status[i]).length;
    const other = astray.filter((x) => x.hand === hand && x.other).length;
    // One in four may go wrong, but not in a bar or two.
    const spare = mine.length < 8 ? 0 : mine.length / 4;
    return {
      hand,
      hits,
      kept,
      asked: mine.length,
      ...(other && { other }),
      good: mine.length - kept <= spare && hits.length - kept <= spare,
      drift: 0,
    };
  });
  /** Well played, but for a stretch left out by both hands together: one of them may have a bar to itself. */
  const cut = each.every((h) => h.good)
    ? cutIn(
        [...new Set(presses.map((p) => p.at))],
        new Set(presses.filter((_, i) => status[i]).map((p) => p.at)),
        bars,
      )
    : undefined;
  const read = cut ? each.map((h) => ({ ...h, cut, good: false })) : each;
  const moments = momentsOf(presses);
  let next = 0;
  const order =
    played.length === presses.length &&
    moments.every(({ notes }) => {
      const mine = played.slice(next, (next += notes.length)).map((p) => p.n);
      return [...mine].sort((a, b) => a - b).join() === [...notes].sort((a, b) => a - b).join();
    });
  return {
    presses: status,
    hands: read,
    good: read.every((h) => h.good),
    order,
    tried: !!played.length,
  };
}
/** How each event of each part went: right if all its keys were. */
export function eventsRead(presses: readonly Press[], status: readonly (boolean | undefined)[]) {
  const all = new Map<string, (boolean | undefined)[]>();
  presses.forEach(({ where }, i) => {
    for (const [p, e] of where) {
      const id = p + '/' + e;
      all.set(id, [...(all.get(id) ?? []), status[i]]);
    }
  });
  return (part: number, event: number): boolean | undefined => {
    const its = all.get(part + '/' + event) ?? [];
    return its.includes(false) ? false : its.length && its.every((x) => x) ? true : undefined;
  };
}
/** Beats to count before it, as for a tune (staff.ts). */
export const leadOf = ({ bar = BAR, up = 0, unit }: Pick<Duet, 'bar' | 'up' | 'unit'>) =>
  bar - up + ((bar - up) / countedIn(unit) < 2 ? bar : 0);
