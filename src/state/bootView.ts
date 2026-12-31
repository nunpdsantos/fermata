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

/** Studio's lessons, by the name `/?try=<id>` opens each by (src/studio/lesson/place.ts); `try` is from when they were being tried. */
const TRIAL_LESSONS = [
  'key',
  // Level 1
  'high',
  'beat',
  'long',
  'names',
  'ear',
  // Level 2
  'staff',
  'guide',
  'five',
  'skip',
  'time',
  'page',
  // Level 3
  'eighth',
  'rest',
  'three',
  'dot',
  'copy',
  'dance',
  // Level 4
  'more',
  'half',
  'black',
  'scale',
  'minor',
  'sign',
  // Level 5
  'count',
  'third',
  'fifth',
  'wide',
  'guess',
  'work',
  // Level 6
  'triad',
  'mood',
  'home',
  'change',
  'under',
  'song',
  // Level 7, added in release 40
  'bass',
  'turns',
  'both',
  'walk',
  'waltz',
  'piece',
  // Level 8
  'lead',
  'dim',
  'turn',
  'dusk',
  'swing',
  'circle',
  'melodic',
  'tones',
  'aug',
  'seventh',
  'pulse',
  'ground',
  'dominant',
  'close',
  'modes',
  'travel',
  'ornament',
  'whole',
  'grand',
  'clefs',
  'sixth',
  'gallop',
  'trio',
  'off',
  'touch',
  'shift',
  'broken',
  'round',
  'penta',
  'blues',
  'soft',
  'away',
  'secondary',
  'odd',
  'colours',
  'form',
] as const;
export type TrialLesson = (typeof TRIAL_LESSONS)[number];
export const trialIn = (search: string) =>
  TRIAL_LESSONS.find((id) => id === new URLSearchParams(search).get('try'));

/** `/?try=start`, the testers' link: Studio, on Learn (src/studio/front/). */
export const frontIn = (search: string) => new URLSearchParams(search).get('try') === 'start';

/** `/?try=tune`: Studio, on the first tune, also for whoever has played it. */
export const tuneIn = (search: string) => new URLSearchParams(search).get('try') === 'tune';

/** `/?try=level`: Studio, on "Find my level", for whoever plays already (src/studio/front/). */
export const levelIn = (search: string) => new URLSearchParams(search).get('try') === 'level';

/** `/?try=` something that is not here, or no longer: the app opens as ever, and says so (App.tsx). */
export const brokenTry = (search: string) =>
  new URLSearchParams(search).get('try') !== null &&
  !trialIn(search) && !frontIn(search) && !tuneIn(search) && !levelIn(search);

/** `/?song=<id>`, a song's own link: which one, for the course to know (src/studio/front/). */
export const songIn = (search: string) => new URLSearchParams(search).get('song');

/**
 * Resolve the boot view from a URL query string and the persisted lastView.
 * A valid ?view= param wins (PWA shortcut / deep link); then the view of this
 * tab's history entry (a reload lands where this tab was — state/appHistory.ts;
 * lastView is the last view of ANY tab); otherwise lastView is restored.
 */
export function pickBootView(search: string, lastView: ViewMode, entry?: unknown): ViewMode {
  const params = new URLSearchParams(search);
  if (trialIn(search) || frontIn(search) || tuneIn(search) || levelIn(search) || songIn(search)) return 'explore';
  const paramView = params.get('view');
  const kept = (entry as { v?: unknown } | null | undefined)?.v;
  return isViewMode(paramView) ? paramView : isViewMode(kept) ? kept : lastView;
}

/** The view this page opened on, for the file that keeps Back and Forward (state/appHistory.ts), which loads later. */
let opened: ViewMode | null = null;
export const noteOpenedOn = (v: ViewMode) => {
  opened = v;
};
export const openedOn = () => opened;
