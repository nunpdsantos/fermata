import { describe, expect, it } from 'vitest';
import { DUETS } from '../front/duets';
import { linesOf, soundingOf, typed, wholeOf } from '../lesson/duet';
import { keyAt, stringsFor } from '../lesson/strings';

const OPENS = [40, 45, 50, 55, 59, 64];
const LOW = 48;
const guitar = DUETS.filter((d) => d.for === 'guitar').map((d) => [d.id, wholeOf(d.lines)] as const);

describe('a string for every note of a piece', () => {
  it.each(guitar)('%s: what sounds at once is on strings of its own, within one hand', (_, duet) => {
    const places = stringsFor(duet, LOW, OPENS);
    const all = soundingOf(duet);
    expect(places.size).toBe(all.length);
    for (const { at, n } of all) {
      const { row, fret } = places.get(keyAt(at, n))!;
      expect(OPENS[row] + fret).toBe(LOW + n);
      const on = all
        // The other voice may strike a string again that is still sounding.
        .filter((x) => x.at <= at && x.until > at && (x.at === at || x.n !== n))
        .map((x) => ({ ...x, ...places.get(keyAt(x.at, x.n))! }));
      expect(new Set(on.map((x) => x.row)).size, `${at}: ${JSON.stringify(on)}`).toBe(on.length);
      const pressed = on.map((x) => x.fret).filter(Boolean);
      if (pressed.length) expect(Math.max(...pressed) - Math.min(...pressed)).toBeLessThanOrEqual(4);
    }
  });
  it('a bass under a note of the same string moves to the string below, and only then', () => {
    const at = (right: string, left: string) =>
      [...stringsFor(wholeOf(linesOf([typed({ right, left })], 'guitar')), LOW, OPENS).entries()].map(
        ([key, { row, fret }]) => `${key}: ${6 - row}/${fret}`,
      );
    expect(at('G8', 'D8')).toEqual(['0/2: 4/0', '0/7: 3/0']);
    // D and F sharp both live on the fourth string.
    expect(at('^F8', 'D8')).toEqual(['0/2: 5/5', '0/6: 4/4']);
    // Also when the second comes while the first is still held.
    expect(at('G4 ^F4', 'D8')).toEqual(['0/2: 5/5', '0/7: 3/0', '2/6: 4/4']);
  });
});
