import { create } from 'zustand';
import { frontIn } from '../../state/bootView';
import { FRONT_KEY } from '../courseSave';
import { closeLesson, openLesson, useLesson } from '../lesson/place';
import { onLearnTab, setStudio, showPath, useStudio } from '../session';
import { COURSE, EARNED, LEVELS, placeIn, type Lesson, type SongId } from './course';

/**
 * Studio's way in, for everybody since release 24 (24 December 2026): a first
 * tune instead of a question, then a map of the whole course that always shows
 * the next lesson, and an Explore with two things in it. The full Explore stays behind "All
 * tools". `/?try=start`, the testers' link from before that, opens Learn.
 */
interface Front {
  /** The first tune has been played. */
  played: boolean;
  /** It has been, or whoever is here has used the app before, or said they already play: Learn opens on the map. */
  past: boolean;
  /** The first tune is on screen, whether it is the first time or not. */
  tune: boolean;
  /** The level the learner is in, counted from nought. */
  level: number;
  /** The last lesson they began: where the map says they are, or, once it is finished, goes on from. */
  last: Lesson['open'] | null;
  /** The list of songs, or one of them, is on screen. */
  song: SongId | 'list' | null;
  /** The lessons by name are on screen, or under the one opened from there. */
  names: boolean;
  /**
   * The map offers the lesson for people who already play, because that was
   * asked for: how many times it had been finished then, so that finishing it
   * brings the map back to the next lesson.
   */
  chords: number | null;
  /** The lesson just played for the first time: its note fills in as the map comes back. */
  filled: Lesson['open'] | null;
  /** What the simple Explore shows. */
  free: 'along' | 'chords';
  /** Songs played whole. */
  known: readonly SongId[];
}
function initial(): Front {
  const front: Front = {
    played: false,
    past: false,
    tune: true,
    level: 0,
    last: null,
    song: null,
    names: false,
    chords: null,
    filled: null,
    free: 'along',
    known: [],
  };
  const newcomer = useStudio.getState().welcome;
  try {
    const saved = JSON.parse(localStorage.getItem(FRONT_KEY) ?? '{}');
    front.played = saved.played === true;
    front.level = LEVELS[saved.level] ? saved.level : 0;
    front.last = COURSE.find((l) => l.open === saved.last)?.open ?? null;
    front.past = front.played || saved.past === true;
    if (Array.isArray(saved.known))
      front.known = (Object.keys(EARNED) as SongId[]).filter((id) => saved.known.includes(id));
  } catch {
    /* Private browsing, or not ours: from the beginning. */
  }
  front.past ||= !newcomer;
  front.tune = !front.past;
  const url = new URL(location.href);
  if (frontIn(url.search)) {
    url.searchParams.delete('try');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    useLesson.setState({ open: null });
  }
  return front;
}
export const useFront = create<Front>(() => initial());
const keep = (change: Partial<Front>) => {
  useFront.setState(change);
  const { played, past, level, last, known } = useFront.getState();
  try {
    localStorage.setItem(
      FRONT_KEY,
      JSON.stringify({
        played,
        ...(past && !played && { past }),
        ...(level && { level }),
        ...(last && { last }),
        ...(known.length && { known }),
      }),
    );
  } catch {
    /* Optional */
  }
};
export const finishTune = () => {
  if (!useFront.getState().played) useFront.setState({ filled: 'tune' });
  keep({ played: true, past: true });
};
export const showLevel = (level: number) => keep({ level });
/** The map says what the lesson for players is, and offers it, before opening it; and the way back to the beginning. */
export const offerChords = (offer: boolean) =>
  useFront.setState({ chords: offer ? useLesson.getState().at.key.runs : null });
/** "I already play": Learn opens on the map from now on, with the first tune still to play. */
export const skipTune = () => {
  keep({ past: true, tune: false });
  offerChords(true);
};
export const showTune = (tune: boolean) => useFront.setState({ tune });
export const showSong = (song: Front['song']) => useFront.setState({ song });
export const showNames = (names: boolean) => useFront.setState({ names });
export const showFree = (free: Front['free']) => useFront.setState({ free });
/** A lesson past its first screen is where the learner is; one only looked into, or played before, moves nothing. */
function arrive() {
  const { open, at } = useLesson.getState();
  const lesson = COURSE.find((l) => l.open === open);
  if (!open || !lesson || at[open].done || !at[open].step || useFront.getState().last === open) return;
  keep({ level: lesson.level, last: open });
}
arrive();
/** Every screen of it was gone past: its note stays empty, and the learner goes on from the next lesson. */
function pass(id: Lesson['open']) {
  const next = COURSE[COURSE.findIndex((l) => l.open === id) + 1];
  if (next) keep({ level: next.level, last: next.open });
}
useLesson.subscribe((s, was) => {
  arrive();
  const id = was.open;
  if (!id || s.open) return;
  const { done, runs } = s.at[id];
  const finished = runs > was.at[id].runs;
  // Finished, the way on is the map, wherever the lesson was opened from.
  if (finished) showNames(false);
  if (id !== useFront.getState().last) return;
  if (done) useFront.setState({ filled: id });
  else if (finished) pass(id);
});
/** The map, from wherever the learner is. Whoever asks for it is not sent back to the first tune. */
export const openMap = () => {
  closeLesson();
  showSong(null);
  showNames(false);
  keep({ past: true, tune: false });
  showPath('learn');
  setStudio({ lesson: false });
};
// The Learn tab goes back to the map, from a lesson, from a song and from the first tune played again.
onLearnTab(() => {
  closeLesson();
  showSong(null);
  showNames(false);
  offerChords(false);
  if (useFront.getState().past) showTune(false);
});
/** Where the learner is on the map: what has been played of it, and what comes next. */
export function useCourse() {
  const level = useFront((s) => s.level);
  const last = useFront((s) => s.last);
  const tunePlayed = useFront((s) => s.played);
  const places = useLesson((s) => s.at);
  const done = ({ open }: Lesson) => (open === 'tune' ? tunePlayed : !!places[open].done);
  return { level, places, done, next: placeIn(level, last, done) };
}
/** Opens a lesson, or the first tune, which is one of them. */
export const begin = ({ open }: Lesson) => (open === 'tune' ? showTune(true) : openLesson(open));
export const songPlayed = (id: SongId) => {
  const { known } = useFront.getState();
  if (!known.includes(id)) keep({ known: [...known, id] });
};
