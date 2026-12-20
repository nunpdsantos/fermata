import { useAppStore } from '../state/store';
import { setStudio, showTopic, useStudio } from './session';
import { interpret } from './music';
import type { Chord, Note, ScaleType } from '../core/types/music';
import { symbolFor } from '../components/explore/progression/progressionModel';
import { isLooping, stopLoop } from '../components/explore/progression/loopController';
import { cancelScheduledAudio } from '../core/services/audio';
import { MODULE_INDEX } from '../data/moduleIndex';
import { getPitchClass } from '../core/constants/notes';
import { buildChord } from '../core/constants/chords';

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
export function launchLesson(id: string) {
  const m = MODULE_INDEX.find((x) => x.id === id);
  if (m) {
    setStudio({ panel: null });
    useAppStore.getState().openLearnTarget({ moduleId: m.id, levelId: m.level, unitId: m.unitId });
  }
}
export const compareMinor = (c: Chord) => buildChord(c.root, c.quality === 'minor' ? 'major' : 'minor');
export const cleanChord = (c: Chord) =>
  c.notes.filter((n, i) => c.notes.findIndex((x) => getPitchClass(x) === getPitchClass(n)) === i);
export function receiveSelection() {
  // Classic's search, share links and in-lesson actions use the same store.
  return useAppStore.subscribe((s, prev) => {
    if (s.view !== 'explore' || s.lessonLoan || isLooping()) return;
    const ui = useStudio.getState();
    if (
      s.instrument !== prev.instrument ||
      s.guitarTuningId !== prev.guitarTuningId ||
      s.capoFret !== prev.capoFret
    ) {
      cancelScheduledAudio();
      setStudio({ range: null, variant: 0 });
    }
    if (s.quickSearchOpen || prev.quickSearchOpen) {
      if (s.selectedChord && s.selectedChord !== prev.selectedChord) {
        const symbol = symbolFor(interpret(s.selectedChord, s.chordInversion).actual);
        setStudio({
          topic: 'chords',
          path: 'explore',
          panel: null,
          range: null,
          variant: 0,
          ...(symbol ? { symbol } : {}),
        });
      } else if (s.selectedKey !== prev.selectedKey || s.selectedScale !== prev.selectedScale) {
        setStudio({ topic: 'scales', path: 'explore', panel: null, range: null });
      }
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
