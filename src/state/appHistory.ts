/**
 * The browser's Back and Forward inside Fermatina (second audit round, QA
 * report 2 points 3 and 10; the owner's ruling of 18 November 2026: "Back
 * steps back one screen, and never loses a check or a drill in progress").
 *
 * Until now nothing pushed a history entry, so Back (the button, a phone's
 * edge swipe, Android's back gesture in the installed app) left the app.
 * Now every SCREEN is an entry of the session history, and the entry carries
 * where it is in `history.state`. The address stays `/`: a path would leave
 * the service worker's allowlist (it answers only `/` and `/index.html`) and
 * a reload there would get the site's not-found page.
 *
 * An entry is `{ fm: 1, i, v, s, l }`: `i` counts entries in this document
 * (so a popstate knows its direction), `v` the view, `s` the screen inside
 * it (Learn: `''` the overview, `level/l2`, `unit/l2/u5`, `module/l1/u3/l1u3m1`
 * with `/run` while its check or result is open, `review/…`; Drill: `''`,
 * `settings`, `mastery`, `sprint`; Explore: `''`; undefined = the view
 * decides, as on a tab tap), `l` how many sheets, dialogs or menus it covers.
 *
 * The rules (the table of screens is in the stream's report):
 *  - A screen the LEARNER opens pushes an entry: a tab, a lesson, a level, a
 *    check, Drill's settings / mastery map / Sprint, a deep link (Quick
 *    Search, "Learn about this", Drill's family link, a share link's "Open").
 *    Nothing else does: a chord picked, a key changed, a question answered,
 *    the check's result (it replaces the check).
 *  - The app's own ways back (← arrows, breadcrumbs, ✕ Exit, Drill's Back and
 *    "← Mastery") are Back: to the nearest earlier entry of the same view that
 *    names the screen they open, when this tab's history has one (`backTo`),
 *    else they rewrite the entry. So the next Back never shows the screen they
 *    left, nor one they went back past.
 *  - A view writes its screens only while it is the view on screen (`shown`,
 *    in `goTo`, `notePlace` and `backTo`): one whose first effects run after
 *    it has been left (Back pressed just as it was drawn) writes nothing.
 *  - Only after a user activation since the last Back / Forward (`armed`):
 *    Chromium marks EVERY entry of a document that adds one without a user
 *    activation as skippable, and its Back button then leaves the app
 *    (chromium.googlesource.com/chromium/src/+/127.0.6533.99/docs/history_manipulation_intervention.md:
 *    "After a same-document back/forward, the intervention stops honoring
 *    earlier activations for creating new entries until a new activation
 *    arrives"). So the boot, a share link opening at boot, a popstate's own
 *    reaction never push: they replace.
 *  - Sheets, dialogs and menus are LAYERS (`useBackLayer`): opening one pushes
 *    an entry covering it; Back closes the top one, as Escape does, and moves
 *    nowhere else. One closed by its own control (✕, Escape, the scrim, a menu
 *    item) leaves its entry, which shows nothing new and which the next layer
 *    reuses — so:
 *  - an entry that shows nothing new (the same screen, nothing to close) is
 *    passed over in the direction of travel: every press changes something,
 *    and at the first screen of the visit Back leaves, as on any site.
 *  - An entry the app did not write (a fragment link, anything else: state
 *    null or foreign) is never bounced onto: met (Chromium fires popstate,
 *    then hashchange, for a fragment link), it is rewritten as ours — a copy
 *    of the screen shown, under the next index, the address kept at `/` — so
 *    Back from it passes over it; and landing on ours at an equal index is
 *    neither Back nor Forward. Only ours have meaning.
 *  - While a traversal of the app's own is under way (closing a layer that
 *    had no entry, passing over an entry, the app's own way back), nothing is
 *    written: it would land on the wrong entry. Writes wait for the landing;
 *    a screen the learner opened meanwhile goes onto the entry after the
 *    landing (one step on), never onto a pushed one (`release`).
 *  - Leaving a screen that holds work in progress by Back or Forward (or by
 *    choosing its view again in "⋯") never drops it (the Learn session store
 *    and the Drill store keep it, as they do across a reload); the view that
 *    holds it says so (`useWorkKeeper`): a toast with "Continue", which
 *    returns — and a lesson's check card offers its kept check.
 *  - Back into Explore brings back Explore as it was left: the chord, its
 *    inversion, the degree, the detail (with no chord too), the chords card's
 *    tab, the builder's blocks and All Chords' category — exactly those
 *    (`setView` clears the first four, as a tab does; the others are the
 *    card's own and start again as it mounts). Not the Progression panel,
 *    a held note or a focus note.
 *  - After Back or Forward changes the screen, focus goes to its heading in
 *    the main region (a screen reader reads its name), as a fresh screen
 *    would be met; a layer closed gives focus back as Escape does.
 *  - A reload keeps the entries and their states (MDN, History.pushState():
 *    "it may attempt to load the URL later, for instance, after the user
 *    restarts the browser"; `History.state`): the boot view comes from the
 *    entry (`pickBootView`), and the view opens the screen it names
 *    (`placeToOpen`); the entries this tab knew are kept too (`saveKnown`),
 *    so the app's own ← still goes Back after a reload. Explore's chord is
 *    not (a reload starts without one). "Reset app data" forgets the place.
 * Quick Search, the sheets and the views talk to this module; the
 * entry bundle only imports it lazily (App.tsx, after the boot view is set)
 * and reads the entry's view (bootView.ts).
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useAppStore } from './store';
import type { AppState, ViewMode } from './storeTypes';
import { openedOn } from './bootView';
import { HISTORY_RECORD_KEY, recordForgotten } from './savedPlace';
import { useToastStore } from './toastStore';
import i18n from '../i18n/index';
import '../i18n/backNav';

export interface HistoryEntry {
  fm: 1;
  /** Position among this document's entries. */
  i: number;
  v: ViewMode;
  /** The screen inside the view; undefined = the view decides. */
  s?: string;
  /** Sheets, dialogs and menus this entry covers. */
  l: number;
}

