/** The recorded piano, in the sound that was chosen. What was recorded: `sound/sets/`; how it sounds: `sound/numbers.ts`. */
import { sampled } from './sound/instruments.ts';

export const {
  know,
  begin,
  choose,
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
