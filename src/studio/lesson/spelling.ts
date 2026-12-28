import type { Note } from '../../core/types/music';
import { mod, pitch } from '../pitch';
import type { Sign } from './glyphs';
import type { Written } from './layOut';
import { barAt, starts } from './pulse';
import { BAR, stepOf, type Sound, type Tune } from './staff';

/** How notes from the lesson's C are named and written: which black keys are flats, and where a sign stands. */

const LETTERS = ['C', '', 'D', '', 'E', 'F', '', 'G', '', 'A', '', 'B'];
const black = (n: number) => !LETTERS[mod(n)];
/** A black key has the name of the white one below it with a sharp, or of the one above with a flat. */
export function spell(n: number, flats: readonly number[] = []): Note {
  const flat = flats.includes(mod(n));
  return {
    natural: LETTERS[mod(black(n) ? (flat ? n + 1 : n - 1) : n)] as Note['natural'],
    accidental: black(n) ? (flat ? 'b' : '#') : '',
  };
}
/** The same for a key or a fret. */
export const spelled = (flats?: readonly number[]) => (n: number) => pitch(spell(n, flats), n);

/** The black keys a key signature brings, in the order its signs are written. */
const SHARPS = [6, 1, 8, 3, 10];
const FLATS = [10, 3, 8, 1, 6];
export const signed = (signature: number) => (signature < 0 ? FLATS : SHARPS).slice(0, Math.abs(signature));
/** The black keys that have a flat's name, where a line says so itself or its key signature does. */
export const flatsIn = ({ flats, signature = 0 }: Pick<Tune<Sound>, 'flats' | 'signature'>) =>
  flats ?? (signature < 0 ? signed(signature) : undefined);

/** Flats as songs have them, none, and all five: the first of these that puts every note on its own letter. */
const WAYS: readonly (readonly number[])[] = [[3, 8, 10], [], [1, 3, 6, 8, 10]];
/** The flats that make so many letters from each note to the next. */
const lettered = (notes: readonly number[], by: readonly number[]) =>
  WAYS.find((flats) => {
    const at = notes.map((n) => stepOf(n, flats.includes(mod(n))));
    return by.every((d, i) => at[i + 1] - at[i] === d);
  });
/** By the half steps in it, how many letters an interval goes up: a minor sixth is C to A flat, never to G sharp. */
const LETTERS_UP = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7];
/** The flats two notes are written with, up or down, so that the staff counts what is heard. */
export function pairFlats([a, b]: readonly [number, number]): readonly number[] {
  const [low, high] = a < b ? [a, b] : [b, a];
  const [octaves, rest] = [Math.floor((high - low) / 12), (high - low) % 12];
  return lettered([low, high], [octaves * 7 + LETTERS_UP[rest]]) ?? [];
}
/** From a chord's own note up: its third, its fifth and perhaps its seventh. */
const STACKS = [
  '0,4,7',
  '0,3,7',
  '0,3,6',
  '0,4,8',
  '0,4,7,10',
  '0,4,7,11',
  '0,3,7,10',
  '0,3,6,10',
  '0,3,6,9',
];
/**
 * The flats notes that sound together are written with: two by how far apart
 * they are, a chord, turned over or not, by a third and a fifth over its own
 * note. As songs have them, where it is neither.
 */
export function flatsOver(notes: readonly number[]): readonly number[] {
  if (notes.length === 2) return pairFlats([notes[0], notes[1]]);
  const upright = [...notes]
    .sort((a, b) => a - b)
    .map((root) => [...new Set(notes.map((n) => root + mod(n - root)))].sort((a, b) => a - b))
    .find((all) => STACKS.includes(all.map((n) => n - all[0]).join()));
  const by = upright?.slice(1).map(() => 2);
  return (upright && lettered(upright, by!)) ?? WAYS[0];
}

/**
 * A tune as it is written: a sign where the key signature does not say it
 * already, and not twice for the same note in a bar. A line without lengths has
 * no bars, and there every sign is written.
 */
export function write({
  notes,
  beats,
  bar = BAR,
  up = 0,
  flats = [],
  signature = 0,
  turns,
  ties,
  changes,
  short,
  slurs,
  levels,
}: Line): Written[] {
  const key = signed(signature);
  const from = beats && starts(beats);
  const isFlat = (n: number) => flats.includes(mod(n)) || (signature < 0 && key.includes(mod(n)));
  /** What stands on each step of the staff before anything is written there. */
  const usual = (step: number): Sign =>
    key.some((n) => (stepOf(n, signature < 0) - step) % 7 === 0) ? (signature < 0 ? '♭' : '♯') : '♮';
  let said = new Map<number, Sign>();
  /** Where the bar that is being written began. */
  let now: number | undefined;
  return notes.map((n, i) => {
    const at = from ? barAt(from[i], { bar, up, changes }).from : 0;
    if (at !== now) {
      said = new Map();
      now = at;
    }
    const clef = turns?.find((t) => t.at === i)?.clef;
    const level = levels?.find((l) => l.at === i)?.is;
    const slur = slurs?.find(([a]) => a === i);
    const note = {
      n,
      ...(beats && { beats: beats[i] }),
      ...(clef && { turn: clef }),
      ...(short?.includes(i) && { short: true }),
      ...(slur && { slur: slur[1] - slur[0] }),
      ...(level && { level }),
    };
    if (n === null) return note;
    const flat = black(n) && isFlat(n);
    const step = stepOf(n, flat);
    const is: Sign = black(n) ? (flat ? '♭' : '♯') : '♮';
    // A tied note is the one before, going on: over a bar line too, and there its sign ends with it.
    if (ties?.includes(i)) return { ...note, ...(flat && { flat }), tie: true };
    const needed = (said.get(step) ?? usual(step)) !== is || (!beats && is !== '♮' && usual(step) !== is);
    said.set(step, is);
    return { ...note, ...(flat && { flat }), ...(needed && { sign: is }) };
  });
}
type Line = Pick<
  Tune<Sound>,
  'notes' | 'bar' | 'up' | 'flats' | 'signature' | 'turns' | 'ties' | 'changes' | 'short' | 'slurs' | 'levels'
> & {
  beats?: readonly number[];
};
