/** Where the tips of the fingers are in the drawing of a hand (Pictures.tsx), from the thumb, in a square of 200. */
const RIGHT: readonly (readonly [number, number])[] = [
  [24, 112],
  [58, 40],
  [97, 24],
  [135, 38],
  [173, 76],
];
/** Where each finger begins, on the palm. */
export const KNUCKLES: readonly (readonly [number, number])[] = [
  [70, 158],
  [76, 118],
  [101, 112],
  [125, 118],
  [146, 134],
];
/** The other hand is the same one in a mirror. */
export const fingertips = (left: boolean) => (left ? RIGHT.map(([x, y]) => [200 - x, y] as const) : RIGHT);
