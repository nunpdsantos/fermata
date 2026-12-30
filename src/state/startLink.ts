/**
 * A door chosen on a public page (audit 2026-11-18, A19) — lazy: main.tsx loads
 * it only when `startLinkPending` (state/startGate.ts) says the boot address
 * needs it, and renders once it has run.
 *
 * The public pages' "I know some theory" links to `/?start=theory&lang=…`; `player` is
 * for whoever plays already. On a first visit the door saves who they are, turns
 * Dó-Ré-Mi on in Portuguese and Spanish (the owner's decision, 2026-11-10: here
 * and in the course's own first lesson, never for an existing save), opens the
 * view the address asks for (`&view=drill`) or the app's own place for them
 * (studio/session.ts: the home for whoever plays, Explore for whoever knows some
 * theory), and marks the first-visit flag 'seen'.
 *
 * Read as `shareParams` reads a link: a query over MAX_SHARE_SEARCH_LENGTH
 * counts for nothing; the first value; at most MAX_SHARE_VALUE_LENGTH; one of
 * START_DOORS, case and spaces forgiven as `?lang=` forgives them. Anything
 * else is ignored: a first visit like any other. A visitor with saved data (the
 * gate is not open) is never re-profiled; a shared link in the same address
 * wins (`applyShareLinkRule` ran first). The address bar loses `start` either way.
 */
import { closeWelcome, useWelcomeStore } from './welcomeGate.ts';
import { MAX_SHARE_SEARCH_LENGTH, MAX_SHARE_VALUE_LENGTH } from './shareParams.ts';
import { START_PARAM } from './startGate.ts';
import { isViewMode } from './bootView.ts';
import { useAppStore } from './store.ts';
import { setLearnerProfile } from './learnerProfile.ts';
import { solfegeLanguage } from '../i18n/solfege.ts';

export const START_DOORS = ['player', 'theory'] as const;
export type StartDoor = (typeof START_DOORS)[number];

/** The door a query string's `?start=` names, sanitised as a shared link's values are; null otherwise. */
export function readStartDoor(search: string): StartDoor | null {
  if (search.length > MAX_SHARE_SEARCH_LENGTH) return null;
  const raw = new URLSearchParams(search).get(START_PARAM);
  if (raw === null || raw.length > MAX_SHARE_VALUE_LENGTH) return null;
  const value = raw.trim().toLowerCase();
  return START_DOORS.find((door) => door === value) ?? null;
}

/** The address without `start` (every other parameter and the fragment as they were). */
function withoutStartParam(pathname: string, search: string, hash: string): string {
  const params = new URLSearchParams(search);
  params.delete(START_PARAM);
  const qs = params.toString();
  return pathname + (qs ? `?${qs}` : '') + hash;
}

/** Boot, once, before the first render (main.tsx). Returns the door taken, or null. */
export function applyStartLink(
  where: Pick<Location, 'pathname' | 'search' | 'hash'> = window.location,
  history: Pick<History, 'replaceState' | 'state'> | undefined = typeof window === 'undefined' ? undefined : window.history,
): StartDoor | null {
  const { pathname, search, hash } = where;
  if (new URLSearchParams(search).has(START_PARAM)) history?.replaceState(history.state, '', withoutStartParam(pathname, search, hash));
  // Not a first visit (saved data, or a shared link won it): nothing to take.
  if (!useWelcomeStore.getState().open) return null;
  const door = readStartDoor(search);
  if (!door) return null;
  const app = useAppStore.getState();
  setLearnerProfile(door);
  if (solfegeLanguage(app.language) && !app.showSolfege) app.setShowSolfege(true);
  const view = new URLSearchParams(search).get('view');
  app.setView(isViewMode(view) ? view : 'explore');
  closeWelcome();
  return door;
}
