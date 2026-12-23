import { create } from 'zustand';
import { frontIn } from '../../state/bootView';
import { useLesson } from '../lesson/place';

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
  /** The first tune has been played: Learn opens on the path. */
  played: boolean;
  /** The first tune is on screen, whether it is the first time or not. */
  tune: boolean;
}
function initial(): Front {
  const front: Front = { on: false, played: false, tune: true };
  try {
    front.played = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '{}').played === true;
    front.tune = !front.played;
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
export const finishTune = () => {
  useFront.setState({ played: true });
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify({ played: true }));
  } catch {
    /* Optional */
  }
};
export const showTune = (tune: boolean) => useFront.setState({ tune });
