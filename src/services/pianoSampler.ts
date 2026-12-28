/** The recorded piano. What was recorded: `sound/sets/piano.ts`; how it sounds: `sound/numbers.ts`. */
import { sampled } from './sound/instruments.ts';

export const {
  know,
  preload,
  playNote,
  startNote,
  stopNote,
  stopAll,
  cancelScheduled,
  setVolume,
  resumeContext,
  _resetForTesting,
} = sampled('piano');