type Dir = 1 | -1;
interface Layer {
  close: () => void;
  /** A layer that can go without telling (a menu): open while this holds. */
  live?: () => boolean;
}
/**
 * What Explore was when an Explore entry was left (`setView` clears the chord,
 * the degree and the detail, and a lesson's example may choose another key):
 * Back brings all of it back, and what Studio had on screen (`setTool`).
 */
type ExploreLeft = Pick<AppState, 'selectedKey' | 'selectedScale' | 'selectedChord' | 'chordInversion' | 'selectedDegree' | 'detailPanelOpen'> & { tool?: unknown };
/** Studio's own part of it (studio/ways.ts), which this module only keeps and gives back. */
export interface Tool {
  read: () => unknown;
  show: (kept: unknown) => void;
}
let tool: Tool | null = null;
/** Met before Studio had loaded (a reload in a theory lesson, then Back): shown as soon as it has. */
let toolWaits: unknown;
export function setTool(its: Tool): void {
  tool = its;
  if (toolWaits !== undefined) its.show(toolWaits);
  toolWaits = undefined;
}

const VIEWS: readonly string[] = ['explore', 'learn', 'drill'];

/** One of ours (any other state, or none: not a Fermatina entry). */
export function isHistoryEntry(v: unknown): v is HistoryEntry {
  if (typeof v !== 'object' || v === null) return false;
  const e = v as Record<string, unknown>;
  return e.fm === 1 && Number.isInteger(e.i) && VIEWS.includes(e.v as string)
    && (e.s === undefined || typeof e.s === 'string') && Number.isInteger(e.l);
}

let cur: HistoryEntry = { fm: 1, i: 0, v: 'explore', l: 0 };
let armed = false;
/** Back or Forward has been used in this document: from then on only a new activation counts (see `arm`). */
let travelled = false;
let restoring = false;
/** The index a traversal of our own is going to (a layer closed with no entry of its own, the app's own way back). */
let expecting: number | null = null;
const layers: Layer[] = [];
const shows = new Map<ViewMode, (s: string | undefined, dir: Dir) => void>();
const keepers = new Map<ViewMode, (to: HistoryEntry) => string | null>();
/** This tab's entries as the app wrote or met them (index → place): where the app's own way back can go. */
const known = new Map<number, { v: ViewMode; s?: string }>();

/**
 * `known` across a reload of this tab (review 2, item 5: after a reload the
 * app's own ← had forgotten the entries before, and Back went to a screen the
 * learner had gone back past). Kept in sessionStorage, which is this tab's
 * alone and goes with it: NOT learner data — only where this tab's entries
 * lead — so never in a backup (backups read localStorage), never app data to
 * the first-visit gate, written only as the page is hidden or left (nothing
 * is written while the app is used), at most the 50 entries nearest the one
 * on screen (about what a browser keeps), read back only when it is ours in
 * shape and agrees with the entry on screen (another document of this tab,
 * left and come back to, has its own).
 */
