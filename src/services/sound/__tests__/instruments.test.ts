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
it('a list of recordings, or a hall, that did not come is asked for again', async () => {
  installMockAudioContext(0);
  const asked: string[] = [];
  let online = false;
  vi.stubGlobal('fetch', async (address: string) => {
    asked.push(address);
    if (!online && address === piano.room) throw new Error('offline');
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
  });
  const voice = sampled('piano');
  voice._resetForTesting();
  const halls = () => asked.filter((a) => a === piano.room).length;
  await voice.preload();
  await vi.waitFor(() => expect(halls()).toBe(1));
  online = true;
  const later = performance.now() + 10_001;
  vi.spyOn(performance, 'now').mockReturnValue(later);
  await voice.preload();
  await voice.preload();
  expect(halls()).toBe(2);
  vi.restoreAllMocks();
  voice._resetForTesting();
});
