/**
 * One line of a song, to be practised by itself, and the song that comes after
 * another: pure. excerpt.test.ts checks it.
 */
import { exact, starts } from '../lesson/pulse';
import { BAR, type Sound } from '../lesson/staff';
import type { Song } from './tunes';

type Line = Song['lines'][number];
const lengthOf = (line: Line) => exact(line.beats.reduce((a, b) => a + b, 0));
/** Where each line of a song begins, in beats from its first note. */
const beginsAt = ({ lines }: Song) => starts(lines.map(lengthOf));

/** What of another voice sounds from one beat to another; a note already sounding there begins with it. */
export function cut(line: Line, from: number, to: number): Line {
  const at = starts(line.beats);
  const kept: { n: Sound; beats: number }[] = [];
  line.notes.forEach((n, i) => {
    const [a, b] = [Math.max(at[i], from), Math.min(exact(at[i] + line.beats[i]), to)];
    if (b > a) kept.push({ n, beats: exact(b - a) });
  });
  return { notes: kept.map((k) => k.n), beats: kept.map((k) => k.beats) };
}

/** The line, as a song of one line: its own beats before the first bar line, and the bass that goes with it. */
export function lineOf(song: Song, i: number): Song {
  const { lines, bar = BAR, up = 0, bass } = song;
  const line = lines[i];
  const from = beginsAt(song)[i];
  const own = exact((((up - from) % bar) + bar) % bar);
  // What was tied to the line before is struck here.
  const ties = line.ties?.filter((k) => k > 0);
  return {
    ...song,
    lines: [{ notes: line.notes, beats: line.beats, ...(ties?.length && { ties }) }],
    up: own || undefined,
    ...(bass && { bass: { ...bass, line: cut(bass.line, from, exact(from + lengthOf(line))) } }),
  };
}

/** The line one of its notes is in, counted from the first of the song. */
export function lineWith({ lines }: Song, note: number) {
  const begins = lines.map((_, i) => lines.slice(0, i).reduce((sum, l) => sum + l.notes.length, 0));
  return begins.filter((b) => b <= note).length - 1;
}

/** What to go on to: the next one of its shelf not played yet, from the top again after the last. */
export function after<T extends string>(id: T, shelf: readonly T[], known: readonly T[]): T | undefined {
  const at = shelf.indexOf(id);
  return [...shelf.slice(at + 1), ...shelf.slice(0, at)].find((x) => !known.includes(x));
}
