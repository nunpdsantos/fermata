import { WELCOME_KEY } from '../state/welcomeGate';
import { create } from 'zustand';
import { useAppStore } from '../state/store';
import { closeProgressionPanel } from '../state/progressionPanel';
import type { ViewMode } from '../state/storeTypes';

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
// This URL switch is deliberately independent of every Classic save and share parameter.
const editionKey = 'fermatina.edition';
function isStudioPreferred() {
  if (params.get('classic') === '1' || params.get('studio') === '0') return false;
  if (params.get('studio') === '1') return true;
  try {
    return localStorage.getItem(editionKey) !== 'classic';
  } catch {
    return true;
  }
}
export const studio = isStudioPreferred();
export const subjects = ['notes', 'intervals', 'chords', 'scales', 'keys', 'progressions'] as const;
export type Subject = (typeof subjects)[number];
type Path = 'learn' | 'explore' | 'explain';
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
  };
  if (!studio) return s;
  try {
    const v = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (subjects.includes(v.topic)) s.topic = v.topic;
    if (['explore', 'explain', 'learn'].includes(v.path)) s.path = v.path;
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
  if (params.get('start') === 'player' || params.get('start') === 'theory') s.path = 'explore';
  if (params.get('view') === 'explore' && !params.has('studio')) s.path = 'explore';
  if (params.has('prog')) s.topic = 'progressions';
  else if (params.has('chord')) {
    s.topic = 'chords';
    s.variant = 0;
  } else if (params.has('scale')) s.topic = 'scales';
  else if (params.has('key')) s.topic = 'keys';
  if (['prog', 'chord', 'scale', 'key'].some((k) => params.has(k))) s.path = 'explore';
  return s;
}
export const useStudio = create<Session>(() => initial());
export const setStudio = useStudio.setState;
if (studio) {
  useStudio.subscribe(({ topic, path, variant, single, interval, symbol, index }) => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ topic, path, variant, single, interval, symbol, index }),
      );
    } catch {
      /* Optional */
    }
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
  setStudio({ path, panel: null });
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
