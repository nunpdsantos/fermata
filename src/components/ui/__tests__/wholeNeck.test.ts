/** A lesson that shows something on the guitar opens far enough for its six strings and their fret numbers (Codex F36). */
import { expect, it } from 'vitest';
import { fitDockDetents, type DockRow } from '../detentGeometry';

// As measured at 360×640: the head, then six strings of 32 px and the numbers.
const HEAD = 73;
const rows: DockRow[] = [
  ...[0, 1, 2, 3, 4, 5].map((i) => ({
    top: 31 + i * 32,
    bottom: 63 + i * 32,
    string: true,
    dots: { top: 32 + i * 32, bottom: 62 + i * 32 },
  })),
  { top: 227, bottom: 245, withAbove: true },
];
const half = (available: number, whole: boolean) =>
  fitDockDetents(
    Math.round(available / 2),
    available - 76,
    available,
    HEAD,
    rows,
    245,
    420,
    available - 120,
    28,
    whole,
  ).half;

it('at 360×640 the sixth string and the numbers are in; without the ask, Half is as it was', () => {
  expect(half(580, false)).toBeLessThan(HEAD + 223);
  expect(half(580, true)).toBeGreaterThanOrEqual(HEAD + 245);
  expect(half(580, true)).toBeLessThanOrEqual(580 - 120);
});
it('never into the room the lesson keeps', () => {
  expect(half(400, true)).toBe(half(400, false));
});
