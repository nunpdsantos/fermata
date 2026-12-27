const STRINGS = [40, 45, 50, 55, 59, 64];
/** Whether one left hand can hold them all on a guitar, each on a string of its own, within four frets of one another. */
export function held(
  notes: readonly number[],
  strings: readonly number[] = STRINGS,
  frets: number[] = [],
): boolean {
  const pressed = frets.filter((f) => f > 0);
  if (pressed.length && Math.max(...pressed) - Math.min(...pressed) > 4) return false;
  if (!notes.length) return true;
  const [n, ...rest] = notes;
  return strings.some(
    (s, i) =>
      n >= s &&
      n - s <= 12 &&
      held(rest, [...strings.slice(0, i), ...strings.slice(i + 1)], [...frets, n - s]),
  );
}
