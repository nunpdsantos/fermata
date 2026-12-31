/**
 * Opening a shared link (wave 1, stream E). Loaded lazily by App.tsx, only
 * when the address carries share parameters (state/shareParams.ts).
 *
 * A link is the learner's own action, so it may change what Explore shows —
 * key, scale, chord, instrument — or open a lesson. Two rules:
 *
 *  1. Only what is valid is applied (services/shareLinkParse.ts); nothing
 *     invalid reaches the store. A link with nothing valid in it opens the app
 *     as usual, with one line saying so.
 *  2. It never discards work in progress (services/workInProgress.ts: a check
 *     under way, a Drill session with answers, a Sprint). Opening a lesson
 *     other than the one being checked would drop that check (LearnView
 *     clears a check whose lesson is left), and switching views mid-Sprint
 *     breaks its flow. So while there is work, NOTHING is applied: a toast
 *     says what the link opens and that Fermatina will offer it when the work
 *     is over; once it is (checked every 1.5 s) a second toast offers it with
 *     "Open" — nothing opens by itself. Choosing
 *     Open when work has started again waits again. The held link lives in
 *     this page only (the address bar was already cleaned): a reload drops it.
 *  3. It never pulls the learner back: one who, while the link was not yet
 *     applied (the work area showed the loading sign), went elsewhere or
 *     chose anything the link would set is offered the link with "Open"
 *     (App.tsx watches; asked at the moment of applying, after every wait).
 *     Work in progress comes first: then the link is held, and
 *     offered with "Open" once that is over, which keeps both rules.
 */
import i18n from '../i18n/index.ts';
import { useAppStore } from '../state/store.ts';
import { toast, useToastStore, type Toast } from '../state/toastStore.ts';
import { hasWorkInProgress } from './workInProgress.ts';
import { withGlyphs } from '../core/utils/accidentalGlyphs.ts';
import { getModuleTitle, loadModuleIndex } from '../data/moduleIndexI18n.ts';
import { parseShareLink, isEmptyTarget, type ShareTarget } from './shareLinkParse.ts';
import type { RawShareParams } from '../state/shareParams.ts';
import { setCapoFret } from '../state/capo.ts';
import { getTuningById } from '../core/constants/guitarTunings.ts';
import { requestProgression } from '../state/progressionRequest.ts';
import { selectChordAsWritten, inversionOfBass } from '../utils/chordSelection.ts';
import { showInExplore, useStudio } from '../studio/session.ts';
import { noteToString } from '../core/types/music.ts';

/** How often a held link checks whether the work is over. */
export const HELD_LINK_POLL_MS = 1500;

/** Work in progress: a link is held, never applied (rule 2). */
const busy = () => hasWorkInProgress();
const WAIT_TOAST_MS = 8000;
const UNREADABLE_TOAST_MS = 6000;

const t = (key: string, opts?: Record<string, unknown>) => i18n.t(key, opts) as string;

/**
 * Apply a valid target. A lesson link opens that lesson (openLearnTarget) and
 * sets the instrument; key / scale / chord beside a lesson are not applied
 * (the lesson drives the instrument, D-20). Otherwise Explore opens on the
 * link's key, scale and chord — the view first: leaving Learn gives back a
 * lesson's borrowed selection (lessonInstrument.ts), which must not land on
 * top of the link's.
 *
 * Wave 2: `capo` sets the capo; `prog` asks Explore for its Progression panel
 * (state/progressionRequest.ts) with the chords and tempo — Explore's host
 * loads them, or offers them when the learner has a progression of their own.
 * Offered chords change nothing until they are taken: their key, instrument,
 * capo and tuning go along as `take`.
 */
