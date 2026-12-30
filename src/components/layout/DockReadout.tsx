import { useEffect, useRef, useState } from 'react';

const ANNOUNCE_MS = 600;

/**
 * The dock bar's middle: what the instrument shows ("Position II",
 * "C4 · 1 octave"). Screen readers hear a change once it has settled
 * (600 ms), politely.
 */
export function DockReadout({ context }: { context: string }) {
  const [announced, setAnnounced] = useState('');
  const last = useRef(context);
  useEffect(() => {
    if (context === last.current) return;
    last.current = context;
    const id = window.setTimeout(() => setAnnounced(context), ANNOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [context]);
  return (
    <span className="dock-context text-ui" data-testid="dock-readout">
      <span className="dock-context-text">{context}</span>
      <span className="sr-only" aria-live="polite" data-testid="dock-announce">{announced}</span>
    </span>
  );
}
