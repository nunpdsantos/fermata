/** The key or fret an arrow leads to from `at`, on the piano by its number, on the neck by its place in the grid. */
export function stepFrom(key: string, at: number, count: number, wide?: number): number | null {
  const to =
    key === 'ArrowRight'
      ? at + 1
      : key === 'ArrowLeft'
        ? at - 1
        : key === 'Home'
          ? wide
            ? at - (at % wide)
            : 0
          : key === 'End'
            ? wide
              ? at - (at % wide) + wide - 1
              : count - 1
            : key === 'ArrowDown'
              ? at + (wide ?? -1)
              : key === 'ArrowUp'
                ? at - (wide ?? -1)
                : null;
  if (to === null || to < 0 || to >= count) return null;
  // On the neck a string ends where it ends.
  if (
    wide &&
    (key === 'ArrowRight' || key === 'ArrowLeft') &&
    Math.floor(to / wide) !== Math.floor(at / wide)
  )
    return null;
  return to;
}
