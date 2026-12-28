import type { LessonId } from './place';

/**
 * Lessons with other music for the guitar than for the piano. Whoever changes
 * instrument in the middle of a screen begins that screen again: a place in
 * the one tune is no place in the other. apart.test.tsx finds one that is missing.
 */
export const APART: ReadonlySet<LessonId> = new Set<LessonId>([
  'bass', 'turns', 'both', 'walk', 'waltz', 'piece', 'dim', 'dusk', 'broken', 'blues', 'dominant', 'secondary', 'whole',
]); // prettier-ignore
