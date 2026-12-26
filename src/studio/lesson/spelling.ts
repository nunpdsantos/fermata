import type { Note } from '../../core/types/music';
import { mod, pitch } from '../music';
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
