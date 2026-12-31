/**
 * Letters typed after Ctrl+K and before the search box is there to take them:
 * the box begins with them. Kept apart, so that both the starter
 * (QuickSearchHost.tsx, in the entry file) and the dialog can use it.
 */
let ahead = '';
/** Whether the key is a letter for the box, which then has it. */
export function typeAhead(e: KeyboardEvent): boolean {
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return false;
  e.preventDefault();
  ahead += e.key;
  return true;
}
/** What was typed so far; still there for whoever takes it. */
export const typedSoFar = () => ahead;
/** The same, once. */
export function takeTyped(): string {
  const typed = ahead;
  ahead = '';
  return typed;
}
