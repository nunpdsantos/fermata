import type { KeyboardEvent as ReactKeyboardEvent } from 'react';

/** Keyboard-reachable elements inside `root`, in DOM order: of a group with arrows (tabs, choices), the one that Tab stops at. */
export function focusableIn(root: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'summary',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  return [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (el) => el.tabIndex >= 0 && !el.closest('[inert]') && !el.hasAttribute('hidden') && getComputedStyle(el).display !== 'none',
  );
}

/**
 * Keep Tab / Shift+Tab inside `root` (a modal sheet). Call from a keydown
 * handler; returns true when it moved focus. It makes every step itself, not
 * only the one from the last control to the first: as Safari comes, Tab passes
 * over buttons and links, so it would leave from the middle of a sheet, for the
 * page behind it, and never stop at "Close".
 */
export function trapTab(e: KeyboardEvent | ReactKeyboardEvent, root: HTMLElement): boolean {
  if (e.key !== 'Tab') return false;
  e.preventDefault();
  const items = focusableIn(root);
  if (e.shiftKey) items.reverse();
  const from = document.activeElement;
  const ahead = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
  const next = from && from !== root && root.contains(from) ? items.findIndex((el) => from.compareDocumentPosition(el) & ahead) : 0;
  const start = Math.max(next, 0);
  for (const el of [...items.slice(start), ...items.slice(0, start)]) {
    el.focus();
    // What is folded away or hidden does not take it: on to the one after.
    if (document.activeElement === el) return true;
  }
  root.focus();
  return true;
}

/**
 * Safari leaves the focus on the page around a button that is clicked or
 * tapped, where every other browser puts it on the button. Much here begins
 * from it: a sheet gives the focus back to what opened it, a new screen takes
 * it to its title, and VoiceOver goes along. So the button gets it, before
 * anything hears of the click. Not when something else holds it on purpose (a
 * search field whose list is pressed), nor for a click a program makes.
 */
export function focusWhatIsPressed(doc: Document = document): () => void {
  const onClick = (e: MouseEvent) => {
    const pressed = e.isTrusted && e.target instanceof Element ? e.target.closest<HTMLElement>('button, a[href], summary') : null;
    const at = doc.activeElement;
    if (pressed && pressed !== at && (!at || at.contains(pressed))) pressed.focus({ preventScroll: true });
  };
  doc.addEventListener('click', onClick, true);
  return () => doc.removeEventListener('click', onClick, true);
}