const KNOWN_KEY = HISTORY_RECORD_KEY;
const KNOWN_KEEP = 50;
function saveKnown(): void {
  // An import forgot it, and the page is reloading (its pagehide is what calls this): leave it gone.
  if (recordForgotten()) return;
  try {
    if (cur.v === 'explore') noteExploreLeft(cur.i, useAppStore.getState());
    const rows = [...known].filter(([k]) => Math.abs(k - cur.i) < KNOWN_KEEP).map(([k, p]) => {
      const left = p.v === 'explore' ? exploreLeft.get(k) : undefined;
      return left ? [k, p.v, p.s ?? null, left] : p.s === undefined ? [k, p.v] : [k, p.v, p.s];
    });
    sessionStorage.setItem(KNOWN_KEY, JSON.stringify(rows));
  } catch {
    // Storage refused (a private window, the quota): after a reload the ← arrows rewrite the entry, as before.
  }
}
function dropKnown(): void {
  try {
    sessionStorage.removeItem(KNOWN_KEY);
  } catch {
    // Storage refused: nothing was read from it either.
  }
}
function loadKnown(at: HistoryEntry): void {
  try {
    const rows: unknown = JSON.parse(sessionStorage.getItem(KNOWN_KEY) ?? 'null');
    if (!Array.isArray(rows) || rows.length > 2 * KNOWN_KEEP) return;
    const read = new Map<number, { v: ViewMode; s?: string }>();
    const lefts = new Map<number, ExploreLeft>();
    for (const r of rows as unknown[]) {
      if (!Array.isArray(r) || r.length < 2 || r.length > 4 || !Number.isInteger(r[0]) || !VIEWS.includes(r[1])) return;
      const [k, v, s, left] = r as [number, ViewMode, unknown, unknown];
      if (r.length > 2 && typeof s !== 'string' && !(s === null && r.length === 4)) return;
      read.set(k, typeof s === 'string' ? { v, s } : { v });
      if (r.length === 4 && isExploreLeft(left)) lefts.set(k, left);
    }
    const here = read.get(at.i);
    if (!here || here.v !== at.v || here.s !== at.s) return;
    for (const [k, p] of read) known.set(k, p);
    for (const [k, left] of lefts) exploreLeft.set(k, left);
  } catch {
    // Unreadable: this tab starts with what it meets, as before.
  }
}
/** Explore as each Explore entry was left: kept with the entries themselves across a reload. */
const exploreLeft = new Map<number, ExploreLeft>();
/**
 * The entry (by `i`) whose screen a view opens at when it mounts: set by a
 * reload and by Back / Forward, cleared by any other navigation — so a tab
 * tap, a deep link or a link at boot leave the view its own choice, as before.
 */
let opensAt: number | null = null;
let keptToast: string | null = null;

/**
 * Writes held while a traversal of our own is under way (replayed, in order,
 * once it lands). `asked`: a screen the learner opened meanwhile (a tab tapped
 * while the app's own ← moved the history), armed when it was asked for.
 */
let holding = false;
let holdTimer: ReturnType<typeof setTimeout> | undefined;
const held: { call: () => void; asked: boolean }[] = [];
/** A pass-over under way: the index it is going to. */
let passing: number | null = null;
/** The held writes are being replayed onto the entry after a landing (a step on): a screen there covers no layer. */
let stepped = false;
function hold(): void {
  holding = true;
  clearTimeout(holdTimer);
  // A traversal that goes nowhere (nothing that way) never lands: let go after a second.
  holdTimer = setTimeout(() => release(false), 1000);
}
/**
 * The held writes, in order, once a traversal of our own has landed. A screen
 * the learner opened while the history moved under the app (review 2, item 3)
 * comes AFTER the entry landed on, as a screen of its own — but no push may
 * carry it: its activation came before this traversal, and after a
 * same-document back / forward Chromium "stops honoring such activations for
 * creating new entries until a new activation is received" (the note cited in
 * the header). An entry pushed then would make every entry of the document
 * skippable, and Back would leave the app. So the entry after the landing
 * takes it, when this tab has one (it is the one the learner just left): one
 * step on, then that entry is rewritten, and the ones after it are forgotten,
 * as a push would cut them. With none after it, the landing is rewritten, as
 * before. `landed`: false when the hold only timed out.
 */
function release(landed: boolean): void {
  holding = false;
  clearTimeout(holdTimer);
  const calls = held.splice(0);
  const k = calls.findIndex((c) => c.asked);
  if (landed && k >= 0 && known.has(cur.i + 1)) {
    for (const c of calls.slice(0, k)) c.call();
    const rest = calls.slice(k).map((c) => ({ call: c.call, asked: false }));
    if (holding) {
      held.push(...rest);
      return;
    }
    for (const j of [...known.keys()]) if (j > cur.i + 1) known.delete(j);
    for (const j of [...exploreLeft.keys()]) if (j > cur.i) exploreLeft.delete(j);
    dropKeptToast();
    held.push(...rest);
    expecting = cur.i + 1;
    stepped = true;
    hold();
    window.history.go(1);
    return;
  }
  const onto = stepped;
  stepped = false;
  for (const c of calls) {
    stepped = onto;
    c.call();
  }
  stepped = false;
}

