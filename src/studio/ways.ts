import { backOut, setTool } from '../state/appHistory';
import { comeBack, openExplore, setStudio, showPath, toExplore, useStudio } from './session';

/** What Back into Explore finds as it was left, whatever a lesson's example or a search has shown since. */
const AS_LEFT = [
  'topic',
  'path',
  'tools',
  'free',
  'map',
  'visit',
  'symbol',
  'variant',
  'single',
  'interval',
  'index',
  'range',
] as const;
setTool({
  read: () => {
    const now = useStudio.getState();
    return Object.fromEntries(AS_LEFT.map((k) => [k, now[k]]));
  },
  show: (kept) => {
    if (typeof kept !== 'object' || kept === null) return;
    const its = kept as Record<string, unknown>;
    const now = useStudio.getState();
    // Two of them may be nothing at all; of the rest, the same kind of thing as now.
    const right = AS_LEFT.filter(
      (k) => typeof its[k] === typeof now[k] || ((k === 'free' || k === 'range') && k in its),
    );
    const was = Object.fromEntries(right.map((k) => [k, its[k]]));
    // Twice: a change of path decides `map` and `visit` by itself (session.ts).
    setStudio(was);
    setStudio(was);
  },
});

/** Out of Explore: to what was on in Learn, or to the theory lesson or the question it was opened from. */
export function leaveExplore() {
  if (useStudio.getState().map || !backOut()) showPath('learn');
}
/** Out of one of its tools: to its first page, or straight to the lesson, the question or the song it was opened from. */
export function leaveTool() {
  const { visit, map, path, over } = useStudio.getState();
  if (over) return comeBack();
  if (path === 'try') return showPath('explore');
  if (!visit) return toExplore();
  if (map) return showPath('learn');
  if (!backOut()) toExplore();
}
/** Out of the theory lessons or the Quiz: to what was on before, or to Explore, where their doors are. */
export function leaveView() {
  if (backOut()) return;
  openExplore();
  // The app opened here: from Explore, Back is home and not here again.
  setStudio({ map: true });
}
