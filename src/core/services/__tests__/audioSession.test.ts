import { afterEach, describe, expect, it, vi } from 'vitest';
import { claimSound, soundWhileListening } from '../audioSession';
import { wakeContext } from '../wakeAudio';

const phone = (session: object | undefined) => vi.stubGlobal('navigator', { audioSession: session });

afterEach(() => {
  soundWhileListening(false);
  vi.unstubAllGlobals();
});

describe('an iPhone with its ring switch on silent', () => {
  it('is told the page plays, as soon as a sound is asked for', async () => {
    const session = { type: 'auto' };
    phone(session);
    await wakeContext({ state: 'running' } as AudioContext);
    expect(session.type).toBe('playback');
  });

  it('is told of the microphone while it is open, whatever is played meanwhile, and then put back', () => {
    const session = { type: 'playback' };
    phone(session);
    soundWhileListening(true);
    expect(session.type).toBe('play-and-record');
    claimSound();
    expect(session.type).toBe('play-and-record');
    soundWhileListening(false);
    expect(session.type).toBe('playback');
  });

  it('is told once, not at every touch', () => {
    const set = vi.fn();
    let type = 'auto';
    phone({
      get type() {
        return type;
      },
      set type(kind: string) {
        set(kind);
        type = kind;
      },
    });
    claimSound();
    claimSound();
    expect(set).toHaveBeenCalledTimes(1);
  });

  it('changes nothing in a browser that has no such thing, or refuses', () => {
    phone(undefined);
    expect(claimSound).not.toThrow();
    phone(Object.defineProperty({}, 'type', { get: () => 'auto', set: () => { throw new Error('no'); } }));
    expect(claimSound).not.toThrow();
  });
});
