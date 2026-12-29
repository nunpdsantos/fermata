/** The way out: nothing goes past the ceiling, and quiet things go through as they are. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROOM, SOUNDS } from '../numbers';
import { _outputForTesting, bent, bus, context, openHall, setVolume } from '../output';
import { installMockAudioContext } from '../../../test/mockAudioContext';

afterEach(() => {
  _outputForTesting(null);
  vi.unstubAllGlobals();
});

describe('the ceiling', () => {
  it('leaves everything up to its bend exactly as it is', () => {
    for (const x of [0, 0.1, -0.5, ROOM.bendsFrom]) expect(bent(x)).toBe(x);
  });
  it('is never reached, goes up all the way, and has no corner', () => {
    let before = bent(0);
    for (let x = 0.001; x < 6; x += 0.001) {
      const y = bent(x);
      expect(y).toBeLessThan(1);
      expect(y).toBeGreaterThanOrEqual(before);
      expect(y - before).toBeLessThanOrEqual(0.001 + 1e-9);
      expect(bent(-x)).toBe(-y);
      before = y;
    }
    const slope = (bent(ROOM.bendsFrom + 1e-4) - ROOM.bendsFrom) / 1e-4;
    expect(slope).toBeCloseTo(1, 2);
  });
});

describe('one way out for both', () => {
  it('is one sound engine of the browser, with one volume', () => {
    installMockAudioContext(0);
    const made = vi.fn();
    const Real = globalThis.AudioContext;
    vi.stubGlobal('AudioContext', class extends Real {
      constructor() {
        super();
        made();
      }
    }); // prettier-ignore
    setVolume(0.4);
    expect(bus('piano')).not.toBe(bus('guitar'));
    context();
    expect(made).toHaveBeenCalledTimes(1);
  });
  it('the hall is fetched once; if it does not come, both are heard without it and it is asked for again', async () => {
    installMockAudioContext(0);
    const fetch = vi.fn(async () => ({ ok: false, status: 404 }));
    vi.stubGlobal('fetch', fetch);
    await openHall('/room.mp3');
    expect(fetch).toHaveBeenCalledTimes(1);
    fetch.mockImplementation(
      async () => ({ ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(8) }) as never,
    );
    await openHall('/room.mp3');
    // Not at every note: a while later.
    expect(fetch).toHaveBeenCalledTimes(1);
    vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 10_001);
    await openHall('/room.mp3');
    await openHall('/room.mp3');
    expect(fetch).toHaveBeenCalledTimes(2);
    vi.restoreAllMocks();
  });
});

describe.each(['clear', 'warm', 'deep'] as const)('the %s guitar on a phone', (name) => {
  const sound = SOUNDS.guitar[name];
  const made = (touch: boolean, wide: number, high: number) => {
    installMockAudioContext(0);
    const filters: string[] = [];
    const Real = globalThis.AudioContext;
    vi.stubGlobal('AudioContext', class extends Real {
      createBiquadFilter() {
        const filter = super.createBiquadFilter();
        filters.push('one');
        return filter;
      }
    }); // prettier-ignore
    vi.stubGlobal('matchMedia', () => ({ matches: touch }));
    vi.stubGlobal('screen', { width: wide, height: high });
    const way = bus('guitar', sound);
    // Made once, however many notes go through it.
    expect(bus('guitar', sound)).toBe(way);
    return filters.length;
  };
  it('has its own tone, held either way', () => {
    expect(made(true, 390, 844)).toBe(sound.phone!.tones.length);
    _outputForTesting(null);
    expect(made(true, 844, 390)).toBe(sound.phone!.tones.length);
  });
  it('and on a tablet or a computer the recorded one', () => {
    expect(made(true, 820, 1180)).toBe(0);
    _outputForTesting(null);
    expect(made(false, 1440, 900)).toBe(0);
  });
});
