import { useLayoutEffect, type RefObject } from 'react';

/** How far down each list was when something was opened from it. */
const spots = new Map<string, number>();
/** The list itself was left: the next time it opens as ever. */
export const leaveSpot = (list: string) => void spots.delete(list);

/** A list come back to stands where it was left. `opens`: where it stands otherwise, if not at its top. */
export function useSpot(list: string, frame: RefObject<HTMLElement | null>, opens?: () => void) {
  useLayoutEffect(() => {
    const scroller = frame.current?.querySelector('.ft-scroll');
    if (!scroller) return;
    const was = spots.get(list);
    if (was !== undefined) scroller.scrollTop = was;
    else opens?.();
    const keep = () => spots.set(list, scroller.scrollTop);
    scroller.addEventListener('scroll', keep, { passive: true });
    return () => scroller.removeEventListener('scroll', keep);
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
