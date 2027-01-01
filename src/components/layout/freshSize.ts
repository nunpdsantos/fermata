/**
 * Safari's engine can miss a change of the window's size. Once home or a lesson
 * has come to rest (the button that calls has pulsed three times), a rule of the
 * style sheets that hangs on the size of the window is not looked at again: the
 * window grows, and the page keeps the look of the smaller one. Taking a style
 * sheet away makes the engine go through all of them afresh, so a tiny one comes
 * with the change and goes a moment later. While a window is being dragged that
 * is once in every `HOLD` ms, and the last one comes after the last change.
 * An empty sheet does nothing: it has to hold a rule.
 */
const HOLD = 50;

export function keepUpWithTheWindow(win: Window = window): () => void {
  let sheet: HTMLStyleElement | null = null;
  const onResize = () => {
    if (sheet) return;
    sheet = win.document.createElement('style');
    sheet.textContent = ':root{}';
    win.document.head.append(sheet);
    win.setTimeout(() => {
      sheet?.remove();
      sheet = null;
    }, HOLD);
  };
  win.addEventListener('resize', onResize);
  return () => win.removeEventListener('resize', onResize);
}