export function applyShareTarget(target: ShareTarget): void {
  if (target.prog) {
    if (useAppStore.getState().view !== 'explore') useAppStore.getState().setView('explore');
    showInExplore('progressions');
    const mine = useAppStore.getState().progression?.chords ?? [];
    // None of their own yet, or the example the app itself put there.
    const free = mine.length === 0 || mine.join(' ') === useStudio.getState().made;
    if (free) set(target);
    requestProgression({
      chords: target.prog,
      ...(target.bpm !== undefined ? { bpm: target.bpm } : {}),
      ...(target.beats ? { beats: target.beats } : {}),
      ...(free ? {} : { take: () => set(target) }),
    });
    return;
  }
  if (target.lesson) {
    play(target);
    useAppStore.getState().openLearnTarget(target.lesson);
    return;
  }
  if (!target.key && !target.scale && !target.chord) return play(target);
  if (useAppStore.getState().view !== 'explore') useAppStore.getState().setView('explore');
  // On the link's own subject, wherever the learner is by now: home too.
  showInExplore(target.chord ? 'chords' : target.scale ? 'scales' : 'keys');
  set(target);
}
/** What the link is played on. */
function play(target: ShareTarget): void {
  const s = useAppStore.getState();
  if (target.inst && target.inst !== s.instrument) s.setInstrument(target.inst);
  if (target.capo !== undefined) setCapoFret(target.capo);
  if (target.tuning) s.setGuitarTuningId(target.tuning);
}
/** All that a link sets in Explore. */
function set(target: ShareTarget): void {
  play(target);
  // Scale before key: setScale never respells, so the link's spelling stands.
  if (target.scale) useAppStore.getState().setScale(target.scale);
  if (target.key) useAppStore.getState().setKey(target.key);
  // A slash chord whose bass is a chord tone opens as that inversion
  // (C/E = first: utils/chordSelection.ts); otherwise `inv` sets it — after
  // the chord (selecting a chord resets it), and not in Simple view, which has
  // no inversions and resets them (wave 1).
  if (target.chord) selectChordAsWritten(target.chord);
  if (target.chord && target.inversion && inversionOfBass(target.chord) === null) {
    useAppStore.getState().setChordInversion(target.inversion);
  }
}

/** "D Major, the A chord, on the guitar" / "the lesson “The Major Scale”", in the app's language. */
export function describeShareTarget(target: ShareTarget): string {
  const lang = i18n.language || 'en';
  if (target.lesson) {
    const title = getModuleTitle(target.lesson.moduleId, lang) ?? target.lesson.moduleId;
    return [t('share.target.lesson', { title }), target.inst && t(`share.target.${target.inst}`)].filter(Boolean).join(', ');
  }
  const parts: string[] = [];
  if (target.key || target.scale) {
    const s = useAppStore.getState();
    const key = target.key ?? s.selectedKey;
    const scale = target.scale ?? s.selectedScale;
    parts.push(`${withGlyphs(key)} ${t(`scaleName.${scale}`)}`);
  }
  if (target.chordSymbol) {
    // An inversion is named by its bass, as a chord sheet does: "C/E".
    const bass = target.chord && target.inversion && !target.chord.bassNote ? target.chord.notes[target.inversion] : undefined;
    parts.push(t('share.target.chord', { chord: withGlyphs(`${target.chordSymbol}${bass ? `/${noteToString(bass)}` : ''}`) }));
  }
  if (target.prog) parts.push(t('progression.target', { chords: target.prog.map((c) => withGlyphs(c)).join(' ') }));
  if (target.capo !== undefined && target.capo > 0) parts.push(t('progression.targetCapo', { fret: target.capo }));
  if (target.tuning) parts.push(t('progression.targetTuning', { name: getTuningById(target.tuning).name }));
  if (target.inst) parts.push(t(parts.length ? `share.target.${target.inst}` : `share.target.${target.inst}Alone`));
  return parts.join(', ');
}

let held: ShareTarget | null = null;
let poll: ReturnType<typeof setInterval> | null = null;
let waitToastId: string | null = null;

