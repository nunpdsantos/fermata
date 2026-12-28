/** What comes first, how much is kept unpacked, and what happens when something does not come. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { _resetForTesting as nothingHeld, holdBackground } from '../../background';
import { LIMITS } from '../numbers';
import { unpacked, type PackedSet, type Row } from '../recordings';
import { _resetForTesting, beginning, mostBytes, Store, unpackedBytes } from '../store';
import { FakeContext, fakeServer, pianoSet } from './fake';

let context: FakeContext;
let server: ReturnType<typeof fakeServer>;
const was = { ...LIMITS };
const settle = () => new Promise((done) => setTimeout(done, 5));
function store(set: PackedSet = pianoSet(), missing?: (f: string) => boolean) {
  server = fakeServer(missing);
  vi.stubGlobal('fetch', vi.fn(server.fetch));
  return new Store(unpacked(set), () => context as unknown as BaseAudioContext);
}
/** Two seconds of stereo at a thousand a second, four bytes each. */
const ONE = 1000 * 2 * 4;

beforeEach(() => {
  context = new FakeContext();
  _resetForTesting();
  nothingHeld();
});
afterEach(() => {
  Object.assign(LIMITS, was);
  vi.unstubAllGlobals();
});

describe('the order in which recordings come', () => {
  const rows: Row[] = [
    ['near', 61, -1, 1, 1, 0, 0, 0],
    ['first', 60, -1, 1, 1, 0, 0, 0],
    ['far', 21, -1, 1, 1, 0, 0, 0],
    ['again', 60, -1, 1, 2, 0, 0, 0],
    ['loud', 60, -1, 2, 1, 0, 0, 0],
  ];
  const strengths = [0.2, 0.6, 1];
  const set: PackedSet = { base: '/s/', strengths, rows, first: ['first'], releases: [['up', 60, 0]] };
  it('first what a lesson begins with, then the small sounds of letting go, then the others as the set has them', async () => {
    const s = store(set);
    await s.load();
    expect(server.asked[0]).toBe('first');
    expect(s.ready('first')).toBe(true);
    await settle();
    expect(server.asked).toEqual(['first', 'up', 'near', 'far', 'again', 'loud']);
  });
  it('the rest is fetched but not unpacked until it is played', async () => {
    const s = store(set);
    await s.load();
    await settle();
    expect(context.unpacked).toEqual(['first']);
    expect(s.has('loud')).toBe(true);
    expect((await s.get('loud'))?.buffer).toMatchObject({ file: 'loud' });
  });
  it('to who asked for less data, only what comes first, and then what is played', async () => {
    vi.stubGlobal('navigator', { connection: { saveData: true } });
    const s = store(set);
    await s.load();
    await settle();
    expect(server.asked).toEqual(['first']);
    await s.get('loud');
    expect(server.asked).toEqual(['first', 'loud']);
  });
  it('the rest waits while an update goes in; what is played does not', async () => {
    holdBackground(60);
    const s = store(set);
    await s.load();
    await settle();
    expect(server.asked).toEqual(['first']);
    await s.get('loud');
    expect(server.asked).toEqual(['first', 'loud']);
    await vi.waitFor(() =>
      expect([...server.asked].sort()).toEqual(['again', 'far', 'first', 'loud', 'near', 'up']),
    );
  });
  it('never more than a few at once, and nothing twice', async () => {
    let now = 0;
    let most = 0;
    const s = store();
    const { fetch } = server;
    vi.stubGlobal('fetch', async (a: string) => {
      most = Math.max(most, ++now);
      const answer = await fetch(a);
      now--;
      return answer;
    });
    await Promise.all([s.load(), s.load(), s.get('k60')]);
    expect(most).toBeLessThanOrEqual(LIMITS.firstAtOnce + 1);
    expect(new Set(server.asked).size).toBe(server.asked.length);
  });
});

describe('what is kept unpacked', () => {
  it('stays under its limit: the one not heard for longest goes', async () => {
    LIMITS.phoneMB = LIMITS.otherMB = (ONE * 4) / 1e6;
    const s = store();
    for (const f of ['k21', 'k24', 'k27', 'k30']) await s.get(f);
    expect(unpackedBytes()).toBe(ONE * 4);
    s.take('k21');
    await s.get('k33');
    expect(unpackedBytes()).toBeLessThanOrEqual(mostBytes());
    expect(['k21', 'k24', 'k27', 'k30', 'k33'].filter(s.ready)).toEqual(['k21', 'k27', 'k30', 'k33']);
    // Its file is still here: heard again without the network.
    const asked = server.asked.length;
    expect(await s.get('k24')).not.toBeNull();
    expect(server.asked.length).toBe(asked);
  });
  it('is filled only half way ahead of the first note', async () => {
    LIMITS.phoneMB = LIMITS.otherMB = (ONE * 10) / 1e6;
    const s = store();
    await s.load();
    expect(context.unpacked.length).toBeGreaterThanOrEqual(5);
    // Those already on their way when the half was reached.
    expect(context.unpacked.length).toBeLessThanOrEqual(5 + LIMITS.firstAtOnce);
    expect(server.asked).toHaveLength(30);
  });
  it('is less on a phone than on a computer', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(mostBytes()).toBe(LIMITS.phoneMB * 1e6);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('navigator', { deviceMemory: 8 });
    expect(mostBytes()).toBe(LIMITS.otherMB * 1e6);
  });
});

describe('what does not come', () => {
  it('is asked for again the next time it is needed', async () => {
    let offline = true;
    const s = store(pianoSet(), () => offline);
    await s.load();
    expect(s.ready('k60')).toBe(false);
    expect(await s.get('k60')).toBeNull();
    offline = false;
    expect(await s.get('k60')).not.toBeNull();
  });
  it('a network that fails is no error', async () => {
    const s = store();
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('offline');
    });
    await expect(s.load()).resolves.toBeUndefined();
    expect(await s.get('k60')).toBeNull();
  });
  it('a file that is no sound is thrown away, and the others go on', async () => {
    const set = pianoSet();
    const s = store({
      ...set,
      rows: [['broken', 60, -1, 0, 1, 0, 0, 0], ...set.rows],
      first: ['broken', 'k60'],
    });
    await s.load();
    expect(s.has('broken')).toBe(false);
    expect(s.ready('k60')).toBe(true);
  });
});

describe('where a note begins', () => {
  const buffer = (side: Float32Array) =>
    ({
      length: side.length,
      numberOfChannels: 1,
      sampleRate: 1000,
      getChannelData: () => side,
    }) as unknown as AudioBuffer;
  it('is found after the silence, however long the browser left it', () => {
    for (const silence of [0, 1, 25, 50]) {
      const side = new Float32Array(500).fill(0.4);
      side.fill(0.001, 0, silence);
      expect(beginning(buffer(side))).toBeCloseTo(Math.max(0, silence / 1000 - 0.0015), 9);
    }
  });
  it('is where a slow one first moves, not where it is loudest', () => {
    // A bass string takes 50 ms to its loudest.
    const side = Float32Array.from({ length: 500 }, (_, i) => (i < 30 ? 0 : Math.min(1, (i - 30) / 50)));
    expect(beginning(buffer(side))).toBeGreaterThan(0.029);
    expect(beginning(buffer(side))).toBeLessThan(0.033);
  });
  it('is the beginning of a file with nothing in it', () => {
    expect(beginning(buffer(new Float32Array(300)))).toBe(0);
  });
});
