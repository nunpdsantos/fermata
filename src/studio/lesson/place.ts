import { createContext, useState } from 'react';
import { create } from 'zustand';
import { trialIn, type TrialLesson } from '../../state/bootView';
import { lost } from '../../state/lost';
import { useAppStore } from '../../state/store';
import { LESSON_KEY, readPlace, type Place } from '../courseSave';
import { useStudio } from '../session';
import { forget } from './stay';

/**
 * Studio's own lessons and where the learner is in each, kept in a key of its
 * own: a lesson opens again where it was left, and nothing else in the app
 * reads or counts it but the backup file (courseSave.ts).
 *
 * They are opened by home, Learn's first screen (front/Home.tsx), by the map of the course (front/Path.tsx), and by
 * `/?try=<id>`. The older lessons of the same names are as they were.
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
  page: ['one', 'two', 'three', 'time', 'whole'],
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
  bass: ['meet', 'name', 'play', 'tune', 'time'],
  turns: ['hear', 'which', 'play', 'tune', 'time'],
  both: ['same', 'under', 'beat', 'tune', 'time'],
  walk: ['half', 'time', 'long', 'swap'],
  waltz: ['hear', 'left', 'both', 'time'],
  piece: ['right', 'left', 'both', 'time'],
  lead: ['climb', 'two', 'ear', 'top', 'play', 'tune'],
  dim: ['lower', 'look', 'ear', 'home'],
  turn: ['flip', 'look', 'ear', 'play', 'time'],
  dusk: ['hear', 'five', 'press', 'hand', 'time', 'kings'],
  swing: ['watch', 'ear', 'sign', 'tap', 'row'],
  circle: ['round', 'back', 'key', 'minor', 'line', 'jig', 'tune'],
  melodic: ['up', 'down', 'two', 'ear', 'play', 'bach'],
  tones: ['half', 'whole', 'ear', 'carmen'],
  aug: ['raise', 'look', 'ear', 'home'],
  seventh: ['two', 'tritone', 'ear', 'look', 'home'],
  pulse: ['ways', 'lower', 'sign', 'tap', 'bach', 'elise'],
  ground: ['two', 'ear', 'carry', 'play', 'time', 'canon'],
  dominant: ['add', 'look', 'ear', 'home', 'hand', 'party'],
  close: ['two', 'bass', 'ear', 'play', 'time'],
  modes: ['dorian', 'mixo', 'look', 'ear', 'play', 'time'],
  travel: ['spain', 'hungary', 'look', 'ear', 'play', 'time'],
  ornament: ['two', 'more', 'look', 'ear', 'play', 'time'],
  whole: ['look', 'one', 'two', 'time', 'whole'],
  grand: ['meet', 'clef', 'name', 'play', 'tune', 'time'],
  clefs: ['meet', 'find', 'name', 'play', 'tune', 'cello', 'time'],
  sixth: ['turn', 'ear', 'look', 'tie', 'play', 'time'],
  gallop: ['hear', 'lean', 'ear', 'gap', 'tap', 'play', 'time'],
  trio: ['hear', 'ear', 'gap', 'tap', 'play', 'time'],
  off: ['hear', 'ear', 'look', 'tap', 'play', 'time'],
  touch: ['loud', 'short', 'look', 'ear', 'play', 'time'],
  shift: ['one', 'two', 'key', 'three', 'time'],
  broken: ['hear', 'look', 'left', 'right', 'time'],
  round: ['tune', 'hear', 'ear', 'first', 'second'],
  penta: ['climb', 'two', 'look', 'ear', 'play', 'time'],
  blues: ['climb', 'ear', 'bars', 'walk', 'time', 'read', 'solo'],
  soft: ['add', 'look', 'ear', 'play', 'time'],
  away: ['hear', 'ear', 'tap', 'key', 'read', 'time'],
  secondary: ['raise', 'hear', 'ear', 'line', 'hand', 'song'],
  odd: ['hear', 'ear', 'sign', 'tap', 'play', 'time'],
  colours: ['lydian', 'phrygian', 'look', 'ear', 'read', 'time'],
  form: ['hear', 'ear', 'letter', 'read', 'time'],
} as const satisfies Record<TrialLesson, readonly string[]>;
export type LessonId = TrialLesson;
interface Lessons {
  open: LessonId | null;
  at: Record<LessonId, Place>;
}
export { LESSON_KEY };

const ids = Object.keys(LESSONS) as LessonId[];
export const isLesson = (id: unknown): id is LessonId => ids.some((known) => known === id);
/** Every lesson at its beginning. */
export const unplayed = () =>
  Object.fromEntries(ids.map((id) => [id, { step: 0, runs: 0 }])) as Record<LessonId, Place>;
