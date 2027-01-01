import { useWelcomeStore } from '../state/welcomeGate';
import { create } from 'zustand';
import { useAppStore } from '../state/store';
import type { ViewMode } from '../state/storeTypes';
import { closeProgressionPanel } from '../state/progressionPanel';
import { leaveSpot } from './front/useSpot';

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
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
/** What Explore shows, of what the whole app shares. */
type Shown = Pick<
  ReturnType<typeof useAppStore.getState>,
  'selectedKey' | 'selectedScale' | 'selectedChord' | 'chordInversion'
>;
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
  /** The guitar was chosen once with both ways to draw its neck on show (Panels.tsx). */
  neck: boolean;
  /** One of Explore's tools is open, on `topic`. Saved, so that a reload stays there. */
  tools: boolean;
  /** It was open when the page opened, and nobody knows from where: a phone's Back has no first page of Explore to return to. Never saved. */
  kept: boolean;
  /** The tool was opened from a lesson, a question or a search, and not from Explore's first page: Back returns there. Kept for this tab alone (`wayIn`). */
  visit: boolean;
  /** The lesson that was opened over another view, the Quiz: Back is that view, and not home. */
  away: string | null;
  /** What to play is open in Explore. Neither this nor a tool: Explore's first page (front/Everything.tsx). Kept for this tab alone (`wayIn`). */
  free: Free | null;
  /** What was on the instrument before something looked up from it, or a question about it, and the sheet it was chosen in: Back is that. Never saved. */
  over: { kept: Partial<Session>; app: Partial<Shown> } | null;
  /** Explore was opened from Learn's screen, which is as it was left: Back returns there. Kept for this tab alone (`wayIn`). */
  map: boolean;
  /** Which of the bar's places a screen of the course belongs to. Never saved. */
  at: 'home' | 'lessons';
  /** The address of the lesson or the song on screen, without its `/?`; empty elsewhere. Never saved. */
  link: string;
  /** A first visit: Learn opens on the first tune, and the notes get their Dó Ré Mi. Never saved. */
  welcome: boolean;
}
const storageKey = 'fermatina.studio.navigation.v1';
/** From where Explore was opened, and what in it, in this tab: a reload keeps both, and Back goes where it went before. */
const WAY_KEY = 'fermatina.studio.explore.v1';
type WayIn = Pick<Session, 'map' | 'visit' | 'free'>;
const FREE: readonly unknown[] = ['along', 'chords'] satisfies Free[];
const wayIn = (): WayIn | null => {
  try {
    // The page was loaded again, or come back to. An address typed anew is a new visit, and has nothing behind it.
    if (history.state?.fm !== 1) return null;
    const v = JSON.parse(sessionStorage.getItem(WAY_KEY)!);
    return {
      map: v.map === true,
      visit: v.visit === true,
      free: FREE.includes(v.free) ? v.free : null,
    };
  } catch {
    return null;
  }
};
const keepWayIn = ({ path, map, visit, free }: Session) => {
  try {
    if (path === 'learn') sessionStorage.removeItem(WAY_KEY);
    else sessionStorage.setItem(WAY_KEY, JSON.stringify({ map, visit, free }));
  } catch {
    /* Optional */
  }
};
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
    neck: false,
    tools: false,
    kept: false,
    visit: false,
    away: null,
    free: null,
    over: null,
    map: false,
    at: 'home',
    link: '',
    welcome: false,
  };
  try {
    const saved = localStorage.getItem(storageKey);
    const v = JSON.parse(saved ?? '{}');
    // Whoever used the app before Explore had a first page is on the tool that was open.
    s.tools = saved === null ? !useWelcomeStore.getState().open : v.tools !== false;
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
  const start = params.get('start')?.trim().toLowerCase();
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
  // A link says by itself what it opens, and there is nothing under that.
  const way = s.path !== 'learn' && !location.search ? wayIn() : null;
  Object.assign(s, way);
  s.kept = s.tools && !way;
  return s;
}
export const useStudio = create<Session>(() => initial());
export const setStudio = useStudio.setState;
// From a theory lesson or the Quiz, views of their own, Back is another matter (ways.ts): the path changes before the view.
useStudio.subscribe((s, was) => {
  if ((s.path === 'learn') !== (was.path === 'learn'))
    setStudio({
      map: s.path !== 'learn' && useAppStore.getState().view === 'explore',
      free: null,
      over: null,
      visit: false,
    });
});
useStudio.subscribe((s) => {
  const { topic, path, variant, single, interval, symbol, index, made, solfege, neck, tools } = s;
  keepWayIn(s);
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
    tools,
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...kept, ...(neck && { neck }) }));
  } catch {
    /* Optional */
  }
});

export function showTopic(topic: Subject) {
  closeProgressionPanel();
  setStudio({ topic, panel: null, range: null, extra: false, over: null });
}
export function showPath(path: Path) {
  setStudio({ path, panel: null, ...(path !== 'learn' && { welcome: false }) });
  if (useAppStore.getState().view !== 'explore') useAppStore.getState().setView('explore');
}
/** Explore, from anywhere: always its first page, or something to play. What was on in Learn stays as it is for Back. */
export function openExplore(free: Free | null = null) {
  if (!free) leaveSpot('explore');
  const { path, visit, free: was } = useStudio.getState();
  // Something to play, opened from Learn: Back is there, and not a page nobody has been to.
  const straight = !!free && (path === 'learn' || (!!was && visit));
  showPath('explore');
  setStudio({ tools: false, visit: straight, free, over: null });
}
/** Before something else is put on the instrument that was asked for from what is on it: `panel`, the sheet that was done in. */
export function remember(panel: Panel | null = null) {
  const { topic, variant, single, interval, symbol, index } = useStudio.getState();
  const { selectedKey, selectedScale, selectedChord, chordInversion } = useAppStore.getState();
  return {
    kept: { topic, variant, single, interval, symbol, index, panel, path: 'explore' as const },
    app: { selectedKey, selectedScale, selectedChord, chordInversion },
  };
}
/** And back to it, as it was. */
export function comeBack() {
  const { over } = useStudio.getState();
  if (!over) return;
  useAppStore.setState(over.app);
  setStudio({ range: null, ...over.kept, over: null });
}
/** Back from something opened in Explore: from a tool looked at in the middle of a song to that song, or to the first page. */
export const toExplore = () =>
  setStudio((s) => ({
    path: 'explore',
    tools: false,
    visit: false,
    free: s.tools ? s.free : null,
    over: null,
    panel: null,
  }));
/** Something chosen in a lesson was opened in Explore: show it there, on its own subject. */
export function showInExplore(topic: Subject, from: ViewMode = useAppStore.getState().view) {
  const { path, visit } = useStudio.getState();
  showTopic(topic);
  setStudio({ path: 'explore', variant: 0, tools: true });
  // From another view, that is where it goes back to, whatever Learn had open before.
  if (from !== 'explore') setStudio({ visit: true, map: false });
  else setStudio({ visit: visit || path === 'learn' });
}
