import { describe, expect, it } from 'vitest';
import { fromTheMiddle } from '../fromTheMiddle';

const ladder = Array.from({ length: 30 }, (_, i) => ({ midi: 21 + 3 * i }));

describe('the order recordings are fetched in', () => {
  it('begins in the middle of the instrument and brings every one, once', async () => {
    const asked: number[] = [];
    await fromTheMiddle(ladder, async ({ midi }) => void asked.push(midi));
    expect(asked.slice(0, 5).sort()).toEqual([60, 63, 66, 69, 72]);
    expect([...asked].sort((a, b) => a - b)).toEqual(ladder.map((x) => x.midi));
  });

  it('asks for six at a time, so the first ones do not share the line with the rest', async () => {
    let open = 0;
    let most = 0;
    await fromTheMiddle(ladder, async () => {
      most = Math.max(most, ++open);
      await Promise.resolve();
      open--;
    });
    expect(most).toBe(6);
  });
});
