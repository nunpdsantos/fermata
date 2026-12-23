import { create } from 'zustand';
import { frontIn } from '../../state/bootView';
import { closeLesson, useLesson } from '../lesson/place';
import { onLearnTab } from '../session';
import { EARNED, LEVELS, type SongId } from './course';

/**
 * The new way in, while it is being tried (December 2026): `/?try=start`
 * opens it, for this tab only, and nothing links to it. A first tune instead
 * of a question, then a path that always shows the next lesson, and an
 * Explore with two things in it. The full Explore stays behind "All tools".
 */
const TAB_KEY = 'fermatina.studio.front';
const SAVED_KEY = 'fermatina.studio.front.v1';

interface Front {
  on: boolean;
  /** The first tune has been played. */
  played: boolean;
  /** It has been, or whoever is here said they already play: Learn opens on the path. */
  past: boolean;
  /** The first tune is on screen, whether it is the first time or not. */
  tune: boolean;
  /** The level the path shows, counted from nought. */
  level: number;
  /** The list of songs, or one of them, is on screen. */
  song: SongId | 'list' | null;
  /** Songs played whole. */
  known: readonly SongId[];
}
function initial(): Front {
  const front: Front = { on: false, played: false, past: false, tune: true, level: 0, song: null, known: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '{}');
    front.played = saved.played === true;
    front.level = LEVELS[saved.level]?.lessons ? saved.level : 0;
    front.past = front.played || saved.past === true;
    front.tune = !front.past;
    if (Array.isArray(saved.known))
      front.known = (Object.keys(EARNED) as SongId[]).filter((id) => saved.known.includes(id));
    front.on = sessionStorage.getItem(TAB_KEY) === 'on';
  } catch {
    /* Private browsing, or not ours: from the beginning. */
  }
  const url = new URL(location.href);
  if (frontIn(url.search)) {
    front.on = true;
    try {
      sessionStorage.setItem(TAB_KEY, 'on');
    } catch {
      /* This page only. */
    }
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
      SAVED_KEY,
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
/** "I already play": Learn opens on the path from now on, with the first tune still to play. */
export const skipTune = () => keep({ past: true, tune: false });
export const showTune = (tune: boolean) => useFront.setState({ tune });
export const showSong = (song: Front['song']) => useFront.setState({ song });
// The Learn tab goes back to the path, from a lesson, from a song and from the first tune played again.
onLearnTab(() => {
  closeLesson();
  showSong(null);
  if (useFront.getState().past) showTune(false);
});
export const songPlayed = (id: SongId) => {
  const { known } = useFront.getState();
  if (!known.includes(id)) keep({ known: [...known, id] });
};
