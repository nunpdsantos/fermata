/**
 * Boot view resolution — pure helpers for picking the initial ViewMode at app
 * start. Kept out of App.tsx so the component file only exports components
 * (react-refresh) and so the logic is unit-testable in isolation.
 */
import type { ViewMode } from './storeTypes.ts';

export const VALID_VIEWS: readonly ViewMode[] = ['explore', 'learn', 'drill'];

export function isViewMode(v: unknown): v is ViewMode {
  return (VALID_VIEWS as readonly unknown[]).includes(v);
}

/** Studio's new lessons, while they are being tried: `/?try=<id>` opens one (src/studio/lesson/place.ts). */
const TRIAL_LESSONS = [
  'key',
  // Level 1
  'high', 'beat', 'long', 'names', 'ear',
  // Level 2
  'staff', 'guide', 'five', 'skip', 'time', 'page',
  // Level 3
  'eighth', 'rest', 'three', 'dot', 'copy', 'dance',
  // Level 4
  'more', 'half', 'black', 'scale', 'minor', 'sign',
  // Level 5
  'count', 'third', 'fifth', 'wide', 'guess', 'work',
  // Level 6
  'triad', 'mood', 'home', 'change', 'under', 'song',
] as const;
export type TrialLesson = (typeof TRIAL_LESSONS)[number];
export const trialIn = (search: string) =>
  TRIAL_LESSONS.find((id) => id === new URLSearchParams(search).get('try'));

/** The new first screen, path and Explore, while they are being tried: `/?try=start` (src/studio/front/). */
export const frontIn = (search: string) => new URLSearchParams(search).get('try') === 'start';

/**
 * Resolve the boot view from a URL query string and the persisted lastView.
 * A valid ?view= param wins (PWA shortcut / deep link); then the view of this
 * tab's history entry (a reload lands where this tab was — state/appHistory.ts;
 * lastView is the last view of ANY tab); otherwise lastView is restored.
 */
export function pickBootView(search: string, lastView: ViewMode, entry?: unknown): ViewMode {
  const params = new URLSearchParams(search);
  if (trialIn(search) || frontIn(search)) return 'explore';
  const paramView = params.get('view');
  const kept = (entry as { v?: unknown } | null | undefined)?.v;
  return isViewMode(paramView) ? paramView : isViewMode(kept) ? kept : lastView;
}
