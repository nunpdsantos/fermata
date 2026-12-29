/**
 * What was recorded, and which recording a note takes. A set says everything about its files (`sets/`, written by
 * `scripts/sounds/pack.mjs`), so other recordings can take the place of these without a change to the code.
 */
import type { InstrumentNumbers } from './numbers.ts';

export interface Recording {
  file: string;
  midi: number;
  /** Which string it was played on, 0 = the low E; a piano's has none. */
  string?: number;
  /** Its place in the set's `strengths`. */
  strength: number;
  take: number;
  /** What makes it as loud as the others, and what puts it in tune. */
  gainDb: number;
  cents: number;
  /** How bright it is, beside the same note played softer or stronger. */
  brightDb: number;
}
/** file, midi, string (−1 = none), strength, take, gain in dB, cents sharp, brightness in dB */
export type Row = readonly [string, number, number, number, number, number, number, number];
/** file, midi, gain in dB */
export type ReleaseRow = readonly [string, number, number];
export interface PackedSet {
  base: string;
  /** From soft to strong: the loudness (0–1) at which a recording of each is heard as it is. */
  strengths: readonly number[];
  /** In the order they are to load. */
  rows: readonly Row[];
  /** The files that come first, the most needed first. */
  first: readonly string[];
  /** The hall, by its whole address: one for both instruments. */
  room?: string;
  releases?: readonly ReleaseRow[];
}
export interface RecordingSet extends Omit<PackedSet, 'rows' | 'releases'> {
  recordings: readonly Recording[];
  releases: readonly Recording[];
}

export const unpacked = ({ rows, releases = [], ...set }: PackedSet): RecordingSet => ({
  ...set,
  recordings: rows.map(([file, midi, string, strength, take, gainDb, cents, brightDb]) => ({
    file,
    midi,
    ...(string >= 0 && { string }),
    strength,
    take,
    gainDb,
    cents,
    brightDb,
  })),
  releases: releases.map(([file, midi, gainDb]) => ({
    file,
    midi,
    strength: 0,
    take: 1,
    gainDb,
    cents: 0,
    brightDb: 0,
  })),
});

const clip = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));

/** The strength nearest to a loudness: half way between two of them the filter has brought both to the same tone. */
export const strengthFor = (loudness: number, strengths: readonly number[]): number =>
  strengths.reduce(
    (best, at, i) => (Math.abs(at - loudness) < Math.abs(strengths[best] - loudness) ? i : best),
    0,
  );

/**
 * What the filter has to do so that this recording sounds as a note of this loudness should: from one recorded
 * strength of the same note to the next in a straight line, and on past the last; a note with one strength by `tiltDb`.
 */
export function shelfDb(
  loudness: number,
  taken: Recording,
  set: RecordingSet,
  by: Pick<InstrumentNumbers, 'tiltDb' | 'shelfMostDb'>,
): number {
  const at = (r: Recording) => set.strengths[r.strength];
  const line = set.recordings
    .filter((r) => r.midi === taken.midi && r.string === taken.string && r.take === 1)
    .sort((a, b) => a.strength - b.strength);
  let more = (loudness - at(taken)) * by.tiltDb;
  if (line.length > 1) {
    const next = line.findIndex((r) => loudness < at(r));
    const i = clip(next < 0 ? line.length - 1 : next, 1, line.length - 1);
    const [a, b] = [line[i - 1], line[i]];
    const bright = a.brightDb + ((loudness - at(a)) / (at(b) - at(a))) * (b.brightDb - a.brightDb);
    more = bright - taken.brightDb;
  }
  return clip(more, -by.shelfMostDb, by.shelfMostDb);
}

/** How fast to play it so that it sounds the note asked for. */
export const rateOf = (midi: number, taken: Recording): number =>
  2 ** ((midi - taken.midi - taken.cents / 100) / 12);

export interface Wanted {
  midi: number;
  string?: number;
  strength: number;
}
/** How far a recording is from what is asked for; the same note played harder or softer is nearer than the next note. */
export function distance(want: Wanted, r: Recording): number {
  const away = Math.abs(r.midi - want.midi);
  const other = want.string !== undefined && r.string !== undefined && r.string !== want.string;
  return away + (away * away) / 4 + (other ? 1.75 : 0) + Math.abs(r.strength - want.strength) * 0.75;
}

/** The nearest of those that will do; of two as near, the one on the thinner string, and the first take. */
export function closest(
  want: Wanted,
  from: readonly Recording[],
  willDo: (r: Recording) => boolean = () => true,
): Recording | undefined {
  let best: Recording | undefined;
  let least = Infinity;
  for (const r of from) {
    const d = distance(want, r) + r.take * 1e-3 - (r.string ?? 0) * 1e-2;
    if (d < least && willDo(r)) [best, least] = [r, d];
  }
  return best;
}

/**
 * The same recordings for an instrument that takes softer ones than its loudness asks for (`touch`): those it will take
 * come first, or a visit's first notes would all be played with others.
 */
export function forTouch(set: RecordingSet, touch = 1): RecordingSet {
  if (touch === 1) return set;
  const { recordings, strengths } = set;
  const first = set.first.map((file) => recordings.find((r) => r.file === file)!);
  const strength = strengthFor(strengths[first[0].strength] * touch, strengths);
  const away = (r: Recording) => Math.abs(r.strength - strength);
  return {
    ...set,
    first: first.map(({ midi, string }) => closest({ midi, string, strength }, recordings)!.file),
    recordings: [...recordings].sort((a, b) => away(a) - away(b)),
  };
}

/** When each recording last sounded, for "never the same one twice running". */
export class Takes {
  private used = new Map<string, number>();
  private n = 0;
  private last = new Map<string, number>();

  /**
   * Of the recordings of one note, the one heard longest ago. With a single one, played again within `againS`, its
   * neighbour on the same string stands in, a half step away and put right.
   */
  next(
    want: Wanted,
    set: RecordingSet,
    at: number,
    by: Pick<InstrumentNumbers, 'againS' | 'borrow'>,
  ): Recording {
    const best = closest(want, set.recordings)!;
    const like = (r: Recording) => r.string === best.string && r.strength === best.strength;
    const takes = set.recordings.filter((r) => r.midi === best.midi && like(r));
    const before = this.last.get(`${want.string}:${want.midi}`);
    const again = before !== undefined && Math.abs(at - before) < by.againS;
    const near = (r: Recording) =>
      like(r) && r.midi !== best.midi && Math.abs(r.midi - want.midi) <= by.borrow;
    const other = takes.length < 2 && again && closest(want, set.recordings, near);
    const from = other ? [...takes, other] : takes;
    const oldest = (a: Recording, b: Recording) => this.age(a) - this.age(b);
    // The one just heard is the youngest of them.
    return [...from].sort(oldest)[0];
  }
  /** What it is played with, which may be a stand-in. */
  played(want: Wanted, taken: Recording, at: number): void {
    this.used.set(taken.file, ++this.n);
    this.last.set(`${want.string}:${want.midi}`, at);
  }
  private age(r: Recording): number {
    return this.used.get(r.file) ?? 0;
  }
}
