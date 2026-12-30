import { useWelcomeStore, WELCOME_KEY } from '../state/welcomeGate';
import { create } from 'zustand';
import { useAppStore } from '../state/store';
import { closeProgressionPanel } from '../state/progressionPanel';
import type { ViewMode } from '../state/storeTypes';

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
/**
 * Classic, the edition before Studio, is out of the app since release 47 (December 2026, the owner's
 * decision) and kept whole. `true` puts it back as it was: its line in the menu, its addresses, and whoever
 * had chosen it returns to it. The last version with it live has the tag `classic-live`.
 */
export const CLASSIC_LIVE = false as boolean;
// This URL switch is deliberately independent of every Classic save and share parameter.
const editionKey = 'fermatina.edition';
function isStudioPreferred() {
  // Its tests still open it, by a value that no version of the app has ever saved.
  try {
    if (localStorage.getItem(editionKey) === 'classic-kept') return false;
  } catch {
    /* No storage: Studio. */
  }
  if (!CLASSIC_LIVE) return true;
  if (params.get('classic') === '1' || params.get('studio') === '0') return false;
  if (params.get('studio') === '1' || params.has('try') || params.has('song')) return true;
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
const paths = ['learn', 'explore', 'try'] as const;
type Path = (typeof paths)[number];
/** What there is to play in Explore besides its tools (front/Playground.tsx). */
export type Free = 'along' | 'chords';
type Panel =
  | 'choose'
  | 'explain'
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
  /** One of Explore's tools is open, on `topic`. Saved, so that a reload stays there. */
  tools: boolean;
  /** It was open when the page opened: a phone's Back has no first page of Explore to return to. Never saved. */
  kept: boolean;
  /** What to play is open in Explore. Neither this nor a tool: Explore's first page (front/Everything.tsx). Never saved. */
  free: Free | null;
  /** Explore was opened from Learn's screen, which is as it was left: Back returns there. Never saved. */
  map: boolean;
  /** Which of the bar's places a screen of the course belongs to. Never saved. */
  at: 'home' | 'lessons';
  /** The address of the lesson or the song on screen, without its `/?`; empty elsewhere. Never saved. */
  link: string;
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
    made: '',
    solfege: false,
    classic: true,
    neck: false,
    tools: false,
    kept: false,
    free: null,
    map: false,
    at: 'home',
    link: '',
    welcome: false,
  };
  if (!studio) return s;
  try {
    const saved = localStorage.getItem(storageKey);
    const v = JSON.parse(saved ?? '{}');
    // Whoever used the app before Explore had a first page is on the tool that was open.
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
    // Until release 50 "Explain this" was a screen of its own.
    else if (v.path === 'explain') s.path = 'explore';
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
  // Whoever says on a public page that they play, or know some theory, gets every tool;
  // whoever plays, on the home that offers them their lesson (main.tsx).
  const start = params.get('start');
  if (start === 'player' || start === 'theory') s.tools = true;
  if (start === 'theory') s.path = 'explore';
  if (params.get('view') === 'explore' && !params.has('studio')) s.path = 'explore';
  if (params.has('try') || params.has('song')) s.path = 'learn';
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
  // From a theory lesson or the Quiz, views of their own, Back is another matter (ways.ts): the path changes before the view.
  useStudio.subscribe((s, was) => {
    if ((s.path === 'learn') !== (was.path === 'learn'))
      setStudio({ map: s.path !== 'learn' && useAppStore.getState().view === 'explore', free: null });
  });
  useStudio.subscribe((s) => {
    const { topic, path, variant, single, interval, symbol, index, made, solfege, classic, neck, tools } = s;
    const kept = {
      topic,
      path,
      variant,
      single,
      interval,
      symbol,
      index,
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
}
export function showTopic(topic: Subject) {
  closeProgressionPanel();
  setStudio({ topic, panel: null, range: null, extra: false });
}
export function showPath(path: Path) {
  setStudio({ path, panel: null, ...(path !== 'learn' && { welcome: false }) });
  if (useAppStore.getState().view !== 'explore') useAppStore.getState().setView('explore');
}
/** Explore, from anywhere: always its first page, or something to play. What was on in Learn stays as it is for Back. */
export function openExplore(free: Free | null = null) {
  showPath('explore');
  setStudio({ tools: false, free });
}
/** Back from something opened in Explore: from a tool looked at in the middle of a song to that song, or to the first page. */
export const toExplore = () =>
  setStudio((s) => ({ path: 'explore', tools: false, free: s.tools ? s.free : null, panel: null }));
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
