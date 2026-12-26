/**
 * The order in which an instrument's recordings are fetched. Asked for all at
 * once they share the line, so on a slow phone none of them was there for the
 * first ten seconds or so, and a whole first tune was heard on the stand-in
 * sound. A few at a time, from the middle outwards, the notes that lessons
 * begin with are there first.
 */
const MIDDLE = 66; // F♯4: first tunes live between C4 and C5
const AT_ONCE = 6; // as many as a browser fetches side by side over HTTP/1.1

/** Calls `load` once for each, the nearest to the middle first, never more than a few at a time. */
export async function fromTheMiddle<T extends { midi: number }>(
  ladder: readonly T[],
  load: (rung: T) => Promise<void>,
): Promise<void> {
  const waiting = [...ladder].sort((a, b) => Math.abs(a.midi - MIDDLE) - Math.abs(b.midi - MIDDLE));
  const hand = async () => {
    for (let rung = waiting.shift(); rung; rung = waiting.shift()) await load(rung);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, hand));
}
