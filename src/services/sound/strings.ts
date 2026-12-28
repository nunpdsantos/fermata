/**
 * The six strings as a hand uses them: which one a note is played on when nobody says, and which free ones ring with
 * a note played elsewhere.
 */
import { HAND } from './numbers.ts';

/** What sounds, or will: from when, and until it is let go. */
export interface Sounding {
  midi: number;
  string?: number;
  at: number;
  end: number;
}
export const STANDARD: readonly number[] = [40, 45, 50, 55, 59, 64];

/**
 * The string nearest to the nut that has the note, unless it would take a note of the same chord away; one that cuts a
 * note short is used only when no other is near. `undefined`: no string is left, and the note takes none away.
 */
export function stringFor(
  midi: number,
  at: number,
  opens: readonly number[],
  sounding: readonly Sounding[],
): number | undefined {
  let best: { string: number; cost: number } | undefined;
  opens.forEach((open, string) => {
    const fret = midi - open;
    if (fret < 0 || (fret > HAND.reach && string < opens.length - 1)) return;
    const here = sounding.filter((s) => s.string === string);
    if (here.some((s) => Math.abs(s.at - at) < HAND.chordS)) return;
    const cut = here.some((s) => s.at < at && s.end > at + 0.1);
    const cost = fret + (cut ? HAND.cutting : 0);
    if (!best || cost < best.cost) best = { string, cost };
  });
  return best?.string;
}

/** Two strings answer each other where a harmonic of one is a harmonic of the other: half steps apart, and how well. */
const ANSWERS: Readonly<Record<number, { of: number; share: number }>> = {
  [-24]: { of: 4, share: 0.35 },
  [-19]: { of: 3, share: 0.5 },
  [-12]: { of: 2, share: 0.7 },
  0: { of: 1, share: 1 },
  7: { of: 2, share: 0.3 },
  12: { of: 1, share: 0.8 },
  19: { of: 1, share: 0.55 },
  24: { of: 1, share: 0.4 },
};
export interface Answer {
  midi: number;
  string?: number;
  /** The one harmonic both have, in Hz: all that is heard of it. */
  hz: number;
  share: number;
}
export const hzOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** Of the strings free to ring, the two that answer a note best. */
export function answering(
  midi: number,
  free: readonly { midi: number; string?: number }[],
  most = 2,
): Answer[] {
  return free
    .flatMap((s) => {
      const answer = ANSWERS[midi - s.midi];
      return answer ? [{ ...s, hz: hzOf(midi) * answer.of, share: answer.share }] : [];
    })
    .sort((a, b) => b.share - a.share)
    .slice(0, most);
}
