import { create } from 'zustand';
import { useAppStore } from '../../state/store';
import { useStudio } from '../session';

/**
 * Where the learner is in the new lesson, kept in a key of its own: it opens
 * again where it was left, and nothing else in the app reads or counts it.
 *
 * The lesson is being tried (December 2026). `/?try=key` is the only way in:
 * no screen links to it, and the lesson of the same name in Learn is as it was.
 */
export const STEPS = ['hear', 'play', 'ear', 'ear2', 'why', 'use'] as const;
export type Step = (typeof STEPS)[number];
interface Place {
  open: boolean;
  step: number;
  /** Times finished or started again: the next time asks other questions. */
  runs: number;
}
export const LESSON_KEY = 'fermatina.studio.lesson.v1';

function initial(): Place {
  const place: Place = { open: false, step: 0, runs: 0 };
  try {
    const v = JSON.parse(localStorage.getItem(LESSON_KEY) ?? '{}');
    place.open = v.open === true;
    if (Number.isInteger(v.step) && v.step >= 0 && v.step < STEPS.length) place.step = v.step;
    if (Number.isInteger(v.runs) && v.runs >= 0) place.runs = v.runs;
  } catch {
    /* Private browsing, or not ours: from the beginning. */
  }
  const url = new URL(location.href);
  if (url.searchParams.get('try') === 'key') {
    place.open = true;
    url.searchParams.delete('try');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    // Written for guitar players; whoever has used the app keeps their instrument.
    if (useStudio.getState().welcome) useAppStore.getState().setInstrument('guitar');
  }
  return place;
}
export const useLesson = create<Place>(() => initial());
const save = (place: Place) => {
  try {
    localStorage.setItem(LESSON_KEY, JSON.stringify(place));
  } catch {
    /* Optional */
  }
};
if (useLesson.getState().open) save(useLesson.getState());
useLesson.subscribe(save);

export const goToStep = (step: number) => useLesson.setState({ step });
export const closeLesson = () => useLesson.setState({ open: false });
export const startAgain = () => useLesson.setState((s) => ({ step: 0, runs: s.runs + 1 }));
export const finishLesson = () => useLesson.setState((s) => ({ open: false, step: 0, runs: s.runs + 1 }));
