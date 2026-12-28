import { useEffect, useRef } from 'react';
import { useWords } from '../words';
import { dayOf } from './dayPlan';
import { after } from './excerpt';
import { EARNED, lessonsIn, type SongId } from './course';
import { openHome, showSong, useCourse, useFront, useSteps } from './front';
import { PRACTICES, type Grade } from '../practice/skills';
import { useLesson } from '../lesson/place';

/** The lesson that teaches the last of what it needs has been done. */
export const useEarned = () => {
  const places = useLesson((s) => s.at);
  return (id: SongId) => !!places[EARNED[id]].done;
};

/** Of a grade's lessons and exercises, how many have been done, and how many there are. */
export function useGraded() {
  const { done } = useCourse();
  const steps = useSteps();
  return (g: Grade) => {
    // What the grade asks for, its review too; what is extra counts on its own list.
    const [lessons, own] = [lessonsIn(g), PRACTICES.filter((s) => s.grade === g && !s.extra)];
    return [
      lessons.filter(done).length + own.filter((s) => steps[s.id]).length,
      lessons.length + own.length,
    ] as const;
  };
}
export interface Going {
  label: string;
  go: () => void;
}
/** Where a piece leads once it has been played: home, if it was one of today's things; else to the next one of its shelf still to play, or to the list. */
export function useNext(id: SongId, shelf: readonly SongId[]): Going {
  const { w } = useWords();
  const known = useFront((s) => s.known);
  const next = after(id, shelf, known);
  const today = useFront((s) => s.today);
  if (today?.day === dayOf() && Object.values(today.of).some((things) => things.some((t) => t.id === id)))
    return { label: w('Done', 'Concluir', 'Terminar'), go: openHome };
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
