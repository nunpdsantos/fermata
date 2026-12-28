/** The piano and the guitar of the app, with the recordings it is shipped with: what is fetched, and in which order. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { installMockAudioContext } from '../../../test/mockAudioContext';
import { sampled } from '../instruments';
import guitar from '../sets/guitar';
import piano from '../sets/piano';

afterEach(() => vi.unstubAllGlobals());

describe.each([['piano', piano], ['guitar', guitar]] as const)('the %s', (which, set) => {
  it('fetches nothing until it is asked to, then its first notes, then the hall and the rest', async () => {
    installMockAudioContext(0);
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (address: string) => {
      asked.push(address);
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
    });
    const voice = sampled(which);
    voice._resetForTesting();
    voice.know();
    await new Promise((done) => setTimeout(done, 20));
    expect(asked).toEqual([]);
    expect(voice.playNote(60, 0, 1, 0.6)).toBe(false);
    await Promise.all([voice.preload(), voice.preload()]);
    expect(asked.slice(0, set.first.length)).toEqual(set.first.map((f) => set.base + f));
    await vi.waitFor(() => expect(asked).toContain(set.room));
    await vi.waitFor(() => expect(asked).toHaveLength(set.rows.length + (set.releases?.length ?? 0) + 1));
    expect(new Set(asked).size).toBe(asked.length);
    expect(voice.playNote(60, 0, 1, 0.6)).toBe(true);
    voice._resetForTesting();
  });
}); // prettier-ignore
