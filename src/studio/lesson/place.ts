import { createContext } from 'react';
import { create } from 'zustand';
import { trialIn, type TrialLesson } from '../../state/bootView';
import { useAppStore } from '../../state/store';
import { onLearnTab, useStudio } from '../session';

/**
 * Studio's own lessons and where the learner is in each, kept in a key of its
 * own: a lesson opens again where it was left, and nothing else in the app
 * reads or counts it.
 *
 * The lessons are being tried (December 2026). `/?try=<id>` and the path on
 * trial (`/?try=start`) are the only ways in: no screen links to them, and the
 * lessons of the same names in Learn are as they were.
 */
export const LESSONS = {
  key: ['hear', 'play', 'ear', 'ear2', 'why', 'use'],
  high: ['hear', 'ear', 'climb', 'why', 'tune', 'use'],
  beat: ['make', 'follow', 'keep', 'strong', 'under'],
  long: ['hear', 'hold', 'count', 'signs', 'tap'],
  names: ['up', 'find', 'name', 'say', 'read'],
  ear: ['echo', 'one', 'two', 'three', 'four', 'whole'],
  staff: ['write', 'higher', 'line', 'follow'],
  guide: ['meet', 'which', 'play', 'beside'],
  five: ['row', 'say', 'where', 'play', 'tune'],
  skip: ['see', 'hear', 'play', 'tune'],
  time: ['watch', 'bar', 'tap', 'play'],
  page: ['one', 'two', 'time', 'whole'],
  eighth: ['hear', 'ear', 'tap', 'read', 'play'],
  rest: ['hear', 'sign', 'tap', 'play'],
  three: ['hear', 'ear', 'bar', 'tap', 'play'],
  dot: ['hear', 'how', 'ear', 'tap', 'play'],
  copy: ['one', 'pick', 'two', 'gap'],
  dance: ['one', 'two', 'three', 'dance'],
  more: ['meet', 'which', 'find', 'play', 'song'],
  half: ['next', 'over', 'ear', 'look'],
  black: ['meet', 'read', 'play', 'rag'],
  scale: ['climb', 'play', 'home', 'other'],
  minor: ['two', 'hear', 'play', 'tune'],
  sign: ['see', 'changed', 'moon', 'key', 'two'],
  count: ['count', 'look', 'play', 'ear'],
  third: ['major', 'minor', 'ear', 'cuckoo', 'look'],
  fifth: ['two', 'play', 'ear', 'look'],
  wide: ['hear', 'play', 'ear', 'look'],
  guess: ['near', 'far', 'down', 'find'],
  work: ['one', 'two', 'three', 'four', 'whole'],
  triad: ['stack', 'look', 'ear', 'press'],
  mood: ['turn', 'ear', 'look', 'press'],
  home: ['hear', 'end', 'which', 'press'],
  change: ['one', 'two', 'three', 'quick'],
  under: ['match', 'ear', 'star', 'party'],
  song: ['slow', 'chords', 'line', 'band'],
} as const satisfies Record<TrialLesson, readonly string[]>;
export type LessonId = TrialLesson;
interface Place {
  step: number;
  /** Times finished or started again: the next time asks other questions. */
  runs: number;
  /** Finished at least once. */
  done?: boolean;
}
interface Lessons {
  open: LessonId | null;
  at: Record<LessonId, Place>;
}
export const LESSON_KEY = 'fermatina.studio.lesson.v1';

const ids = Object.keys(LESSONS) as LessonId[];
/** Every lesson at its beginning. */
export const unplayed = () =>
  Object.fromEntries(ids.map((id) => [id, { step: 0, runs: 0 }])) as Record<LessonId, Place>;
const count = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 ? (v as number) : 0);
function initial(): Lessons {
  const lessons: Lessons = { open: null, at: unplayed() };
  try {
    const v = JSON.parse(localStorage.getItem(LESSON_KEY) ?? '{}');
    lessons.open = ids.find((id) => id === v.open) ?? null;
    for (const id of ids) {
      const step = count(v.at?.[id]?.step);
      lessons.at[id] = {
        step: step < LESSONS[id].length ? step : 0,
        runs: count(v.at?.[id]?.runs),
        ...(v.at?.[id]?.done === true && { done: true }),
      };
    }
  } catch {
    /* Private browsing, or not ours: from the beginning. */
  }
  const url = new URL(location.href);
  const asked = trialIn(url.search);
  if (asked) {
    lessons.open = asked;
    url.searchParams.delete('try');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    // Written for guitar players; whoever has used the app keeps their instrument.
    if (asked === 'key' && useStudio.getState().welcome) useAppStore.getState().setInstrument('guitar');
  }
  return lessons;
}
export const useLesson = create<Lessons>(() => initial());
const save = ({ open, at }: Lessons) => {
  try {
    // Another tab may have finished lessons since this one was opened.
    const kept = JSON.parse(localStorage.getItem(LESSON_KEY) ?? '{}')?.at;
    const all = ids.map((id) => {
      const runs = Math.max(at[id].runs, count(kept?.[id]?.runs));
      const done = at[id].done || kept?.[id]?.done === true;
      return [id, { step: at[id].step, runs, ...(done && { done }) }];
    });
    localStorage.setItem(LESSON_KEY, JSON.stringify({ open, at: Object.fromEntries(all) }));
  } catch {
    /* Optional */
  }
};
if (useLesson.getState().open) save(useLesson.getState());
useLesson.subscribe(save);

export const usePlace = (id: LessonId) => useLesson((s) => s.at[id]);
/** Changes the place in the lesson that is open. */
const move = (to: (place: Place) => Place) =>
  useLesson.setState((s) => (s.open ? { at: { ...s.at, [s.open]: to(s.at[s.open]) } } : s));
export const goToStep = (step: number) => move((p) => ({ ...p, step }));
export const startAgain = () => move((p) => ({ ...p, step: 0, runs: p.runs + 1 }));
export const openLesson = (id: LessonId) => useLesson.setState({ open: id });
export const closeLesson = () => useLesson.setState({ open: null });
/** What a screen's "Close" does: a lesson's own screens are also used outside a lesson (front/Songs.tsx). */
export const Leave = createContext(closeLesson);
onLearnTab(closeLesson);
/** Its last screen has been played, however it is left from here. */
export const played = () => move((p) => ({ ...p, done: true }));
export const finishLesson = () => {
  move((p) => ({ step: 0, runs: p.runs + 1, done: true }));
  closeLesson();
};