/** The "kept" toast offers a way back only while that way is the entry next door. */
function dropKeptToast(): void {
  if (keptToast !== null) useToastStore.getState().removeToast(keptToast);
  keptToast = null;
}

function write(next: HistoryEntry, push: boolean): void {
  if (push) {
    dropKeptToast();
    // A push cuts the entries after it.
    for (const k of [...known.keys()]) if (k > cur.i) known.delete(k);
    for (const k of [...exploreLeft.keys()]) if (k > cur.i) exploreLeft.delete(k);
  }
  cur = next;
  known.set(next.i, { v: next.v, s: next.s });
  try {
    if (push) window.history.pushState(next, '');
    else window.history.replaceState(next, '');
  } catch {
    // A browser that refuses (too many calls, a document not fully active): the screen still changed.
  }
}

/** The entry on screen (tests, and the views' decisions). */
export function currentEntry(): HistoryEntry {
  return cur;
}

/** Explore as the Explore entry being left had it: the chord, its inversion, the degree, the detail. */
function noteExploreLeft(i: number, s: ExploreLeft): void {
  const { selectedKey, selectedScale, selectedChord, chordInversion, selectedDegree, detailPanelOpen } = s;
  exploreLeft.set(i, { selectedKey, selectedScale, selectedChord, chordInversion, selectedDegree, detailPanelOpen, tool: tool?.read() });
}
/** Written by this module, in this tab: only its shape is asked. */
const isNote = (v: unknown): boolean => typeof v === 'object' && v !== null && typeof (v as { natural?: unknown }).natural === 'string';
function isExploreLeft(v: unknown): v is ExploreLeft {
  if (typeof v !== 'object' || v === null) return false;
  const { selectedKey, selectedScale, selectedChord: chord, chordInversion, selectedDegree, detailPanelOpen } = v as Record<string, unknown>;
  const its = chord as { root?: unknown; quality?: unknown; notes?: unknown } | null;
  return (
    isNote(selectedKey) && typeof selectedScale === 'string' && Number.isInteger(chordInversion) && typeof detailPanelOpen === 'boolean' &&
    (selectedDegree === null || Number.isInteger(selectedDegree)) &&
    (its === null || (typeof its === 'object' && isNote(its.root) && typeof its.quality === 'string' && Array.isArray(its.notes) && its.notes.every(isNote)))
  );
}

/**
 * Back (or Forward) into an Explore entry: its chord, inversion, degree and
 * detail again (with no chord too: a lesson's "Open in Explore" leaves a
 * degree and its detail), set as `setView` has cleared them and before
 * Explore draws.
 */
function bringExploreBack(i: number): void {
  const left = exploreLeft.get(i);
  if (!left) return;
  const { tool: its, ...app } = left;
  useAppStore.setState(app);
  if (tool) tool.show(its);
  else toolWaits = its;
}

/**
 * Is `v` the view on screen? A view writes its screens only while it is. A
 * lesson that finished opening after the learner had left it (Back pressed
 * while it was still loading) wrote its screen into the entry Back had landed
 * on, so Explore's entry said "Learn, this lesson" and a reload opened the
 * lesson (reproduced with the CPU slowed, 20 November 2026). Then the view on
 * its way out stayed mounted for an exit animation and the lesson mounted
 * there; a view is now unmounted at once (App.tsx), but one drawn just before
 * it is left still runs its first effects before the next view is drawn, with
 * the store already on that view (measured by the fourth cold review, and by
 * the seat on this code with the guards taken out). Asked
 * again when a held call is let go, so a write queued during a traversal is
 * judged by the view shown after it.
 */
function shown(v: ViewMode): boolean {
  return useAppStore.getState().view === v;
}

/**
 * The learner opens a screen: a new entry when that is allowed (see the
 * header), else the current one is rewritten. The same screen writes nothing.
 */
export function goTo(v: ViewMode, s: string | undefined): void {
  if (!shown(v)) return;
  if (restoring || (cur.v === v && cur.s === s)) return;
  if (holding) {
    held.push({ call: () => goTo(v, s), asked: armed });
    return;
  }
  const push = armed;
  opensAt = null;
  write({ fm: 1, i: push ? cur.i + 1 : cur.i, v, s, l: push || stepped ? 0 : cur.l }, push);
}