function stopPolling(): void {
  if (poll !== null) clearInterval(poll);
  poll = null;
}

/** The message about a link that is on the screen: said again when the language changes, the lesson's title with it. */
let said: { id: string; target: ShareTarget; words: () => Pick<Toast, 'message' | 'action'> } | null = null;
function say(target: ShareTarget, duration: number, words: () => Pick<Toast, 'message' | 'action'>): string {
  const id = useToastStore.getState().addToast({ type: 'info', duration, ...words() });
  said = { id, target, words };
  i18n.off('languageChanged', sayAgain);
  i18n.on('languageChanged', sayAgain);
  return id;
}
async function sayAgain(lang: string): Promise<void> {
  if (said?.target.lesson) await loadModuleIndex(lang).catch(() => null);
  if (said && i18n.language === lang) useToastStore.getState().rewordToast(said.id, said.words());
}

function offerWhenFree(target: ShareTarget): void {
  held = target;
  stopPolling();
  waitToastId = say(target, WAIT_TOAST_MS, () => ({ message: t('share.waiting', { target: describeShareTarget(target) }) }));
  poll = setInterval(() => {
    if (busy()) return;
    stopPolling();
    const ready = held;
    held = null;
    if (!ready) return;
    if (waitToastId) useToastStore.getState().removeToast(waitToastId);
    waitToastId = null;
    offerReady(ready);
  }, HELD_LINK_POLL_MS);
}

/** "Ready to open the link: …" with "Open": nothing opens by itself. */
function offerReady(target: ShareTarget): void {
  // Stays until the learner opens it or dismisses it.
  say(target, 0, () => ({
    message: t('share.ready', { target: describeShareTarget(target) }),
    action: { label: t('share.open'), onSelect: () => openNowOrWait(target) },
  }));
}

/** "Open" on the offer: apply, unless work has started again — then wait again. */
export function openNowOrWait(target: ShareTarget): void {
  if (busy()) offerWhenFree(target);
  else applyShareTarget(target);
}

export type OpenResult = 'applied' | 'held' | 'offered' | 'unreadable';

/**
 * Open the link the page was started with (App.tsx, at boot, after the boot
 * view is set). `asTyped` = the address read without the fragment recovery
 * (see parseShareLink). `moved()`, asked once, at the moment of deciding
 * (after the lesson titles below have loaded): has the learner gone elsewhere
 * or chosen something the link would set since it began? Then the link is
 * offered with "Open", never applied over that. Never throws.
 */
export async function openShareLink(raw: RawShareParams | null, asTyped?: RawShareParams | null, moved?: () => boolean): Promise<OpenResult> {
  let target: ShareTarget = {};
  try {
    target = parseShareLink(raw, asTyped);
  } catch {
    target = {};
  }
  if (isEmptyTarget(target)) {
    toast(t('share.unreadable'), 'info', UNREADABLE_TOAST_MS);
    return 'unreadable';
  }
  // A lesson's title in the learner's language, for the toasts (English if
  // that index cannot load).
  if (target.lesson) await loadModuleIndex(i18n.language || 'en').catch(() => null);
  // Asked once, now (it also ends App's watch). Work in progress wins
  // over it: held, then offered with "Open" once over (rules 2 and 3).
  const elsewhere = moved?.();
  if (busy()) {
    offerWhenFree(target);
    return 'held';
  }
  if (elsewhere) {
    offerReady(target);
    return 'offered';
  }
  try {
    applyShareTarget(target);
  } catch {
    // A store action failing must not take the app down with it.
  }
  return 'applied';
}

/** Test seam: the link waiting for the work to end, if any. */
export function heldShareTarget(): ShareTarget | null {
  return held;
}

/** Test seam: forget any held link and stop watching. */
export function resetShareLinkOpen(): void {
  held = null;
  waitToastId = null;
  said = null;
  i18n.off('languageChanged', sayAgain);
  stopPolling();
}
