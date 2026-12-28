/**
 * A panel that lies over the whole screen says so as it opens. A lesson that
 * plays, or counts the learner in, stops then: nobody can answer through it.
 */
const OPENED = 'fermata:sheet-open';
export const sheetOpened = () => window.dispatchEvent(new Event(OPENED));
export function onSheetOpened(run: () => void): () => void {
  window.addEventListener(OPENED, run);
  return () => window.removeEventListener(OPENED, run);
}
