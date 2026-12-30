/**
 * What the boot address says about a first visit (state/welcomeGate.ts decides
 * whether it is one).
 *
 *  - A shared link wins (`applyShareLinkRule`, called once by main.tsx): if
 *    the page was opened from one (`openedFromShareLink()`, state/shareParams.ts
 *    — the one answer, noted from the boot address before the first render),
 *    this visit shows the linked content. The flag stays 'pending', so the
 *    visitor's NEXT plain visit is welcomed (this visit's saved settings do
 *    not count against it) — unless they have really used the app since
 *    (`hasLearningData` in welcomeGate.ts): then the flag settles 'seen'.
 *  - A door chosen on a public page (`?start=`, audit 2026-11-18, A19):
 *    `startLinkPending` below, and state/startLink.ts.
 */
import { useWelcomeStore } from './welcomeGate.ts';
import { openedFromShareLink } from './shareParams.ts';

/** The address parameter that carries a door chosen on a public page (audit 2026-11-18, A19: state/startLink.ts). */
export const START_PARAM = 'start';

/**
 * Boot, once, after `applyShareLinkRule` (main.tsx): does this address carry a
 * door from a public page (`?start=`, read on any visit so the address bar
 * loses it)? Then main.tsx loads `state/startLink.ts` and renders once it has
 * run. Everything else about those links lives in that lazy module, out of the
 * entry bundle.
 */
export function startLinkPending(search: string): boolean {
  return new URLSearchParams(search).has(START_PARAM);
}

/** Boot, once: a shared link in the boot address keeps the welcome away for this visit. */
export function applyShareLinkRule(): boolean {
  const { open } = useWelcomeStore.getState();
  const shared = openedFromShareLink();
  if (open && shared) useWelcomeStore.setState({ open: false, shownThisPage: false });
  return open && shared;
}
