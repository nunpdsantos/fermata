/**
 * Beats and taps, pure: what a beat sounds like, and how close a tap came to
 * it. levelOneFacts.test.ts checks every number the lessons on rhythm rely on.
 */
import type { TimedNote } from '../../core/services/audio';
import { tone } from '../pitch';
import type { Level } from './glyphs';

/** One beat in seconds: 92 a minute, a walking pace. */
export const GAP = 60 / 92;
/** "Twinkle, Twinkle, Little Star", two lines: six notes of one beat and one of two (highLow.ts says whose it is). */
export const TWINKLE: readonly number[] = [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0];
export const LINE: readonly number[] = [1, 1, 1, 1, 1, 1, 2];
/** The lessons on rhythm show no instrument: the tune stands on middle C. */
export const MIDDLE_C = 60;

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** Thirds and quarters of a beat add up to whole ones, whatever the computer's own rounding. */
export const exact = (beat: number) => Math.round(beat * 48) / 48;
/** The beat each note of a rhythm begins on. */
export const starts = (beats: readonly number[]) => beats.map((_, i) => exact(sum(beats.slice(0, i))));

export interface Score {
  notes: TimedNote[];
  /** The beat each note stands on, counted from the first after the lead-in; a tune's notes have none. */
  at: (number | undefined)[];
  length: number;
}
interface Pulse {
  beats: number;
  /** Beats to listen to first: −lead … −1. */
  lead?: number;
  gap?: number;
  /** The first of every so many is stronger. */
  group?: number;
  /** From this beat on nothing sounds: the learner goes on alone. */
  silent?: number;
  /** Quiet and low, to leave room for a tune: always so when one is given. */
  under?: boolean;
  /** Notes over the beat, from beat 0: half steps from middle C, and how many beats each lasts. */
  tune?: { notes: readonly number[]; beats: readonly number[] };
}
export function pulse({
  beats,
  lead = 0,
  gap = GAP,
  group,
  silent = beats,
  tune,
  under = !!tune,
}: Pulse): Score {
  const events: { note: TimedNote; at?: number }[] = [];
  const add = (n: number, time: number, duration: number, volume: number, at?: number) =>
    events.push({ note: { note: tone(n), at: time, duration, volume }, at });
  for (let i = 0 - lead; i < beats; i++) {
    const time = (i + lead) * gap;
    const strong = group && (i + lead) % group === 0;
    // A silent beat is handed over too, at no volume: the screen still needs to know when it comes.
    const heard = i < silent;
    if (under) add(strong ? 48 : 55, time, 0.3, strong ? 0.6 : 0.4, i);
    else if (!group) add(MIDDLE_C, time, 0.25, heard ? 0.65 : 0, i);
    else {
      add(strong ? MIDDLE_C : 67, time, 0.25, strong ? 0.8 : 0.35, i);
      if (strong) add(48, time, 0.4, 0.8);
    }
  }
  tune?.notes.forEach((n, i) => {
    const [from, lasts] = [starts(tune.beats)[i], tune.beats[i]];
    add(MIDDLE_C + n, (from + lead) * gap, lasts * gap * 0.96, 0.7);
  });
  // Nothing to hear: the end of the last beat, so that a tap on it still counts.
  add(MIDDLE_C, (beats + lead) * gap, 0.01, 0);
  events.sort((a, b) => a.note.at - b.note.at);
  return { notes: events.map((e) => e.note), at: events.map((e) => e.at), length: (beats + lead) * gap };
}
/** Another bar from some beat on, counted from the first note; what is felt in it, when that is not a quarter note. */
export interface Change {
  at: number;
  bar: number;
  unit?: number;
}
interface Bars {
  bar?: number;
  up?: number;
  unit?: number;
  changes?: readonly Change[];
  groups?: readonly number[];
}
/** The bar a beat stands in: where it began, how long it is, and what it is felt in. */
export function barAt(beat: number, { bar = 4, up = 0, unit = 1, changes = [] }: Bars) {
  const now = changes.filter((c) => c.at <= beat).at(-1) ?? { at: up, bar, unit };
  // A line without bars is one bar without an end.
  const past = Math.floor(exact(beat - now.at) / now.bar);
  return { from: exact(now.at + (past && past * now.bar)), bar: now.bar, unit: now.unit ?? 1 };
}
/**
 * Whether a stretch of it was left out, however well the rest went: the last
 * bar, or two in a row, with nothing right in them. `asked` are the beats on
 * which something was to be played, in order; a bar with nothing in it is no loss.
 */
