/**
 * "Notes have names": the seven white-key notes from C, pure. levelOneFacts.test.ts
 * checks them against the app's own scale of C and its fretboard.
 */
/** The seven names and the first again, as half steps from C. */
export const SEVEN: readonly number[] = [0, 2, 4, 5, 7, 9, 11];
export const UP: readonly number[] = [...SEVEN, 12];

/** The two Cs of the lesson's octave. */
export const BOTH: readonly number[] = [0, 12];

/** Names to find, C left out (it was the last screen's); another order the next time through. */
export const FIND: readonly (readonly number[])[] = [
  [4, 7, 2, 9, 5, 11],
  [7, 5, 11, 2, 9, 4],
];
/** A note to name, and the names to choose from. */
export const SAY: readonly { note: number; from: readonly number[] }[] = [
  { note: 0, from: [0, 4, 7] },
  { note: 7, from: [5, 7, 9] },
  { note: 4, from: [2, 4, 5] },
  { note: 9, from: [7, 9, 11] },
  { note: 5, from: [4, 5, 7] },
  { note: 2, from: [0, 2, 4] },
];
/** Questions asked in one go. */
export const ASKED = 4;
