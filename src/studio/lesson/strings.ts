/**
 * Where a piece for the fingers and the thumb is pressed on the neck: pure.
 * What sounds at once needs a string for each note, also a bass that is still
 * held under the tune: the place nearest the nut is not always one that can be
 * played. Where the print gives a finger, 0 is an open string and any other is
 * not. strings.test.ts checks it on every piece of the course.
 */
import { soundingOf, type Duet } from './duet';

/** The open strings of a guitar as it is mostly tuned, from the thickest: the sixth. Places that are written down are for these. */
export const STRINGS = [40, 45, 50, 55, 59, 64];
export const isStandard = (opens: readonly number[]) => opens.every((n, i) => n === STRINGS[i]);

interface Place {
  row: number;
  fret: number;
}
/** As far as the hand stretches, in frets: each fret past the first position costs more than any within it. */
const HAND = 4;
const FAR = 6;
/** Cutting short a note that should go on: only where there is no other way. */
const CUT = 100;
/** How many ways of playing it so far are followed further. */
const WAYS = 40;
type OnString = Place & { n: number; at: number; until: number };
interface Way {
  cost: number;
  /** Everything pressed so far, and what each string has on it. */
  pressed: readonly OnString[];
  strings: readonly (OnString | undefined)[];
}
export const keyAt = (at: number, n: number) => at + '/' + n;

/** The string and the fret of every note, by the beat it is struck on and by itself, from the lowest C the lesson uses. */
export function stringsFor(duet: Duet, low: number, opens: readonly number[]): ReadonlyMap<string, Place> {
  let ways: Way[] = [{ cost: 0, pressed: [], strings: opens.map(() => undefined) }];
  for (const { at, n, until, finger } of soundingOf(duet)) {
    const next = ways.flatMap(({ cost, pressed, strings }) =>
      opens.flatMap((open, row): Way[] => {
        const fret = low + n - open;
        const on = strings[row];
        // The same moment asks for another note of this string, or it is too low for it.
        if (fret < 0 || on?.at === at) return [];
        const stretch = strings
          .filter((x, r) => r !== row && x && x.until > at && x.fret)
          .some((x) => fret && Math.abs(x!.fret - fret) > HAND);
        const cut = !!on && on.until > at && on.n !== n;
        const other = !!finger && (finger === '0') !== (fret === 0);
        const it = { row, fret, n, at, until };
        return [
          {
            cost:
              cost + fret + FAR * Math.max(0, fret - HAND) + (cut || stretch ? CUT : 0) + (other ? CUT : 0),
            pressed: [...pressed, it],
            strings: strings.map((x, r) => (r === row ? it : x)),
          },
        ];
      }),
    );
    // A note no string has is left out: the page still shows it.
    if (next.length) ways = next.sort((a, b) => a.cost - b.cost).slice(0, WAYS);
  }
  return new Map(ways[0].pressed.map(({ at, n, row, fret }) => [keyAt(at, n), { row, fret }]));
}