export function cutIn(asked: readonly number[], right: ReadonlySet<number>, bars: Bars): Judged['cut'] {
  const all = new Map<number, boolean>();
  for (const beat of asked) {
    const { from } = barAt(beat, bars);
    all.set(from, all.get(from) || right.has(beat));
  }
  const met = [...all.values()];
  if (met.length < 3) return undefined;
  if (!met.at(-1)) return 'end';
  return met.some((was, i) => i && !was && !met[i - 1]) ? 'bars' : undefined;
}
/** Does a bar begin here, `b` beats after the first tick? A tune may begin `up` beats before its first whole bar. */
const barsAt = (lead: number, up: number, bar: number) => (b: number) => exact(b - lead - up) % bar === 0;
/** Does a group of beats begin here, where a bar is made of unequal ones: 3 and 2? */
const groupsAt = (lead: number, up: number, bar: number, groups: readonly number[]) => (b: number) =>
  starts(groups).includes(exact((((b - lead - up) % bar) + bar) % bar));
/** A dry tick on every beat, the first of each bar stronger: it leaves the notes to the learner. */
export function ticks(
  beats: number,
  lead: number,
  gap = GAP,
  bar = 4,
  up = 0,
  groups?: readonly number[],
): Score {
  const score = pulse({ beats, lead, gap });
  const first = barsAt(lead, up, bar);
  const felt = groups && groupsAt(lead, up, bar, groups);
  const notes = score.notes.map((n, i) => {
    const strong = first(i);
    const volume = strong ? 0.42 : !felt ? 0.28 : felt(i) ? 0.36 : 0.16;
    return { ...n, note: tone(strong ? 84 : 79), duration: 0.12, volume: n.volume && volume };
  });
  return { ...score, notes };
}
/**
 * What a bar is felt in when that is not a quarter note, always counted in
 * quarter notes, as every rhythm here: 1.5 in 6/8, 3 in 6/4, 2 in 2/2, ½ in 3/8.
 * `counts`: what is counted aloud; `pace`: how long a quarter note then lasts,
 * of a beat, so that what is felt goes along at about a beat's pace.
 */
export const FEELS: Record<number, { counts: number; pace: number }> = {
  1: { counts: 1, pace: 1 },
  1.5: { counts: 0.5, pace: 0.8 },
  2: { counts: 2, pace: 0.62 },
  3: { counts: 1, pace: 0.55 },
  0.5: { counts: 0.5, pace: 1.5 },
};
export const countedIn = (unit = 1) => FEELS[unit].counts;
/** How much faster or slower a rhythm is heard: by its own beat, where that is not a quarter note, dotted or not. */
export const heardAt = (unit = 1) => (unit === 1.5 ? 1 : FEELS[unit].pace);
/** The parts of a beat that tick softly between two beats. */
const PARTS: Record<number, number> = { 1.5: 0.5, 2: 1, 3: 1, 0.5: 0.5 };
/** Six eighth notes to a bar, felt as two: a tick on each, the first of every three stronger. Other bars the same way, by their own `unit`. */
export function sixes(
  beats: number,
  lead: number,
  gap = GAP,
  bar = 3,
  up = 0,
  unit = 1.5,
  groups?: readonly number[],
): Score {
  const part = PARTS[unit];
  const all = Array.from({ length: Math.round((beats + lead) / part) }, (_, i) => i * part);
  const bars = barsAt(lead, up, bar);
  const felt = groups ? groupsAt(lead, up, bar, groups) : barsAt(lead, up, unit);
  return {
    notes: [
      ...all.map((b) => {
        const [first, strong] = [bars(b), felt(b)];
        return {
          note: tone(first ? 84 : 79),
          at: b * gap,
          duration: 0.12,
          volume: first ? 0.42 : strong ? 0.32 : 0.12,
        };
      }),
      { note: tone(79), at: (beats + lead) * gap, duration: 0.01, volume: 0 },
    ],
    at: [...all.map((b) => b - lead), beats],
    length: (beats + lead) * gap,
  };
}
/** What is heard under a rhythm while it goes by: a tick on every beat, or in 6/8 on every eighth note; where the bar changes, by the bar that has begun. */
export function under(beats: number, lead: number, gap: number, tune: Bars): Score {
  const { bar, unit, up, changes = [], groups } = tune;
  if (!changes.length)
    return unit && unit !== 1
      ? sixes(beats, lead, gap, bar, up, unit, groups)
      : ticks(beats, lead, gap, bar, up, groups);
  const cuts = [0, ...changes.map((c) => c.at), beats];
  const parts = [{ bar, unit, up }, ...changes].map((its, i) => {
    const part = under(cuts[i + 1] - cuts[i], i ? 0 : lead, gap, { ...its, up: i ? 0 : up });
    // What ends a stretch of it, and is not heard, is where the next begins.
    const until = i === changes.length ? part.notes.length : -1;
    const by = i ? (cuts[i] + lead) * gap : 0;
    return {
      notes: part.notes.slice(0, until).map((n) => ({ ...n, at: n.at + by })),
      at: part.at.slice(0, until).map((b) => (b === undefined ? b : exact(b + cuts[i]))),
      length: part.length + by,
    };
  });
  return together(...parts);
}
/** Several things at once, in the order they come. */
export function together(...scores: readonly Score[]): Score {
  const events = scores.flatMap((s) => s.notes.map((note, i) => ({ note, at: s.at[i] })));
  events.sort((a, b) => a.note.at - b.note.at);
  return {
    notes: events.map((e) => e.note),
    at: events.map((e) => e.at),
    length: Math.max(...scores.map((s) => s.length)),
  };
}
/** Nothing to hear between two beats, but the screen is told: for notes shorter than one, `grid` the shortest; `told`: how often it is told already. */
export const between = (beats: number, lead: number, gap = GAP, grid = 0.5, told = 1): Score => {
  const all = Array.from({ length: Math.round((beats + lead) / grid) }, (_, i) => exact(i * grid)).filter(
    (b) => b % told,
  );
  return {
    notes: all.map((b) => ({ note: tone(MIDDLE_C), at: b * gap, duration: 0.01, volume: 0 })),
    at: all.map((b) => exact(b - lead)),
    length: (beats + lead) * gap,
  };
};
/** Nothing to hear, but the screen is told that it is that beat. */
export const told = (beat: number, at: number): Score => ({
  notes: [{ note: tone(MIDDLE_C), at, duration: 0.01, volume: 0 }],
  at: [beat],
  length: at,
});
/** How long after its end the app still counts a note as sounding: its release, and the room (core audio, playedNotes.ts). */
const RINGS = 1.3;
/**
 * For a real instrument, heard by the microphone: it hears nothing while the app
 * sounds, so what would still ring at `by` is told to the screen and not heard.
 */
