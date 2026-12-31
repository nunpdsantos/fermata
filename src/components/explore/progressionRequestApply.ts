import type { ProgressionRequest } from '../../state/progressionRequest';
import { openProgressionPanel, setProgressionOffer } from '../../state/progressionPanel';
import { EMPTY_PROGRESSION, MAX_PROGRESSION_CHORDS, MAX_SAVED_SYMBOL_LENGTH, isBeats, isTempo } from '../../state/progressionSave';
import { useAppStore } from '../../state/store';

/**
 * Apply a request (state/progressionRequest.ts): open the panel; with chords,
 * load them when the learner has none (the same ones at the same tempo, or
 * with no tempo, change nothing), else OFFER them (and the tempo) —
 * the panel asks "Use these" / "Keep mine", so nothing saved is lost
 * silently. The chords go through the app's own chord parser (a symbol it
 * does not read is left out). Resolves once applied.
 */
export async function applyProgressionRequest(request: ProgressionRequest): Promise<void> {
  openProgressionPanel();
  const raw = Array.isArray(request.chords)
    ? request.chords.filter((s): s is string => typeof s === 'string' && s.length > 0 && s.length <= MAX_SAVED_SYMBOL_LENGTH).slice(0, MAX_PROGRESSION_CHORDS)
    : [];
  if (raw.length === 0) return;
  // The parser lives with the panel (a lazy chunk), not in Explore's own.
  const { readChords, presetSymbols } = await import('./progression/progressionModel');
  const symbols = presetSymbols(readChords(raw));
  if (symbols.length === 0) return;
  // The tempo and the length of a chord, as far as the request says them.
  const pace = {
    ...(isTempo(request.bpm) ? { bpm: request.bpm } : {}),
    ...(isBeats(request.beats) ? { beats: request.beats } : {}),
  };
  const s = useAppStore.getState();
  const mine = s.progression?.chords ?? [];
  const sameChords = mine.length === symbols.length && mine.every((m, i) => m === symbols[i]);
  if (mine.length === 0) {
    request.take?.();
    s.setProgression({ ...(s.progression ?? EMPTY_PROGRESSION), chords: symbols, ...pace });
    setProgressionOffer(null);
  } else if (sameChords && (pace.bpm ?? s.progression?.bpm) === s.progression?.bpm && (pace.beats ?? s.progression?.beats) === s.progression?.beats) {
    // The learner already has exactly these: nothing to ask.
    request.take?.();
    setProgressionOffer(null);
  } else {
    // Other chords, or the same chords at another pace: the saved one is
    // the learner's too, so it is offered, never replaced silently.
    setProgressionOffer({ chords: symbols, ...pace, ...(request.take ? { take: request.take } : {}) });
  }
}

