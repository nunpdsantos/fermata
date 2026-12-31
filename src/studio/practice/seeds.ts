/** What each exercise was drawn with, in this tab: a reload asks the same. */
const DRAWN_KEY = 'fermatina.studio.drawn.v1';
const kept = (): [string, number][] => {
  try {
    const all: unknown = JSON.parse(sessionStorage.getItem(DRAWN_KEY) ?? '{}');
    return Object.entries(all ?? {}).filter((of): of is [string, number] => Number.isFinite(of[1]));
  } catch {
    return [];
  }
};
const keep = () => {
  try {
    if (drawn.size) sessionStorage.setItem(DRAWN_KEY, JSON.stringify(Object.fromEntries(drawn)));
    else sessionStorage.removeItem(DRAWN_KEY);
  } catch {
    /* Optional */
  }
};
const drawn = new Map<string, number>(kept());
/** What an exercise asks is drawn once: left before its end and opened again, in the same visit, it asks the same. */
export function seedOf(exercise: string): number {
  const was = drawn.get(exercise);
  if (was !== undefined) return was;
  const seed = Math.random() * 2 ** 32;
  drawn.set(exercise, seed);
  keep();
  return seed;
}
/** One was played to its end: the next time it asks something else. */
export const drawAgain = () => {
  drawn.clear();
  keep();
};
