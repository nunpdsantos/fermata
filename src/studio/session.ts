import { useWelcomeStore, WELCOME_KEY } from '../state/welcomeGate';
import { create } from 'zustand';
import { useAppStore } from '../state/store';
import { closeProgressionPanel } from '../state/progressionPanel';
import type { ViewMode } from '../state/storeTypes';

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
// This URL switch is deliberately independent of every Classic save and share parameter.
const editionKey = 'fermatina.edition';
function isStudioPreferred() {
  if (params.get('classic') === '1' || params.get('studio') === '0') return false;
  if (params.get('studio') === '1' || params.has('try')) return true;
  try {
    return localStorage.getItem(editionKey) !== 'classic';
  } catch {
    return true;
  }
}
export const studio = isStudioPreferred();
export const subjects = ['notes', 'intervals', 'chords', 'scales', 'keys', 'progressions'] as const;
export type Subject = (typeof subjects)[number];
/** `learn` is the course (front/); `try` asks something about what is on the instrument ("Try it"). */
const paths = ['learn', 'explore', 'explain', 'try'] as const;
type Path = (typeof paths)[number];
type Panel =
  | 'choose'
  | 'bass'
  | 'voicing'
  | 'instrument'
  | 'course'
  | 'builder'
  | 'compare'
  | 'song'
  | 'guitar'
  | 'related';
interface Session {
  topic: Subject;
  path: Path;
  panel: Panel | null;
  variant: number;
  single: number;
  interval: number;
  symbol: string;
  index: number;
  range: number | null;
  extra: boolean;
  /** Explore was opened from a lesson: the Learn tab goes back to it. */
  lesson: boolean;
  /** The example progression Studio made for the key: not the learner's, so it can give way. */
  made: string;
  /** Dó Ré Mi was switched on for this newcomer once; from then on it is theirs to change. */
  solfege: boolean;
  /**
   * They have used Classic, so the menu offers it (release 33). Said once and
   * kept: by a switch already made, or by an app used before Studio was there.
   */
  classic: boolean;
  /** The guitar was chosen once with both ways to draw its neck on show (Panels.tsx). */
  neck: boolean;
  /** Every tool of Explore, not only the simple one (front/Playground.tsx). Kept: Explore opens as it was left. */
  tools: boolean;
  /** They were up when the page opened: Back has no simple Explore to return to. Never saved. */
  kept: boolean;
  /** Explore was opened from Learn's map: Back returns there. Never saved. */
  map: boolean;
  /** Which of the three places in the bar is on screen, if either of the first two is. Never saved. */
  at: 'home' | 'lessons' | null;
  /** A first visit: Learn opens on the first tune, and the notes get their Dó Ré Mi. Never saved. */
  welcome: boolean;
}
const storageKey = 'fermatina.studio.navigation.v1';
function initial(): Session {
  const s: Session = {
    topic: 'chords',
    path: 'learn',
    panel: null,
    variant: 0,
    single: 60,
    interval: 7,
    symbol: 'C',
    index: 0,
    range: null,
    extra: false,
    lesson: false,
    made: '',
    solfege: false,
    classic: true,
    neck: false,
    tools: false,
    kept: false,
    map: false,
    at: null,
    welcome: false,
  };
  if (!studio) return s;
  try {
    const saved = localStorage.getItem(storageKey);
    const v = JSON.parse(saved ?? '{}');
    // Whoever used the app before the simple Explore had every tool there, and keeps them.
    s.tools = saved === null ? !useWelcomeStore.getState().open : v.tools !== false;
    // "pending": the welcome of the old start screen was owed, and nobody has been past it.
    s.classic =
      localStorage.getItem(editionKey) !== null ||
      (typeof v.classic === 'boolean'
        ? v.classic
        : saved === null
          ? !useWelcomeStore.getState().open
          : localStorage.getItem(WELCOME_KEY) !== 'pending');
    s.neck = v.neck === true;
    if (subjects.includes(v.topic)) s.topic = v.topic;
    if (paths.includes(v.path)) s.path = v.path;
    s.lesson = v.lesson === true;
    s.solfege = v.solfege === true;
    if (typeof v.made === 'string' && v.made.length <= 100) s.made = v.made;
    if (typeof v.symbol === 'string' && v.symbol.length <= 50) s.symbol = v.symbol;
    for (const [k, min, max] of [
      ['single', 21, 108],
      ['interval', 1, 12],
      ['variant', 0, 99],
      ['index', 0, 15],
    ] as const) {
      if (Number.isInteger(v[k]) && v[k] >= min && v[k] <= max) s[k] = v[k];
    }
  } catch {
    /* Private browsing or malformed optional UI preferences. */
  }
  // Whoever says on a public page that they play, or know some theory, gets every tool.
  if (params.get('start') === 'player' || params.get('start') === 'theory') {
    s.path = 'explore';
    s.tools = true;
  }
  if (params.get('view') === 'explore' && !params.has('studio')) s.path = 'explore';
  if (params.has('try')) s.path = 'learn';
  if (params.has('prog')) s.topic = 'progressions';
  else if (params.has('chord')) {
    s.topic = 'chords';
    s.variant = 0;
  } else if (params.has('scale')) s.topic = 'scales';
  else if (params.has('key')) s.topic = 'keys';
  if (['prog', 'chord', 'scale', 'key'].some((k) => params.has(k))) {
    s.path = 'explore';
    s.tools = true;
  }
  s.kept = s.tools;
  return s;
}
export const useStudio = create<Session>(() => initial());
export const setStudio = useStudio.setState;
if (studio) {
  useStudio.subscribe((s) => {
    const {
      topic,
      path,
      variant,
      single,
      interval,
      symbol,
      index,
      lesson,
      made,
      solfege,
      classic,
      neck,
      tools,
    } = s;
    const kept = {
      topic,
      path,
      variant,
      single,
      interval,
      symbol,
      index,
      lesson,
      made,
      solfege,
      classic,
      tools,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...kept, ...(neck && { neck }) }));
    } catch {
      /* Optional */
    }
  });
  // However a lesson is left for the instrument (a tab, "Open in Explore", Back),
  // Learn remembers it. Leaving practice for Explore owes nothing.
  useAppStore.subscribe((s, prev) => {
    if (s.view === 'explore' && prev.view !== 'explore') setStudio({ lesson: prev.view === 'learn' });
  });
}
export function showTopic(topic: Subject) {
  closeProgressionPanel();
  setStudio((s) => ({
    topic,
    panel: null,
    range: null,
    extra: false,
    path: s.path === 'explain' ? 'explore' : s.path,
  }));
}
export function showPath(path: Path) {
  if (useAppStore.getState().view !== 'explore') useAppStore.getState().setView('explore');
  setStudio({ path, panel: null, ...(path === 'learn' ? { map: false } : { welcome: false }) });
}
/** Closes the lesson of Studio's own that is open; lesson/place.ts says how, once it has loaded. */
let leaveLesson = () => {};
export const onLearnTab = (leave: () => void) => {
  leaveLesson = leave;
};
/**
 * The Learn tab. From Explore it returns to the lesson Explore was opened
 * from; inside Learn it goes to Learn's first screen, as an app's tabs do.
 */
