import { describe, it, expect, vi } from 'vitest';
import { wakeContext, wakeOnTouch } from '../wakeAudio';

const context = (state: string) => ({ state, resume: vi.fn().mockResolvedValue(undefined) }) as unknown as AudioContext;

describe('waking the sound on a phone', () => {
  it.each(['suspended', 'interrupted'])('wakes a context that is %s', async (state) => {
    const ctx = context(state);
    await wakeContext(ctx);
    expect(ctx.resume).toHaveBeenCalledTimes(1);
  });

  it.each(['running', 'closed'])('leaves a context that is %s alone', async (state) => {
    const ctx = context(state);
    await wakeContext(ctx);
    expect(ctx.resume).not.toHaveBeenCalled();
  });

  it('wakes when the finger is lifted, not only when it is put down, and survives a refusal', async () => {
    const wake = vi.fn().mockRejectedValue(new Error('not allowed'));
    wakeOnTouch(wake);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(wake).not.toHaveBeenCalled();
    for (const [i, type] of ['pointerup', 'touchend', 'click', 'keydown'].entries()) {
      document.body.dispatchEvent(new Event(type, { bubbles: true }));
      expect(wake).toHaveBeenCalledTimes(i + 1);
    }
    await Promise.resolve();
  });
});
