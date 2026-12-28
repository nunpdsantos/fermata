import type { Duet, Way } from '../lesson/duet';
import { line, type Line, type Random } from '../practice/make';
import { forTwo } from '../practice/makeTwo';
import { GRADES, isTwo, type Grade, type ReadStep } from '../practice/skills';

/**
 * "Find my level": one line a grade to play at one's own pace, made fresh by
 * the exercise that is most like the grade, and what the lines played say
 * about where to begin. Pure.
 */
const LIKE: Record<Grade, ReadStep> = { 1: 'octave', 2: 'keys', 3: 'two', 4: 'moving', 5: 'eight' };
export type Asked = { line: Line } | { hands: readonly Duet[] };
export function lineFor(grade: Grade, way: Way, rnd: Random): Asked {
  const step = LIKE[grade];
  // Of the last grade's two lines, the second: it comes home, and four bars of it are enough.
  return isTwo(step) ? { hands: forTwo(step, way, rnd, 1)[0].slice(-1) } : { line: line(step, rnd) };
}
/** A line has been read when it was played to its end with no more notes missed than this. */
export const MISSES = 1;
/** Where to begin, having read the lines of so many grades: in the one after them. */
export const startsIn = (read: number): Grade => GRADES[Math.min(read, GRADES.length - 1)];