/** A view says which screen it shows (on mount, a result, a correction): the entry is rewritten. */
export function notePlace(v: ViewMode, s: string): void {
  if (!shown(v)) return;
  if (holding) {
    held.push({ call: () => notePlace(v, s), asked: false });
    return;
  }
  if (cur.v !== v || cur.s === s) return;
  // A menu or sheet opened before the view had said its screen covers entries
  // that have none either: they show this one too (until 30 December 2026 the
  // Back that closed it landed on an entry that showed nothing new, and one
  // more was needed).
  if (cur.s === undefined) {
    for (let j = cur.i - 1; j >= cur.i - cur.l; j--) {
      const k = known.get(j);
      if (!k || k.v !== v || k.s !== undefined) break;
      known.set(j, { v, s });
    }
  }
  write({ ...cur, s }, false);
}

/** An entry met again, with the screen its view named after it was written (`notePlace`). */
function named(e: HistoryEntry): HistoryEntry {
  const k = known.get(e.i);
  if (e.s !== undefined || !k || k.v !== e.v || k.s === undefined) return e;
  const to = { ...e, s: k.s };
  try {
    window.history.replaceState(to, '');
  } catch {
    // A browser that refuses: known here all the same.
  }
  return to;
}

/**
 * The app's own way back to screen `s` of view `v` (← arrows, breadcrumbs,
 * ✕ Exit, Drill's Back): Back to the nearest earlier entry of this view, in
 * an unbroken run of entries this tab knows, that names that screen; else the
 * entry is rewritten. The view shows the screen itself; the traversal only
 * moves the history under it.
 */
export function backTo(v: ViewMode, s: string): void {
  if (!shown(v) || restoring) return;
  if (holding) {
    held.push({ call: () => backTo(v, s), asked: false });
    return;
  }
  for (let j = cur.i - 1; j >= 0; j--) {
    const k = known.get(j);
    if (!k || k.v !== v) break;
    if (k.s === s) {
      opensAt = null;
      dropKeptToast();
      expecting = j;
      hold();
      window.history.go(j - cur.i);
      return;
    }
  }
  notePlace(v, s);
}

/**
 * An on-screen "Back" out of a view: the Back button's own step, to the nearest
 * earlier entry of another view, found as it was left. False when there is
 * none (the app opened here): the caller says where to go.
 */
export function backOut(): boolean {
  if (restoring || holding) return false;
  for (let j = cur.i - 1; j >= 0; j--) {
    const k = known.get(j);
    if (!k) return false;
    if (k.v === cur.v) continue;
    window.history.go(j - cur.i);
    return true;
  }
  return false;
}

/** The view this screen was opened from, or none: what comes before it is another screen of its own view, or not known. */
export function cameFrom(): ViewMode | null {
  for (let j = cur.i - 1; j >= 0; j--) {
    const k = known.get(j);
    if (!k) return null;
    // A sheet over this same screen is an entry too.
    if (k.v !== cur.v || k.s !== cur.s) return k.v === cur.v ? null : k.v;
  }
  return null;
}

/** The screen a view opens at as it mounts (a reload, Back / Forward into it); undefined = its own choice. Pure: an initializer may call it. */
export function placeToOpen(v: ViewMode): string | undefined {
  return opensAt === cur.i && cur.v === v ? cur.s : undefined;
}

/**
 * A view shows the screens Back / Forward (and `openFirst`) ask for while
 * it is mounted; `undefined` = as its tab would show it. It registers before
 * the page paints, and then shows the screen the entry names if that changed
 * after the view chose its first screen (a Forward pressed right after a
 * reload can land between a view's first render and its effects). `show`
 * must leave an unchanged screen as it is.
 */
export function useShowPlace(v: ViewMode, show: (s: string | undefined, dir: Dir) => void): void {
  const ref = useRef(show);
  useLayoutEffect(() => {
    ref.current = show;
  });
  useLayoutEffect(() => {
    const fn = (s: string | undefined, dir: Dir) => ref.current(s, dir);
    shows.set(v, fn);
    if (opensAt === cur.i && cur.v === v) fn(cur.s, 1);
    return () => {
      if (shows.get(v) === fn) shows.delete(v);
    };
  }, [v]);
}

/**
 * A view holding work in progress (a check under way, a Drill session with
 * answers, a Sprint with time left) says, when Back or Forward (or
 * `openFirst`) leaves it for `to`, what is kept — or null when there is nothing to
 * say (`to` shows the work itself, or nothing was answered). It may put the
 * work away there.
 */
export function useWorkKeeper(v: ViewMode, keep: ((to: HistoryEntry) => string | null) | null): void {
  const ref = useRef(keep);
  useEffect(() => {
    ref.current = keep;
  });
  const on = keep !== null;
  useEffect(() => {
    if (!on) return;
    const fn = (to: HistoryEntry) => ref.current?.(to) ?? null;
    keepers.set(v, fn);
    return () => {
      if (keepers.get(v) === fn) keepers.delete(v);
    };
  }, [v, on]);
}

