const drawn = new Map<string, number>();
/** What an exercise asks is drawn once: left before its end and opened again, in the same visit, it asks the same. */
export function seedOf(exercise: string): number {
  const seed = drawn.get(exercise) ?? Math.random() * 2 ** 32;
  drawn.set(exercise, seed);
  return seed;
}
/** One was played to its end: the next time it asks something else. */
export const drawAgain = () => drawn.clear();
