/** The recorded classical guitar. What was recorded: `sound/sets/guitar.ts`; how it sounds: `sound/numbers.ts`. */
import { sampled } from './sound/instruments.ts';

export const {
  know,
  preload,
  playNote,
  startNote,
  stopNote,
  stopAll,
  cancelScheduled,
  tuned,
  setVolume,
  resumeContext,
  _resetForTesting,
} = sampled('guitar');
