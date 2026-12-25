import { useLayoutEffect, useRef } from 'react';

/** How long the second tap of a double one is let go by, in milliseconds. */
const FRESH = 350;
export const freshen = (el: HTMLElement, ms = FRESH) => {
  el.dataset.fresh = '';
  return setTimeout(() => delete el.dataset.fresh, ms);
};
/** What has just appeared under a finger is not to be pressed by the same double tap (lesson.css, data-fresh). */
export function useFresh<T extends HTMLElement>(screen: string, ms?: number) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const timer = freshen(ref.current, ms);
    return () => clearTimeout(timer);
  }, [screen, ms]);
  return ref;
}
