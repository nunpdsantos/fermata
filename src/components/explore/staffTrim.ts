import type { PitchedNote } from '../../core/types/music.ts';
import { staffInkBounds, staffLayout, staffPlan } from '../../utils/notationHelpers.ts';

/**
 * How much empty room the Explore staves can lose above and below (W11-B:
 * the workbench has to fit at 1440×900). VexFlow leaves four staff spaces of
 * headroom over the top line whatever the notes are; this measures, from the
 * same plan and layout StaffNotation draws, how far above the top line the
 * clef glyph and the highest note reach, and how far below the bottom line
 * the clef (and the guitar clef's little 8) and the lowest note reach — and
 * returns what can be trimmed with negative margins. Never trims ink.
 */
export function staffTrim(
  notes: readonly PitchedNote[],
  instrument: string,
  requestedHeight: number,
  keySignature?: string,
  engraving: { duration?: string; chord?: boolean } = {},
): { top: number; bottom: number; height: number } {
  const plan = staffPlan(notes, undefined, instrument, true);
  const options = { annotation: plan.annotation, duration: 'w', keySignature, ...engraving };
  const layout = staffLayout(plan.written, plan.clef, requestedHeight, options);
  const ink = staffInkBounds(plan.written, plan.clef, options);
  const top = Math.max(0, layout.staveY + ink.top - 4);
  const bottom = Math.max(0, layout.height - (layout.staveY + ink.bottom) - 2);
  return { top, bottom, height: layout.height };
}
