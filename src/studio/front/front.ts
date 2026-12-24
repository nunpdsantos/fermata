import { create } from 'zustand';
import { frontIn } from '../../state/bootView';
import { FRONT_KEY } from '../courseSave';
import { closeLesson, useLesson } from '../lesson/place';
import { onLearnTab, useStudio } from '../session';
import { EARNED, LEVELS, type SongId } from './course';

/**
 * Studio's way in, for everybody since release 24 (24 December 2026): a first
 * tune instead of a question, then a path that always shows the next lesson,
 * and an Explore with two things in it. The full Explore stays behind "All
 * tools". `/?try=start`, the testers' link from before that, opens Learn.
 */
interface Front {
  /** The first tune has been played. */
  played: boolean;
  /** It has been, or whoever is here has used the app before, or said they already play: Learn opens on the path. */
  past: boolean;
  /** The first tune is on screen, whether it is the first time or not. */
  tune: boolean;
  /** The level the path shows, counted from nought. */
  level: number;
  /** The list of songs, or one of them, is on screen. */
  song: SongId | 'list' | null;
  /**
   * The path offers the lesson for people who already play, because that was
   * asked for: how many times it had been finished then, so that finishing it
   * brings the path back to the next lesson.
   */
  chords: number | null;
  /** Songs played whole. */
  known: readonly SongId[];
}
function initial(): Front {
  const front: Front = { played: false, past: false, tune: true, level: 0, song: null, chords: null, known: [] };
  const newcomer = useStudio.getState().welcome;
  try {
    const saved = JSON.parse(localStorage.getItem(FRONT_KEY) ?? '{}');
    front.played = saved.played === true;
    front.level = LEVELS[saved.level]?.lessons ? saved.level : 0;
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
  const { played, past, level, known } = useFront.getState();
  try {
    localStorage.setItem(
      FRONT_KEY,
      JSON.stringify({
        played,
        ...(past && !played && { past }),
        ...(level && { level }),
        ...(known.length && { known }),
      }),
    );
  } catch {
    /* Optional */
  }
};
export const finishTune = () => keep({ played: true, past: true });
export const showLevel = (level: number) => keep({ level });
/** The path says what the lesson for players is, and offers it, before opening it; and the way back to the beginning. */
export const offerChords = (offer: boolean) =>
  useFront.setState({ chords: offer ? useLesson.getState().at.key.runs : null });
/** "I already play": Learn opens on the path from now on, with the first tune still to play. */
export const skipTune = () => {
  keep({ past: true, tune: false });
  offerChords(true);
};
export const showTune = (tune: boolean) => useFront.setState({ tune });
export const showSong = (song: Front['song']) => useFront.setState({ song });
// The Learn tab goes back to the path, from a lesson, from a song and from the first tune played again.
onLearnTab(() => {
  closeLesson();
  showSong(null);
  offerChords(false);
  if (useFront.getState().past) showTune(false);
});
export const songPlayed = (id: SongId) => {
  const { known } = useFront.getState();
  if (!known.includes(id)) keep({ known: [...known, id] });
};
