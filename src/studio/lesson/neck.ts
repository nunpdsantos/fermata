import { createContext, useContext } from 'react';
import { useAppStore } from '../../state/store';

/** True around everything the course shows. */
export const InCourse = createContext(false);

/**
 * The fret the learner's capo is on, 0 for none. The course is written for the
 * open guitar ("the fourth string, open"), and the capo's own setting says that
 * the lessons show the neck without it.
 */
export function useCapo(): number {
  const capo = useAppStore((s) => s.capoFret);
  return useContext(InCourse) ? 0 : capo;
}
