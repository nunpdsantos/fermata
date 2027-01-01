import { useCallback, useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useAppStore } from '../../state/store.ts';
import { prepareClicks } from '../../services/metronome/clickVoice.ts';
import { fullScreenCoverOpen, watchFullScreenCover } from '../../services/metronome/fullScreenCover.ts';
import { useMetronome } from '../../services/metronome/metronome.ts';
import { MetronomeBar } from './MetronomeBar.tsx';
import { MetronomeStrip } from './MetronomeStrip.tsx';
import '../../i18n/metronomeTool/index.ts';
import './metronome.css';

export interface MetronomeHostProps {
  open: boolean;
  onClose: () => void;
}

/**
 * The metronome's lazy chunk (wave 3, stream M), mounted by the top bar the
 * first time "⋯" → "Metronome" is chosen and kept mounted after. It shows
 * the bar while it is open in Explore and Learn — not in the Quiz, not under
 * the landscape full-neck view (it covers the whole app; the metronome stops
 * as it opens: services/metronome/fullScreenCover.ts). Going into the Quiz is
 * stopped by the service (`metronome.ts`, a store subscription) and ✕ by the
 * bar's close(): one place each, so a test fails if one of them goes.
 */
/**
 * Where the bar is portalled: the page, or — while a sheet that keeps tools
 * in reach is open (the guitar practice sheet: `Sheet companions`) — the
 * room inside that sheet, so ■ stays above its scrim, in its Tab cycle and
 * in what a screen reader reads (wave 3 integration, seam 5). Any other
 * sheet lies over the bar, and has a strip of it while it sounds
 * (`MetronomeStrip`, release 60).
 */
const findHome = () => (typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('[data-sheet-companions]'));

/** The room for the strip in the sheet on top, or null: no sheet, or one that takes the whole bar. */
function findStripHome(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const sheets = document.querySelectorAll('[data-sheet-root]');
  return sheets[sheets.length - 1]?.querySelector<HTMLElement>('[data-sheet-beat]') ?? null;
}

function useSheetRoom(find: () => HTMLElement | null): HTMLElement | null {
  const [home, setHome] = useState<HTMLElement | null>(find);
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return;
    // Sheets are portalled onto <body>: one coming or going changes its children.
    const observer = new MutationObserver(() => setHome(find()));
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [find]);
  return home;
}

/**
 * The sheet that shows the strip: the one on top, once the metronome sounds
 * (or waits for the tuner) under it, and until that sheet is closed, so that
 * ■ leaves ▶ in its place. One opened over a metronome that stands still
 * shows nothing of it.
 */
function useStripHome(): HTMLElement | null {
  const room = useSheetRoom(findStripHome);
  const on = useMetronome((s) => s.running || s.waiting);
  const [strip, setStrip] = useState<HTMLElement | null>(null);
  const next = room && (on || strip === room) ? room : null;
  if (next !== strip) setStrip(next);
  return next;
}

export default function MetronomeHost({ open, onClose }: MetronomeHostProps) {
  const view = useAppStore((s) => s.view);
  // The full-neck view covers everything: the bar waits under it, stopped (the service stops it as it opens).
  const covered = useSyncExternalStore(watchFullScreenCover, fullScreenCoverOpen, () => false);
  const shown = open && view !== 'drill' && !covered;
  const home = useSheetRoom(findHome);
  const stripHome = useStripHome();
  // ▶ takes focus when the bar is opened, not again when it only moves into
  // or out of a sheet (a remount: the sheet gives focus back itself).
  const [focusedOnce, setFocusedOnce] = useState(false);
  const [wasShown, setWasShown] = useState(shown);
  if (shown !== wasShown) {
    setWasShown(shown);
    if (!shown) setFocusedOnce(false);
  }
  const onFocused = useCallback(() => setFocusedOnce(true), []);

  // The two samples download when the bar first opens, not before ▶.
  useLayoutEffect(() => {
    if (open) void prepareClicks();
  }, [open]);

  if (!shown || typeof document === 'undefined') return null;
  return (
    <>
      {createPortal(
        <MetronomeBar onClose={onClose} focusOnOpen={!focusedOnce} onFocused={onFocused} covered={!!stripHome} />,
        home ?? document.body,
      )}
      {stripHome && createPortal(<MetronomeStrip />, stripHome)}
    </>
  );
}