/** The work left says it is kept: a toast whose Continue goes back the way the learner came (`back` entries). */
function offerReturn(message: string, back: number): void {
  keptToast = useToastStore.getState().addToast({
    type: 'info',
    message,
    duration: 8000,
    action: { label: i18n.t('backNav.continue'), onSelect: () => window.history.go(back) },
  });
}

/** Drop the layers that went without telling. */
function prune(): void {
  for (let k = layers.length - 1; k >= 0; k--) if (layers[k].live && !layers[k].live!()) layers.splice(k, 1);
}

/**
 * One entry per layer above what the entry on screen covers; one closed by its own control left its entry, which this reuses.
 * Also for those that could have none when they opened (a lesson or a song opened by its link, or still open after a reload:
 * nothing had been pressed yet). With one entry for them all, Back from a menu over the lesson closed the lesson too.
 */
function pushForLayers(): void {
  if (!armed || restoring) return;
  while (layers.length > cur.l) write({ ...cur, i: cur.i + 1, l: cur.l + 1 }, true);
}

function openLayer(layer: Layer): void {
  prune();
  layers.push(layer);
  if (holding) held.push({ call: pushForLayers, asked: false });
  else pushForLayers();
}

/**
 * A sheet or dialog: while `open`, Back closes it (calling `close`, what
 * Escape does) and moves nowhere else.
 */
export function useBackLayer(open: boolean, close: () => void): void {
  const ref = useRef(close);
  useEffect(() => {
    ref.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const layer: Layer = { close: () => ref.current() };
    openLayer(layer);
    return () => {
      const k = layers.indexOf(layer);
      if (k >= 0) layers.splice(k, 1);
      // It may close over another view than it opened on: the entry follows the view shown.
      const follow = () => {
        const view = useAppStore.getState().view;
        if (cur.v !== view) write({ ...cur, v: view, s: undefined }, false);
      };
      if (holding) held.push({ call: follow, asked: false });
      else follow();
    };
  }, [open]);
}

/** The same screen: the view and the screen inside it, exactly (an entry with no screen named is no screen of the view shown). */
function same(to: HistoryEntry, from: HistoryEntry): boolean {
  return to.v === from.v && to.s === from.s;
}

/** After Back / Forward changed the screen: focus to its heading in the main region, as a screen is met fresh (a screen reader reads its name). */
let focusing = 0;
function focusScreen(view: ViewMode): void {
  // The latest Back / Forward's screen only: an earlier one still looking would take focus from it.
  const turn = ++focusing;
  let tries = 0;
  // Focus still where it was (on the old screen, as it goes) or on the page body is lost focus; anywhere new, the learner (or a sheet giving focus back) put it.
  let before = document.activeElement;
  const main = document.getElementById('main-content');
  const look = () => {
    if (turn !== focusing) return;
    const active = document.activeElement;
    if (active && active !== before && active !== document.body && active.isConnected) return;
    const panel = document.getElementById(`${view}-panel`);
    const heading = panel && [...panel.querySelectorAll<HTMLElement>('h1, h2')].find((h) => !h.closest('[inert]'));
    if (!heading) {
      // Focus lost, or still where it was, waits on the main region at once — never on the page body (a
      // screen with no heading, Drill's question, left it there for two seconds: review 2, item 6); a
      // heading that comes in time still takes it.
      if ((!active || active === document.body || !active.isConnected || active === before) && main && active !== main) {
        main.focus({ preventScroll: true });
        before = main;
      }
      if (++tries < 120) requestAnimationFrame(look);
      return;
    }
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  };
  requestAnimationFrame(look);
}

function show(to: HistoryEntry, dir: Dir): void {
  restoring = true;
  try {
    const app = useAppStore.getState();
    opensAt = to.i;
    if (app.view !== to.v) {
      app.setView(to.v);
      if (to.v === 'explore') bringExploreBack(to.i);
    } else {
      shows.get(to.v)?.(to.s, dir);
    }
  } finally {
    restoring = false;
  }
}

/**
 * An entry the app did not write, met (a fragment link pushed it; a library;
 * one written before this module loaded): rewritten as ours, a copy of the
 * screen shown under the next index, with the address kept at `/`. Whatever
 * the app writes next lands on it as its own (before, a view's report wrote
 * our state, with a duplicate index, onto it: review A1).
 */
