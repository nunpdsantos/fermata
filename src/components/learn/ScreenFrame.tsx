import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { m, useIsPresent } from 'framer-motion';
import { SPRING_NAV } from '../../design/tokens/motion';

interface ScreenFrameProps {
  children: ReactNode;
  /** Horizontal travel of the slide (sign = navigation direction). */
  xOffset: number;
  /** 'right' = enters from +x and exits to -x (deeper screens); 'left' = the reverse (the levels overview). */
  enterFrom: 'right' | 'left';
  /** A list to be come back to where it was left: its name, and whether this is coming back. */
  spot?: string;
  back?: boolean;
}

/** How far down each list was when something was opened from it. */
const spots = new Map<string, number>();

/**
 * One Learn screen inside LearnView's AnimatePresence. While it animates OUT
 * it takes no pointer input and is inert (audit W9-08 / F-10): a tap meant
 * for the incoming screen used to land on the outgoing one — e.g. the Level
 * page's Continue banner as it faded, opening the wrong screen. The slide
 * itself is unchanged.
 */
export function ScreenFrame({ children, xOffset, enterFrom, spot, back }: ScreenFrameProps) {
  const isPresent = useIsPresent();
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const scroller = frame.current?.closest('[data-learn-scroll]');
    if (!spot || !isPresent || !scroller) return;
    const was = back ? spots.get(spot) : undefined;
    if (was) scroller.scrollTop = was;
    const keep = () => spots.set(spot, scroller.scrollTop);
    scroller.addEventListener('scroll', keep, { passive: true });
    return () => scroller.removeEventListener('scroll', keep);
    // Once, as it opens; `isPresent` ends it as it leaves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot, isPresent]);
  const x = enterFrom === 'right' ? xOffset : -xOffset;
  return (
    <m.div
      ref={frame}
      data-learn-screen=""
      // At least the Learn region's height, as a column: the focused check
      // puts its answers at the bottom on a phone (W4b).
      className="min-h-full flex flex-col"
      initial={{ opacity: 0, x }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -x }}
      transition={SPRING_NAV}
      style={isPresent ? undefined : { pointerEvents: 'none' }}
      inert={!isPresent}
    >
      {children}
    </m.div>
  );
}