export const hushed = ({ notes, at, length }: Score, by: number): Score => ({
  notes: notes.map((n) => (n.at + n.duration + RINGS <= by ? n : { ...n, duration: 0.01, volume: 0 })),
  at,
  length,
});
/** What is heard under a rhythm, with all its notes told: the shortest too. */
export const beatUnder = (beats: number, lead: number, gap: number, tune: Bars, grid: number): Score => {
  const units = [tune, ...(tune.changes ?? [])].map((x) => PARTS[x.unit ?? 1] ?? 1);
  const told = Math.max(...units);
  const beat = under(beats, lead, gap, tune);
  return grid < told ? together(beat, between(beats, lead, gap, grid, told)) : beat;
};
/** How long a note goes on: into those tied to it, too. */
export function lasting(
  { beats, ties = [] }: { beats: readonly number[]; ties?: readonly number[] },
  i: number,
) {
  let all = beats[i];
  for (let k = i + 1; ties.includes(k); k++) all += beats[k];
  return all;
}
/** How loud each of the four is heard, of all an instrument has; and a note cut short, of its own length. */
export const LOUD: Record<Level, number> = { pp: 0.16, p: 0.32, f: 0.85, ff: 1 };
const CUT = 0.4;
/** A tune by itself, from half steps above `low`; each note's `at` is its place in the tune, and a rest is told and not heard; nor is a note tied to the one before, which goes on. */
export function sung(
  tune: {
    notes: readonly (number | null)[];
    beats: readonly number[];
    ties?: readonly number[];
    short?: readonly number[];
    levels?: readonly { at: number; is: Level }[];
    /** Not plucked: the hand on the neck plays them. */
    soft?: readonly number[];
  },
  low: number,
  gap = GAP,
  loudness = 0.75,
): Score {
  const from = starts(tune.beats);
  const levelAt = (i: number) => {
    const level = tune.levels?.filter((l) => l.at <= i).at(-1);
    return level ? LOUD[level.is] : loudness;
  };
  return {
    notes: tune.notes.map((n, i) => ({
      note: tone(low + (n ?? 0)),
      at: from[i] * gap,
      duration: lasting(tune, i) * gap * (tune.short?.includes(i) ? CUT : 0.96),
      volume: n === null || tune.ties?.includes(i) ? 0 : levelAt(i) * (tune.soft?.includes(i) ? 0.6 : 1),
    })),
    at: tune.notes.map((_, i) => i),
    length: sum(tune.beats) * gap,
  };
}
/** One note held for some beats, over a soft beat that goes on after it. */
export function held(lasts: number, beats: number, gap = GAP): Score {
  const score = pulse({ beats, gap });
  const notes = score.notes.map((n) => ({ ...n, note: tone(79), duration: 0.12, volume: n.volume && 0.3 }));
  const long = [48, 60].map((n) => ({ note: tone(n), at: 0, duration: lasts * gap, volume: 0.75 }));
  return { notes: [...long, ...notes], at: [undefined, undefined, ...score.at], length: score.length };
}

