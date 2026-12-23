/**
 * "A tune by ear": what is played and found, pure. levelOneFacts.test.ts checks it.
 *
 * The tune is "Frère Jacques", printed by 1811 and older than that, so
 * nobody's property. Its four phrases are each sung twice.
 */
export interface Phrase {
  notes: readonly number[];
  beats: readonly number[];
}
export const PHRASES: readonly Phrase[] = [
  { notes: [0, 2, 4, 0], beats: [1, 1, 1, 1] },
  { notes: [4, 5, 7], beats: [1, 1, 2] },
  { notes: [7, 9, 7, 5, 4, 0], beats: [0.5, 0.5, 0.5, 0.5, 1, 1] },
  { notes: [0, -5, 0], beats: [1, 1, 2] },
];
/** Each phrase once: what the learner plays at the end. */
export const ONCE: readonly number[] = PHRASES.flatMap((p) => p.notes);
/** The whole tune as it is sung, each phrase twice. */
export const SUNG: Phrase = {
  notes: PHRASES.flatMap((p) => [...p.notes, ...p.notes]),
  beats: PHRASES.flatMap((p) => [...p.beats, ...p.beats]),
};
/** How far below its C the tune goes, and how far above. */
export const UNDER = 5;
export const OVER = 9;

/** Two notes, then three, then four to play back. */
export const ECHOES: readonly (readonly number[])[] = [
  [0, 4],
  [4, 2, 0],
  [0, 4, 7],
  [7, 5, 4, 0],
];
