import { describe, expect, it } from 'vitest';
import { HELD, listen, SILENCE, sung, way, type Target, type Voice } from '../practice/voice';

const STEP = 30;
/** Sings for so many milliseconds, a frame at a time; tells when the note was first held long enough. */
function sing(target: Target, how: (ms: number) => number | null, ms: number, from: Voice = SILENCE) {
  let voice = from;
  let done: number | null = null;
  const start = from.at || 1000;
  for (let t = STEP; t <= ms; t += STEP) {
    voice = listen(voice, target, how(t), start + t);
    if (done === null && voice.held >= HELD) done = t;
  }
  return { voice, done };
}
const C: Target = { note: 60 };

describe('a voice against a note', () => {
  it('counts in any octave, a little sharp or flat, once it has been held', () => {
    for (const midi of [36, 48, 60, 72, 84, 60.4, 59.6, 47.7]) {
      const { done } = sing(C, () => midi, 900);
      expect(done, String(midi)).toBeGreaterThanOrEqual(HELD);
      expect(done, String(midi)).toBeLessThan(HELD + 120);
    }
  });
  it('is not satisfied with a note beside it, however long', () => {
    for (const midi of [59, 61, 62, 60.6, 55, 66]) expect(sing(C, () => midi, 4000).done).toBeNull();
  });
  it('allows for vibrato and for a breath, not for sliding past', () => {
    expect(sing(C, (t) => 60 + 0.35 * Math.sin(t / 28), 1500).done).not.toBeNull();
    expect(sing(C, (t) => (t % 300 < 60 ? null : 60), 900).done).not.toBeNull();
    // Up from the G below to the F above in a second and a half: past C on the way.
    expect(sing(C, (t) => 55 + (10 * t) / 1500, 1500).done).toBeNull();
    expect(sing(C, (t) => (t % 400 < 200 ? 60 : null), 4000).done).toBeNull();
  });
  it('says the way only after a while, the nearest one, and nothing in silence', () => {
    expect(way(sing(C, () => 58, 300).voice)).toBeUndefined();
    expect(way(sing(C, () => 58, 900).voice)).toBe('higher');
    expect(way(sing(C, () => 46, 900).voice)).toBe('higher');
    expect(way(sing(C, () => 63, 900).voice)).toBe('lower');
    const quiet = sing(C, () => null, 900, sing(C, () => 63, 900).voice).voice;
    expect(way(quiet)).toBeUndefined();
    expect(quiet.cents).toBeNull();
  });
  it('from one note to the next: the old one held on is not the new one', () => {
    const first = sing(C, () => 48, 900).voice;
    const next = sing({ note: 64, before: { note: 60, sung: sung(first) } }, () => 48, 2000);
    expect(next.done).toBeNull();
    expect(way(next.voice)).toBe('higher');
    expect(sing({ note: 64 }, (t) => (t < 300 ? 48 : 52), 900, { ...first, held: 0 }).done).not.toBeNull();
  });
  it('an octave up has to be one, wherever the voice began', () => {
    const up: Target = { note: 72, before: { note: 60, sung: 48 } };
    expect(sing(up, () => 48, 2000).done).toBeNull();
    expect(way(sing(up, () => 48, 2000).voice)).toBe('higher');
    expect(sing(up, () => 60, 900).done).not.toBeNull();
    const down: Target = { note: 60, before: { note: 72, sung: 60 } };
    expect(sing(down, () => 60, 2000).done).toBeNull();
    expect(way(sing(down, () => 60, 2000).voice)).toBe('lower');
    expect(sing(down, () => 48, 900).done).not.toBeNull();
  });
  it('a frame that comes late is no proof that the note was held', () => {
    let voice = listen(SILENCE, C, 60, 1000);
    voice = listen(voice, C, 60, 5000);
    expect(voice.held).toBeLessThan(HELD);
  });
});
