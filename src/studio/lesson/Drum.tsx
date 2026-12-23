import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useWords } from '../words';

/** When a finger came down, on `performance.now`'s clock: the screen may be told a little later. */
const moment = (stamp: number) => {
  const now = performance.now();
  return stamp > 0 && stamp <= now && now - stamp < 500 ? stamp : now;
};
interface DrumProps {
  /** What stands on it: the count, or what to do. */
  children: ReactNode;
  /** It is what to touch now. */
  call?: boolean;
  /** Down, in milliseconds of `performance.now`. */
  hit: (at: number) => void;
  /** Up again, for a note that is held. */
  release?: (at: number) => void;
  /** Its spoken name: it holds the word written on it, or voice control cannot find it. */
  label?: string;
}
/** One big thing to tap, by finger, mouse, space bar or Enter. */
export function Drum({ children, call, hit, release, label }: DrumProps) {
  const { w } = useWords();
  const [hits, setHits] = useState(0);
  const [down, setDown] = useState(false);
  const held = useRef(false);
  const press = (at: number) => {
    if (held.current) return;
    held.current = true;
    setHits((n) => n + 1);
    setDown(true);
    hit(at);
  };
  const lift = (at: number) => {
    if (!held.current) return;
    held.current = false;
    setDown(false);
    release?.(at);
  };
  const keyed = (e: KeyboardEvent, then: (at: number) => void) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) then(moment(e.timeStamp));
  };
  const up = (e: PointerEvent) => lift(moment(e.timeStamp));
  return (
    <button
      type="button"
      className="ft-drum"
      data-call={call || undefined}
      data-down={down || undefined}
      aria-label={label ?? w('Tap the drum', 'Bate no tambor', 'Toca el tambor')}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        press(moment(e.timeStamp));
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => keyed(e, press)}
      onKeyUp={(e) => keyed(e, lift)}
      onBlur={() => lift(performance.now())}
    >
      {/* New ones each time, so the skin moves on every tap. */}
      <i key={hits} data-struck={hits > 0 || undefined} aria-hidden="true" />
      <span key={`n${hits}`} aria-hidden="true">
        {children}
      </span>
    </button>
  );
}