function adoptForeign(): void {
  if (isHistoryEntry(window.history.state)) return;
  for (const k of [...known.keys()]) if (k > cur.i) known.delete(k);
  cur = { ...cur, i: cur.i + 1 };
  known.set(cur.i, { v: cur.v, s: cur.s });
  try {
    window.history.replaceState(cur, '', window.location.pathname + window.location.search);
  } catch {
    // A browser that refuses: the entry stays foreign, which the equal-index rule makes safe.
  }
}

function onPopState(e: PopStateEvent): void {
  armed = false;
  travelled = true;
  if (!isHistoryEntry(e.state)) {
    adoptForeign();
    return;
  }
  const to = named(e.state);
  const from = cur;
  known.set(to.i, { v: to.v, s: to.s });
  if (expecting !== null && to.i === expecting) {
    // Our own traversal landed.
    expecting = null;
    cur = to;
    release(true);
    return;
  }
  expecting = null;
  const passed = passing !== null && to.i === passing;
  passing = null;
  if (passed && held.some((c) => c.asked)) {
    // A pass-over landed, and the learner opened a screen meanwhile: that
    // screen stands (the landing is not shown), and it goes after the landing.
    cur = to;
    release(true);
    return;
  }
  if (to.i === from.i) {
    // Back onto ours from an entry the app did not write: where the app already is.
    cur = to;
    release(false);
    if (!same(to, from)) show(to, -1);
    return;
  }
  const dir: Dir = to.i < from.i ? -1 : 1;
  // Sheets, dialogs and menus first, the top one first, as Escape does.
  prune();
  const extra = layers.length - to.l;
  if (dir < 0 && extra > 0) {
    for (const layer of layers.slice(-extra).reverse()) layer.close();
    if (same(to, from)) {
      cur = to;
      release(false);
    } else {
      // The layer had no entry of its own: stay where it was.
      expecting = from.i;
      hold();
      window.history.go(from.i - to.i);
    }
    return;
  }
  // Nothing new to show: on, in the same direction (at the first entry Back
  // leaves the app). Forward only onto an entry this tab knows is there: one
  // that goes nowhere would hold every write until a timeout (a sheet opened
  // meanwhile got no entry, and the next Back closed two).
  if (same(to, from)) {
    cur = to;
    if (dir > 0 && !known.has(to.i + 1)) {
      release(false);
      return;
    }
    passing = to.i + dir;
    hold();
    window.history.go(dir);
    return;
  }
  const kept = keepers.get(from.v)?.(to) ?? null;
  if (from.v === 'explore' && to.v !== 'explore') noteExploreLeft(from.i, useAppStore.getState());
  cur = to;
  dropKeptToast();
  show(to, dir);
  release(false);
  if (kept) offerReturn(kept, -dir);
  focusScreen(to.v);
}

/**
 * A view chosen in "⋯" while it is the one on screen: its first screen — the
 * theory lessons' list, the Quiz's question — as a screen of its own (Back
 * returns), through the same keepers as Back out of work under way.
 */
export function openFirst(v: ViewMode): void {
  if (cur.v !== v || cur.s === '' || !shows.has(v)) return;
  const kept = keepers.get(v)?.({ ...cur, i: cur.i + 1, s: '', l: 0 }) ?? null;
  goTo(v, '');
  shows.get(v)?.('', -1);
  if (kept) offerReturn(kept, -1);
}

/**
 * A "⋯" menu (ui/Menu.tsx, in the entry bundle, which cannot import this
 * module) is a layer too: its button opening it is seen here, in the capture
 * phase, and the layer lives while a menu is in the page. Back closes it as
 * its Escape does (a keydown on the menu).
 */
