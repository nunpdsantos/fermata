/** The piano and the guitar of the app, with the recordings it is shipped with: what is fetched, and in which order. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { installMockAudioContext } from '../../../test/mockAudioContext';
import { sampled } from '../instruments';
import guitar from '../sets/guitar';
import deep from '../sets/guitar-deep';
import warm from '../sets/guitar-warm';
import piano from '../sets/piano';
import { SOUNDS } from '../numbers';
import { closest, forTouch, strengthFor, unpacked } from '../recordings';

afterEach(() => vi.unstubAllGlobals());

describe.each([
  // The warm sound of both: the piano's takes softer recordings of the same grand.
  ['piano', piano, forTouch(unpacked(piano), SOUNDS.piano.warm.numbers.touch).first],
  ['guitar', warm, warm.first],
] as const)('the %s', (which, set, first) => {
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
    expect(asked.slice(0, first.length)).toEqual(first.map((f) => set.base + f));
    await vi.waitFor(() => expect(asked).toContain(set.room));
    await vi.waitFor(() => expect(asked).toHaveLength(set.rows.length + (set.releases?.length ?? 0) + 1));
    expect(new Set(asked).size).toBe(asked.length);
    expect(voice.playNote(60, 0, 1, 0.6)).toBe(true);
    voice._resetForTesting();
  });
}); // prettier-ignore
it('every sound comes first with the recordings a tap takes', () => {
  // A tap's loudness (docs/guide/instruments-and-audio.md).
  const TAP = 0.65;
  for (const [set, { numbers }] of [
    [piano, SOUNDS.piano.clear],
    [piano, SOUNDS.piano.warm],
    [warm, SOUNDS.guitar.warm],
  ] as const) {
    const { first, recordings, strengths } = forTouch(unpacked(set), numbers.touch);
    expect(new Set(first).size).toBe(set.first.length);
    expect(recordings).toHaveLength(set.rows.length);
    for (const file of first) {
      const { midi, string } = recordings.find((r) => r.file === file)!;
      const strength = strengthFor(TAP * (numbers.touch ?? 1), strengths);
      expect(closest({ midi, string, strength }, recordings)!.file).toBe(file);
    }
  }
});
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

describe('another sound', () => {
  const server = (gone: (address: string) => boolean = () => false) => {
    installMockAudioContext(0);
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (address: string) => {
      asked.push(address);
      return { ok: !gone(address), arrayBuffer: async () => new ArrayBuffer(8) };
    });
    return asked;
  };
  const from = (asked: string[], set: { base: string }) => asked.filter((a) => a.startsWith(set.base));

  it('takes over once its first notes are there; until then the one there was is heard', async () => {
    const asked = server();
    const voice = sampled('guitar');
    voice._resetForTesting();
    await voice.preload();
    const coming = voice.choose('deep');
    expect(voice.playNote(60, 0, 1, 0.6)).toBe(true);
    expect(await coming).toBe(true);
    expect(from(asked, deep).slice(0, 2)).toEqual(deep.first.slice(0, 2).map((f) => deep.base + f));
    expect(voice.playNote(60, 0, 1, 0.6)).toBe(true);
    // Nothing more is fetched for the first one than what was on its way.
    const before = from(asked, warm).length;
    await vi.waitFor(() => expect(from(asked, deep)).toHaveLength(deep.rows.length));
    expect(from(asked, warm).length).toBeLessThanOrEqual(before + 2);
    expect(before).toBeLessThan(warm.rows.length);
    voice._resetForTesting();
  });
  it('that does not come changes nothing, and can be asked for again', async () => {
    let offline = true;
    const asked = server((address) => offline && address.startsWith(guitar.base));
    const voice = sampled('guitar');
    voice._resetForTesting();
    await voice.preload();
    expect(await voice.choose('clear')).toBe(false);
    expect(voice.playNote(60, 0, 1, 0.6)).toBe(true);
    offline = false;
    expect(await voice.choose('clear')).toBe(true);
    expect(from(asked, guitar).length).toBeGreaterThan(guitar.first.length);
    voice._resetForTesting();
  });
  it('asked for last is the one that stays', async () => {
    server();
    const voice = sampled('guitar');
    voice._resetForTesting();
    const both = [voice.choose('clear'), voice.choose('deep')];
    expect(await Promise.all(both)).toEqual([false, true]);
    // And back to the one it already has: at once, whatever is still on its way.
    const third = voice.choose('clear');
    expect(await voice.choose('deep')).toBe(true);
    expect(await third).toBe(false);
    voice._resetForTesting();
  });
  it('pressed twice is taken once, by the last press: the first does not cut it off when it comes', async () => {
    server();
    const voice = sampled('guitar');
    voice._resetForTesting();
    const twice = [voice.choose('deep'), voice.choose('deep')];
    expect(await Promise.all(twice)).toEqual([false, true]);
    expect(voice.playNote(60, 0, 1, 0.6)).toBe(true);
    voice._resetForTesting();
  });
  it('chosen on another visit is the only one fetched on this one', async () => {
    const asked = server();
    const voice = sampled('guitar');
    voice._resetForTesting();
    voice.tuned([38, 45, 50, 55, 59, 64]);
    voice.begin('deep');
    expect(asked).toEqual([]);
    await voice.preload();
    expect(asked.slice(0, 2)).toEqual(deep.first.slice(0, 2).map((f) => deep.base + f));
    expect(from(asked, warm)).toEqual([]);
    voice._resetForTesting();
    voice.begin('warm');
  });
});