const placeOf = (id: LessonId, saved: unknown): Place => {
  const place = readPlace(saved);
  return { ...place, step: place.step < LESSONS[id].length ? place.step : 0 };
};
function initial(): Lessons {
  const lessons: Lessons = { open: null, at: unplayed() };
  try {
    const v = JSON.parse(localStorage.getItem(LESSON_KEY) ?? '{}');
    lessons.open = ids.find((id) => id === v.open) ?? null;
    for (const id of ids) lessons.at[id] = placeOf(id, v.at?.[id]);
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
const written = ({ step, runs, done, did, screens, note, guitar, left }: Place) => ({
  step,
  runs,
  ...(done && { done }),
  ...((step || did) && { did: !!did }),
  ...(screens && { screens }),
  ...(left && { left }),
  ...(note && { note, ...(guitar && { guitar }) }),
});
/** The places as they are kept now; none, where they cannot be read. */
const readKept = (): Record<string, unknown> | undefined => {
  try {
    return JSON.parse(localStorage.getItem(LESSON_KEY) ?? '{}')?.at;
  } catch {
    return undefined;
  }
};
/**
 * Another tab may have gone on with other lessons since this one was opened:
 * only what has just changed here is written over what is kept.
 */
const save = ({ open, at }: Lessons, was?: Lessons) => {
  try {
    const kept = readKept();
    const all = ids.map((id) => {
      if (kept?.[id] && at[id] === was?.at[id]) return [id, written(readPlace(kept[id]))];
      const other = readPlace(kept?.[id]);
      const runs = Math.max(at[id].runs, other.runs);
      // The same lesson open in another tab too, the same time through: what was played in either has been.
      const both = other.runs === at[id].runs && !!(other.did || at[id].did);
      const screens = (at[id].screens ?? 0) | (both ? (other.screens ?? 0) : 0);
      return [
        id,
        written({ ...at[id], ...(both && { did: true, screens }), runs, done: at[id].done || other.done }),
      ];
    });
    localStorage.setItem(LESSON_KEY, JSON.stringify({ open, at: Object.fromEntries(all) }));
  } catch {
    lost();
  }
};
if (useLesson.getState().open) save(useLesson.getState());
let saving = useLesson.subscribe(save);
/** What other tabs did meanwhile, but in the lesson that is open here. Nothing is written: `open` is each tab's own. */
export function followLessons() {
  const kept = readKept();
  if (!kept) return;
  saving();
  const { open, at } = useLesson.getState();
  const others = ids
    .filter((id) => id !== open && kept[id])
    .map((id) => {
      const place = placeOf(id, kept[id]);
      const done = place.done || at[id].done;
      return [id, { ...place, runs: Math.max(place.runs, at[id].runs), ...(done && { done }) }];
    });
  useLesson.setState({ at: { ...at, ...Object.fromEntries(others) } });
  saving = useLesson.subscribe(save);
}

export const usePlace = (id: LessonId) => useLesson((s) => s.at[id]);
/** Changes the place in the lesson that is open. */
const move = (to: (place: Place) => Place) =>
  useLesson.setState((s) => (s.open ? { at: { ...s.at, [s.open]: to(s.at[s.open]) } } : s));
export const goToStep = (step: number) => {
  forget();
  move((p) => ({ ...p, step, note: undefined }));
};
export const startAgain = () => {
  forget();
  move((p) => ({ ...p, step: 0, runs: p.runs + 1, note: undefined }));
};
/** How far a long page has been read, kept line by line. */
export const keepNote = (note: number) => {
  const guitar = useAppStore.getState().instrument === 'guitar' || undefined;
  move(({ guitar: _, ...p }) => ({ ...p, note: note || undefined, ...(note && guitar && { guitar }) }));
};
/** Told of every time a screen says that something was wrong: how well an exercise went (practice/Practice.tsx), and what grade somebody reads in (front/Placement.tsx). */
export const Slips = createContext<() => void>(() => undefined);
/** To count them: how many so far, and what to hand to `Slips.Provider`. */
export function useSlips() {
  const [count] = useState(() => ({ of: 0 }));
  const [slip] = useState(() => () => void count.of++);
  return { count, slip };
}
/** Where a page left half-way goes on from, and how to keep that: an exercise has neither. */
export const Bookmark = createContext<{ from: number; keep: (note: number) => void }>({
  from: 0,
  keep: () => undefined,
});
/** The one just left for home: opened again before anything else, what was half played there goes on. */
let left: LessonId | null = null;
export const openLesson = (id: LessonId) => {
  if ((useLesson.getState().open ?? left) !== id) forget();
  left = null;
  useLesson.setState({ open: id });
};
export const closeLesson = () => {
  // `openHome` closes it once more: nothing open then, and the one left is still that one.
  left = useLesson.getState().open ?? left;
  useLesson.setState({ open: null });
};
/** Where in the course a screen is, said in its corner: StudioView knows. */
export const Where = createContext('');
const bit = (screens: number, step: number) => (screens >> step) & 1;
/** Most of a lesson, more than half of its screens, has been played: the rest may be gone past. */
const mostOf = (id: LessonId, screens: number) =>
  2 * LESSONS[id].filter((_, i) => bit(screens, i)).length > LESSONS[id].length;
/** The screen that is on has been done. The last one ends the lesson, however it is left from there, once most of it was played. */
export const tried = () =>
  useLesson.setState((s) => {
    const id = s.open;
    if (!id) return s;
    const place = s.at[id];
    const screens = (place.screens ?? 0) | (1 << place.step);
    if (place.did && screens === place.screens) return s;
    const done = place.done || (!!bit(screens, LESSONS[id].length - 1) && mostOf(id, screens));
    // Some were gone past: they wait until they have been played too.
    const left = (place.left || (done && !place.done)) && gaps(id, screens);
    const { left: _, ...rest } = place;
    return {
      at: {
        ...s.at,
        [id]: { ...rest, did: true, screens, ...(done && { done }), ...(left && { left }) },
      },
    };
  });
const gaps = (id: LessonId, screens: number) => LESSONS[id].some((_, i) => !bit(screens, i));
/** Of a lesson left with some of its screens still to play: how many have been. */
export const partOf = (id: LessonId, { left, screens = 0 }: Place) =>
  left ? LESSONS[id].filter((_, i) => bit(screens, i)).length : 0;
/**
 * Left by its last screen. Done, if most of it was played; what was gone past
 * still waits, done or not: opened again, it begins at the first screen of that.
 */
export const finishLesson = () =>
  useLesson.setState(({ open: id, at }) => {
    if (!id) return { open: id };
    const { done, screens = 0, left: was } = at[id];
    const runs = at[id].runs + 1;
    // Played to the end before, all of it: gone through again, nothing of it is left to play.
    const left = !!screens && (!done || !!was) && gaps(id, screens);
    const place: Place = {
      step: left ? LESSONS[id].findIndex((_, i) => !bit(screens, i)) : 0,
      runs,
      ...((done || mostOf(id, screens)) && { done: true }),
      ...(left && { did: true, screens, left }),
    };
    return { open: null, at: { ...at, [id]: place } };
  });
