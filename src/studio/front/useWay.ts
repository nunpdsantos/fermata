import { useEffect, useRef } from 'react';
import { useWords } from '../words';
import { after } from './excerpt';
import { EARNED, type SongId } from './course';
import { showSong, useFront } from './front';
import { useLesson } from '../lesson/place';

/** The lesson that teaches the last of what it needs has been done. */
export const useEarned = () => {
  const places = useLesson((s) => s.at);
  return (id: SongId) => !!places[EARNED[id]].done;
};

export interface Going {
  label: string;
  go: () => void;
}
/** Where a piece leads once it has been played: to the next one of its shelf still to play, or to the list. */
export function useNext(id: SongId, shelf: readonly SongId[]): Going {
  const { w } = useWords();
  const known = useFront((s) => s.known);
  const next = after(id, shelf, known);
  return next
    ? {
        label: w('Next song', 'Outra canção', 'Otra canción'),
        go: () => showSong(next),
      }
    : { label: w('Songs', 'Canções', 'Canciones'), go: () => showSong('list') };
}
/** A new screen begins at its title, for the keyboard and for whoever hears the page. */
export function useTitleFirst(screen: string) {
  const page = useRef<HTMLDivElement>(null);
  const arrived = useRef(screen);
  useEffect(() => {
    if (arrived.current === screen) return;
    arrived.current = screen;
    page.current?.scrollTo?.(0, 0);
    page.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [screen]);
  return page;
}
