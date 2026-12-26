import { describe, expect, it } from 'vitest';
import { judge, pace } from '../lesson/pulse';
import { judgeTune } from '../lesson/staff';
import { slipOf } from '../lesson/useNearly';

const BEATS = [1, 2, 3, 4, 5, 6, 7, 8];
const tapped = (...taps: number[]) => slipOf(judge(taps, BEATS, { gap: 1 }));

describe('why a rhythm did not come out', () => {
  it('nothing was tapped, some were missing, or there were too many', () => {
    expect(tapped()).toBe('none');
    expect(tapped(1, 2, 3, 4, 5)).toBe(-3);
    expect(tapped(1, 1.5, 2, 3, 4, 5, 6, 7, 8)).toBe(1);
  });
  it('all there, and some early, some late, or both', () => {
    expect(tapped(1, 2, 2.65, 4, 4.65, 6, 6.65, 8)).toBe('early');
    expect(tapped(1, 2, 3.35, 4, 5.35, 6, 7.35, 8)).toBe('late');
    expect(tapped(1, 2, 2.65, 4, 5.35, 6, 6.65, 8)).toBe('both');
  });
  it('all between the beats is not nearly right', () => {
    const between = Array.from({ length: 8 }, (_, i) => 2.93 + i * 0.6525);
    const beats = Array.from({ length: 8 }, (_, i) => 2.608 + i * 0.6525);
    expect(slipOf(judge(between, beats))).toBe('apart');
  });
  it('taps in pairs are uneven, not fast; a quick even beat is fast', () => {
    expect(pace([0, 0.2, 1.4, 1.6, 3.2, 3.35, 4.8, 5]).is).toBe('uneven');
    expect(pace([0, 0.2, 0.9, 1.1, 1.8, 2, 2.7, 2.9]).is).toBe('uneven');
    expect(pace([0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4]).is).toBe('fast');
    expect(pace([0, 2, 4, 6, 8, 10, 12, 14]).is).toBe('slow');
  });
  it('counts the notes of a tune, not its beats: one tap for a half note', () => {
    const tune = { notes: [0, 0, 0, 0, 0, 0], beats: [2, 1, 1, 2, 1, 1] };
    const taps = [0, 1, 2, 3, 4, 5, 6, 7].map((t) => ({ t, n: 0 }));
    expect(slipOf(judgeTune(taps, tune, 0, 1, 'rhythm'))).toBe(2);
  });
});