const median = (xs: readonly number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return !s.length ? 0 : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** How far from the beat a tap may fall and still be on it, in beats: 0.13 seconds at the lessons' pace. */
export const NEAR = 0.2;
/**
 * Everything a phone and a pair of headphones add comes out as the same delay
 * on every tap, so what all the taps share is not the learner's error: up to
 * this much, in seconds. It is short enough that tapping between the beats
 * can never pass for tapping on them.
 */
const EARLY = -0.06;
const LATE = 0.16;

/** Every delay worth trying, for taps so close together that the nearest beat says nothing about it. */
export const LAGS: readonly number[] = Array.from(
  { length: Math.round((LATE - EARLY) / 0.02) + 1 },
  (_, i) => EARLY + i * 0.02,
);

export interface Hit {
  beat: number;
  /** How far from it, in beats: below nought is early. */
  off: number;
  ok: boolean;
}
export interface Judged {
  hits: Hit[];
  /** Beats that were met, of those asked for. */
  kept: number;
  asked: number;
  /** In time, but another note than the one written: the fingers went wrong, not the beat. */
  other?: number;
  /** The last bar was left out, or two bars one after the other: that is not the piece. */
  cut?: 'end' | 'bars';
  good: boolean;
  /** Where the last tap stood against its beat, in beats: below nought, the learner had sped up. */
  drift: number;
}
interface Rules {
  gap?: number;
  /** How far from its beat a tap may fall, in beats. */
  near?: number;
  /** Which beats were asked for; every one unless given. */
  wanted?: (beat: number) => boolean;
  /**
   * From this beat on nothing sounded. There each tap is measured from the one
   * before it: nobody holds a speed exactly, and a small difference adds up.
   */
  silent?: number;
  /** What every tap comes late by, in seconds, when it is known. */
  lag?: number;
}
/** Taps against beats, all in seconds. */
export function judge(
  taps: readonly number[],
  beats: readonly number[],
  { gap = GAP, near = NEAR, wanted = () => true, silent = beats.length, lag: known }: Rules = {},
): Judged {
  const nearest = (t: number) =>
    beats.reduce((best, b, i) => (Math.abs(t - b) < Math.abs(t - beats[best]) ? i : best), 0);
  const heard = taps.filter((t) => nearest(t) < silent);
  const lag = known ?? Math.min(LATE, Math.max(EARLY, median(heard.map((t) => t - beats[nearest(t)]))));
  const met = new Set<number>();
  const hits: Hit[] = [];
  let drift = 0;
  taps.forEach((tap, i) => {
    let beat = nearest(tap - lag);
    let off = (tap - lag - beats[beat]) / gap;
    const before = hits.at(-1);
    if (before && beat >= silent) {
      const steps = (tap - taps[i - 1]) / gap;
      beat = before.beat + Math.round(steps);
      off = steps - Math.round(steps);
    }
    // Whoever sped up runs out of beats before the end.
    if (beat >= beats.length) return;
    drift = (tap - lag - beats[beat]) / gap;
    const ok = wanted(beat) && Math.abs(off) <= near && !met.has(beat);
    if (ok) met.add(beat);
    hits.push({ beat, off, ok });
  });
  const asked = beats.filter((_, i) => wanted(i)).length;
  const kept = met.size;
  // Three in four, and no more stray taps than the fourth: anybody's first go, but not drumming at random.
  return { hits, kept, asked, drift, good: kept >= asked * 0.75 && hits.length - kept <= asked / 4 };
}

/** Taps it takes to make a beat. */
export const MAKE = 8;
export type Pace = 'more' | 'fast' | 'slow' | 'uneven' | number;
/** What the last taps make: a beat, as so many a minute, or what is in the way of one. */
export function pace(taps: readonly number[]): { is: Pace; offs: number[] } {
  const last = taps.slice(-MAKE);
  const gaps = last.slice(1).map((t, i) => t - last[i]);
  const usual = median(gaps);
  const offs = last.map((_, i) => (i ? (gaps[i - 1] - usual) / usual : 0));
  // Taps in pairs are uneven, whatever their usual gap: "slower" would not help.
  const even = offs.filter((off) => Math.abs(off) > NEAR).length < 3;
  const is =
    last.length < MAKE
      ? 'more'
      : !even
        ? 'uneven'
        : usual < 60 / 200
          ? 'fast'
          : usual > 60 / 40
            ? 'slow'
            : offs.some((off) => Math.abs(off) > NEAR)
              ? 'uneven'
              : Math.round(60 / usual);
  return { is, offs };
}

/** Holding a note: how many beats it lasted against how many were asked for. */
export const heldFor = (seconds: number, asked: number, gap = GAP): 'short' | 'right' | 'long' => {
  const off = seconds / gap - asked;
  return off < -0.45 ? 'short' : off > 0.45 ? 'long' : 'right';
};