const openMenu = () => document.querySelector<HTMLElement>('[role="menu"]');
function onMenuButton(e: Event): void {
  const button = e.target instanceof Element ? e.target.closest('[aria-haspopup="menu"]') : null;
  if (!button || button.getAttribute('aria-expanded') === 'true') return;
  if (e instanceof KeyboardEvent && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  openLayer({
    live: () => openMenu() !== null,
    close: () => openMenu()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
  });
}

/**
 * A fragment link (the skip link's old form, or any other `href="#…"`) adds
 * an entry with no state of ours: it is rewritten as a copy of the screen it
 * shows, under the next index, and the address keeps no fragment (`/`). A
 * fragment met by Back / Forward (one written before this module loaded) is
 * left alone.
 */
function onHashChange(): void {
  adoptForeign();
}

/** Keys that are never an activation of their own, or are the browser's (Escape; with Ctrl, Alt or Meta, a shortcut). */
const NOT_ACTIVATING = new Set(['Escape', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'OS', 'CapsLock', 'NumLock', 'ScrollLock', 'Fn', 'FnLock', 'Hyper', 'Super', 'Symbol', 'SymbolLock', 'Dead', 'Unidentified', 'Process']);

/**
 * What arms a push: the HTML Standard's "activation triggering input event"
 * (html.spec.whatwg.org/multipage/interaction.html#user-activation-processing-model:
 * trusted keydown "provided the key is neither the Esc key nor a shortcut key
 * reserved by the user agent", mousedown, pointerdown for a mouse, pointerup
 * for anything else, touchend) — and of those, less (if in doubt, arm on
 * less: an entry pushed without an activation makes Chromium skip the whole
 * document, per the note cited above): no modifier key alone, no key with
 * Ctrl / Alt / Meta (the browser's shortcuts, Back among them), and no
 * touchend (it also ends a scroll; a tap's pointerup is enough). What the
 * browser itself says it counted is added by `arm`.
 */
export function activates(e: { isTrusted: boolean; type: string; key?: string; ctrlKey?: boolean; altKey?: boolean; metaKey?: boolean; pointerType?: string }): boolean {
  if (!e.isTrusted) return false;
  if (e.type === 'keydown') return !(NOT_ACTIVATING.has(e.key ?? '') || e.ctrlKey || e.altKey || e.metaKey);
  if (e.type === 'mousedown') return true;
  return e.type === 'pointerup' && e.pointerType !== 'mouse';
}

/**
 * Cmd / Ctrl+K as the very first input: Chromium counts it (tried on 30
 * December 2026), and `navigator.userActivation` says so. It says it once for
 * the whole page, so it is asked only until Back or Forward, after which only
 * a new activation counts.
 */
const counted = () => !travelled && navigator.userActivation?.hasBeenActive === true;

function arm(e: Event): void {
  if (activates(e as Event & { key?: string; pointerType?: string }) || (e.isTrusted && counted())) armed = true;
}

/** Back from another site into a page the browser kept whole (the back/forward cache: MDN, Window: pageshow event, `persisted`): a traversal, as above. A normal load arms nothing. */
export function onPageShow(e: PageTransitionEvent): void {
  if (!e.persisted) return;
  armed = false;
  travelled = true;
}

let installed = false;

/** Take the tab's history over (once; the module does it when it loads in a browser). */
export function installAppHistory(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const now = useAppStore.getState().view;
  // The view the page opened on: another may have been chosen while this file loaded.
  const view = openedOn() ?? now;
  const kept = isHistoryEntry(window.history.state) ? window.history.state : null;
  // A reload (or a return to an entry of this tab): the boot view came from
  // it (pickBootView); the view opens the screen it names as it mounts.
  const s = kept && kept.v === view ? kept.s : undefined;
  // The entries this tab knew before the reload (the app's own ← goes Back to them); with no entry of
  // ours (a first load, the error screen's resets), whatever record is left is not this place's: dropped.
  if (kept) loadKnown(kept);
  else dropKnown();
  write({ fm: 1, i: kept?.i ?? 0, v: view, s, l: 0 }, false);
  if (s !== undefined) opensAt = cur.i;
  window.addEventListener('popstate', onPopState);
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('pageshow', onPageShow);
  window.addEventListener('pagehide', saveKnown);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveKnown();
  });
  for (const type of ['keydown', 'mousedown', 'pointerup']) window.addEventListener(type, arm, true);
  document.addEventListener('click', onMenuButton, true);
  document.addEventListener('keydown', onMenuButton, true);
  useAppStore.subscribe((state, prev) => {
    const target = state.pendingLearnTarget;
    const deep = target !== null && target !== prev.pendingLearnTarget;
    if (state.view === prev.view && !deep) return;
    if (prev.view === 'explore' && state.view !== 'explore' && !restoring) noteExploreLeft(cur.i, prev);
    goTo(state.view, state.view === 'learn' && deep ? `module/${target.levelId}/${target.unitId}/${target.moduleId}` : undefined);
  });
  if (now !== view) {
    armed = counted();
    goTo(now, undefined);
  }
}

/** Test seam: forget everything (jsdom keeps one history for a whole file). */
export function resetAppHistoryForTests(): void {
  cur = { fm: 1, i: 0, v: useAppStore.getState().view, l: 0 };
  armed = false;
  travelled = false;
  restoring = false;
  expecting = null;
  passing = null;
  stepped = false;
  layers.length = 0;
  known.clear();
  exploreLeft.clear();
  toolWaits = undefined;
  opensAt = null;
  keptToast = null;
  holding = false;
  clearTimeout(holdTimer);
  held.length = 0;
}

/** Test seam: a user activation (jsdom's events are never trusted). */
export function armForTests(on = true): void {
  armed = on;
}

/** Test seam: armed now? */
export function isArmedForTests(): boolean {
  return armed;
}

installAppHistory();