export function openLearn() {
  const app = useAppStore.getState();
  const { path, lesson } = useStudio.getState();
  if (lesson && app.view === 'explore' && path === 'explore') {
    app.setView('learn');
    return;
  }
  if (app.view === 'explore' && path === 'learn') leaveLesson();
  showPath('learn');
  setStudio({ lesson: false });
}
/** Explore from home, simple or with every tool: a phone's Back returns there from either. */
export function exploreFromMap(tools: boolean) {
  showPath('explore');
  setStudio({ tools, kept: tools, map: true });
}
/** The Explore tab: Explore as it was left; from inside it, its first screen. */
export function openExplore() {
  if (useAppStore.getState().view === 'explore' && useStudio.getState().path === 'explore')
    setStudio({ tools: false });
  showPath('explore');
}
/** Something chosen in a lesson was opened in Explore: show it there, on its own subject. */
export function showInExplore(topic: Subject) {
  if (!studio) return;
  showTopic(topic);
  setStudio({ path: 'explore', variant: 0, tools: true });
}
export function switchEdition(view: ViewMode) {
  const url = new URL(location.href);
  try {
    localStorage.setItem(editionKey, studio ? 'classic' : 'studio');
    // Choosing Classic from the menu is already an explicit entrance into the app.
    if (studio) localStorage.setItem(WELCOME_KEY, 'seen');
  } catch {
    /* The URL still works. */
  }
  url.searchParams.delete('classic');
  url.searchParams.set('studio', studio ? '0' : '1');
  url.searchParams.set('view', view);
  location.assign(url.href);
}
