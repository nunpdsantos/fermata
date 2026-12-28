import { describe, expect, it } from 'vitest';
import { tone } from '../../../studio/music';
import { byHand } from '../human';
import { HUMAN } from '../numbers';

const beat = 0.5;
const line = Array.from({ length: 16 }, (_, i) => ({
  note: tone(60 + i),
  at: 1 + i * 0.25,
  duration: 0.2,
  volume: 0.6,
}));
const played = byHand(line, { beat, bar: 4, from: 1 });

describe("the app's own hand", () => {
  it('is a few milliseconds off, never out of order, and changes nothing else', () => {
    played.forEach((n, i) => {
      expect(Math.abs(n.at - line[i].at)).toBeLessThanOrEqual(HUMAN.timeMs / 1000);
      expect(n.note).toBe(line[i].note);
      expect(n.duration).toBe(line[i].duration);
      if (i) expect(n.at).toBeGreaterThan(played[i - 1].at);
    });
    expect(new Set(played.map((n, i) => (n.at - line[i].at).toFixed(5))).size).toBeGreaterThan(8);
  });
  it('leans on the first beat of a bar and lets what is between the beats go by', () => {
    const mean = (which: (i: number) => boolean) => {
      const some = played.filter((_, i) => which(i)).map((n) => n.volume!);
      return some.reduce((a, b) => a + b) / some.length;
    };
    // Every eighth note is a first beat; every odd one falls between two beats.
    expect(mean((i) => i % 8 === 0)).toBeGreaterThan(mean((i) => i % 2 === 0 && i % 8 !== 0));
    expect(mean((i) => i % 2 === 0)).toBeGreaterThan(mean((i) => i % 2 === 1));
  });
  it('plays the same tune the same way every time, and a chord together', () => {
    expect(byHand(line, { beat, from: 1 })).toEqual(byHand(line, { beat, from: 1 }));
    const chord = byHand(
      [60, 64, 67].map((n) => ({ note: tone(n), at: 2, duration: 1, volume: 0.6 })),
      { beat },
    );
    expect(new Set(chord.map((n) => n.at)).size).toBe(1);
  });
  it('leaves rests, a count-in and unsaid loudness alone, and is never louder than all there is', () => {
    const [rest, counted, plain, full] = byHand(
      [
        { note: tone(60), at: 3, duration: 1, volume: 0 },
        { note: tone(60), at: 0.5, duration: 0.1, volume: 0.8 },
        { note: tone(60), at: 3, duration: 1 },
        { note: tone(60), at: 1, duration: 1, volume: 1 },
      ],
      { beat, from: 1 },
    );
    expect(rest).toEqual({ note: tone(60), at: 3, duration: 1, volume: 0 });
    expect(counted.at).toBe(0.5);
    expect(counted.volume).toBe(0.8);
    expect(plain).not.toHaveProperty('volume');
    expect(full.volume).toBeLessThanOrEqual(1);
  });
});
