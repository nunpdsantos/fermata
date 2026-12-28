/**
 * The app's own playing, as a hand would do it: a few milliseconds early or late, a little softer or stronger, the
 * first beat of the bar leaned on. The same tune is played the same way every time. Only for what is listened to:
 * never where a learner's time is judged, nor where two sounds are compared.
 */
import type { TimedNote } from '../../core/services/audio.ts';
import { HUMAN } from './numbers.ts';

/** Between −1 and 1, always the same for the same note of the same tune. */
function chance(i: number, salt: number): number {
  let x = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x ^= x >>> 13;
  return ((x >>> 0) / 0xffffffff) * 2 - 1;
}

/** `beat` is one beat in seconds; `bar` how many of them; `from` where the first bar begins: what is counted in before it stays exact. */
export function byHand(
  notes: readonly TimedNote[],
  { beat, bar = 4, from = 0 }: { beat: number; bar?: number; from?: number },
): TimedNote[] {
  return notes.map((n, i) => {
    if (n.volume === 0 || n.at < from - 0.02) return n;
    const place = (n.at - from) / beat;
    const near = Math.round(place);
    const on = Math.abs(place - near) < 0.1;
    const lean = on ? (((near % bar) + bar) % bar === 0 ? HUMAN.first : 1) : HUMAN.between;
    // Notes of one chord stay together: one hand plays them.
    const at = Math.max(0, n.at + (chance(Math.round(n.at * 1000), 1) * HUMAN.timeMs) / 1000);
    const volume =
      n.volume === undefined ? undefined : Math.min(1, n.volume * lean * (1 + chance(i, 2) * HUMAN.strength));
    return { ...n, at, ...(volume !== undefined && { volume }) };
  });
}
