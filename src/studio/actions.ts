import { useAppStore } from '../state/store';
import { openFirst } from '../state/appHistory';
import { useLearnSessionStore } from '../state/learnSessionStore';
import { setStudio, showTopic, useStudio, type Subject } from './session';
import { interpret } from './music';
import type { Chord, Note, ScaleType } from '../core/types/music';
import {
  keyChords,
  panelKeyFor,
  readChords,
  scaleForKey,
  symbolFor,
} from '../components/explore/progression/progressionModel';
import { findKeys } from '../core/utils/progression/findKeys';
import { isLooping, stopLoop } from '../components/explore/progression/loopController';
import { cancelScheduledAudio } from '../core/services/audio';
import { MODULE_INDEX } from '../data/moduleIndex';
import { getPitchClass } from '../core/constants/notes';
import { homeOf } from '../utils/queryExecutorChords';
import { buildChord } from '../core/constants/chords';
import { DEFAULT_BEATS, DEFAULT_BPM } from '../state/progressionSave';

export function selectChord(c: Chord, inv = 0, variant = 0) {
  stopLoop();
  const { plain, inversion, actual } = interpret(c, inv);
  const symbol = symbolFor(actual);
  showTopic('chords');
  setStudio({ variant, ...(symbol ? { symbol } : {}) });
  useAppStore.setState({ selectedChord: plain, chordInversion: inversion });
}
export function selectScale(root: Note, scale: ScaleType) {
  const app = useAppStore.getState();
  app.setKey(root);
  app.setScale(scale);
  setStudio({ panel: null, range: null });
}
export const EXAMPLE = { chords: ['C', 'G', 'Am', 'F'], beats: DEFAULT_BEATS, bpm: DEFAULT_BPM };
/** The example progression, in the key that is on: Studio's own, which gives way to the learner's. */
export function startSong() {
  const { selectedKey, selectedScale, setProgression } = useAppStore.getState();
  const diatonic = keyChords(panelKeyFor(selectedKey, selectedScale).key);
  const chords = [0, 4, 5, 3].map((i) => symbolFor(diatonic[i].chord));
  if (!chords.every((x): x is string => !!x)) return;
  setProgression({ ...EXAMPLE, chords });
  setStudio({ made: chords.join(' ') });
}
/** One of Explore's subjects, ready to be looked at: with no progression yet, one in the key on screen. */
export function openSubject(topic: Subject) {
  const { selectedKey, selectedScale, progression } = useAppStore.getState();
  const { key } = panelKeyFor(selectedKey, selectedScale);
  if (topic === 'progressions' && !progression) startSong();
  if (topic === 'keys' && !['major', 'natural_minor'].includes(selectedScale))
    selectScale(key.root, key.mode === 'minor' ? 'natural_minor' : 'major');
  showTopic(topic);
}
export function launchLesson(id: string) {
  const m = MODULE_INDEX.find((x) => x.id === id);
  if (m) {
    setStudio({ panel: null });
    useAppStore.getState().openLearnTarget({ moduleId: m.id, levelId: m.level, unitId: m.unitId });
  }
}
/** The theory lessons by their own name: the list of them, which offers the one that was open (LevelsOverview.tsx). */
export function openLibrary() {
  if (useAppStore.getState().view === 'learn') return openFirst('learn');
  useLearnSessionStore.getState().setScreen(null);
  useAppStore.getState().setView('learn');
}
export const compareMinor = (c: Chord) => buildChord(c.root, c.quality === 'minor' ? 'major' : 'minor');
export const cleanChord = (c: Chord) =>
  c.notes.filter((n, i) => c.notes.findIndex((x) => getPitchClass(x) === getPitchClass(n)) === i);
/** Whether `next` is `prev` with at most one chord added, taken out or changed: the same song, being edited. */
function edited(prev: readonly string[], next: readonly string[]) {
  const left = [...prev];
  const shared = next.filter((c) => {
    const at = left.indexOf(c);
    if (at < 0) return false;
    left.splice(at, 1);
    return true;
  }).length;
  return shared >= Math.max(prev.length, next.length) - 1;
}
/**
 * The key a list of chords is read in: the one on screen while it holds every
 * chord, else the likeliest key that does. G D Em C is in G major, whatever
 * was being explored before. One that begins and ends on the chord of the key
 * on screen is at home in it, a chord from outside or not: G F C G in G major.
 * Null: leave the key as it is.
 */
export function keyOfSong(symbols: readonly string[], root: Note, scale: ScaleType) {
  const now = panelKeyFor(root, scale).key;
  const home = homeOf('chords: ' + symbols.join(' '));
  if (home && home.minor === (now.mode === 'minor') && getPitchClass(home.root) === getPitchClass(now.root))
    return null;
  const [best, ...rest] = findKeys(readChords(symbols));
  if (!best || best.outsideIndexes.length) return null;
  const current = [best, ...rest].find(
    (c) => c.key.mode === now.mode && getPitchClass(c.key.root) === getPitchClass(now.root),
  );
  return current?.outsideIndexes.length ? best.key : null;
}
export function receiveSelection() {
  // Classic's search, share links and in-lesson actions use the same store.
  return useAppStore.subscribe((s, prev) => {
    if (s.view !== 'explore' || s.lessonLoan || isLooping()) return;
    const ui = useStudio.getState();
    const song = s.progression?.chords ?? [];
    const before = prev.progression?.chords ?? [];
    if (song.length && song !== before && !edited(before, song)) {
      const found = keyOfSong(song, s.selectedKey, s.selectedScale);
      if (found) {
        // Scale first: setScale may respell the root, setKey keeps the one found.
        s.setScale(scaleForKey(found));
        s.setKey(found.root);
        return;
      }
    }
    if (
      s.instrument !== prev.instrument ||
      s.guitarTuningId !== prev.guitarTuningId ||
      s.capoFret !== prev.capoFret
    ) {
      cancelScheduledAudio();
      setStudio({ range: null, variant: 0 });
    }
    if (
      s.selectedChord &&
      (s.selectedChord !== prev.selectedChord || s.chordInversion !== prev.chordInversion) &&
      ui.topic === 'chords'
    ) {
      const symbol = symbolFor(interpret(s.selectedChord, s.chordInversion).actual);
      if (symbol) setStudio({ symbol });
    }
  });
}
