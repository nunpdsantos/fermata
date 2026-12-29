/** How a note is played: what sounds it, what ends it, and what rings with it. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Instrument } from '../instrument';
import { LIMITS, type InstrumentNumbers } from '../numbers';
import { unpacked, type PackedSet } from '../recordings';
import { _resetForTesting } from '../store';
import { FakeContext, fakeServer, guitarSet, NUMBERS, pianoSet, type Source } from './fake';

let context: FakeContext;
const was = { ...LIMITS };
const settle = () => new Promise((done) => setTimeout(done, 5));
const NOW = 10;
async function made(set: PackedSet, by: Partial<InstrumentNumbers> = {}, strings = true, ready = true) {
  vi.stubGlobal('fetch', fakeServer().fetch);
  const it = new Instrument({
    numbers: { ...NUMBERS, ...by },
    strings,
    context: () => context as unknown as BaseAudioContext,
    output: () => ({}) as AudioNode,
  });
  const store = it.use(unpacked(set));
  if (ready) await store.load();
  return { it, store };
}
const guitar = (by?: Partial<InstrumentNumbers>, set = guitarSet()) => made(set, by);
const piano = (by?: Partial<InstrumentNumbers>) => made(pianoSet(), by, false);
const files = () => context.sources.map((s) => s.buffer!.file);
const last = () => context.sources.at(-1)!;
/** When it is let go. */
const ends = (s: Source) => s.gain.gain.asked.find((a) => a.what === 'target' && a.value === 0)?.at;

beforeEach(() => {
  context = new FakeContext();
  _resetForTesting();
});
afterEach(() => {
  Object.assign(LIMITS, was);
  vi.unstubAllGlobals();
});

describe('a note', () => {
  it('starts where the recording begins, at once, as loud as asked and at its pitch', async () => {
    const { it: g } = await guitar();
    expect(g.startNote(64, 0.6, 5)).toBe(true);
    const s = last();
    expect(s.starts![0]).toBe(NOW);
    expect(s.starts![1]).toBeCloseTo(context.silence - 0.0015, 9);
    expect(s.gain.gain.value).toBeCloseTo(0.6, 9);
    expect(s.playbackRate.value).toBe(1);
  });
  it('of a mellow sound takes a softer recording, as loud as asked', async () => {
    const { it: g } = await guitar({ touch: 0.5 }, guitarSet({ strengths: 3 }));
    g.startNote(64, 0.65, 5);
    expect(last().buffer!.file).toBe('5.00a1');
    expect(last().gain.gain.value).toBeCloseTo(0.65, 9);
  });
  it('is brought up or down by where it is on the instrument', async () => {
    const { it: g } = await guitar({ level: [1, 4] });
    g.startNote(62, 0.5, 4);
    expect(last().gain.gain.value).toBeCloseTo(0.5 * 2, 9);
  });
  it('is played with the recording of the string that was pressed', async () => {
    const { it: g } = await guitar();
    for (const [string, file] of [[5, '5.00a1'], [4, '4.05a1'], [3, '3.09a1']] as const) {
      g.startNote(64, 0.6, string);
      expect(last().buffer!.file).toBe(file);
    }
  }); // prettier-ignore
  it('soft and strong are other recordings, and the filter goes the rest of the way', async () => {
    const { it: g } = await guitar({}, guitarSet({ strengths: 3 }));
    const tone = (loudness: number) => {
      g.playNote(64, 0, 1, loudness, 5);
      return [last().buffer!.file, Math.round(last().tone.gain.value * 10) / 10];
    };
    expect(tone(0.3)).toEqual(['5.00a1', 0]);
    expect(tone(0.42)).toEqual(['5.00a1', 2.7]);
    expect(tone(0.52)).toEqual(['5.00b1', -3]);
    expect(tone(1)).toEqual(['5.00c1', 0]);
  });
  it("a rest makes no sound at all, and is not taken for one that can't be played", async () => {
    const { it: g } = await guitar();
    expect(g.playNote(60, 0, 1, 0)).toBe(true);
    expect(context.sources).toHaveLength(0);
  });
});

describe('one string, one note', () => {
  it('a note on the same string ends the one before, a finger on another string does not', async () => {
    const { it: g } = await guitar();
    g.playNote(64, 0, 4, 0.6, 5);
    g.playNote(59, 0.5, 4, 0.6, 4);
    g.playNote(65, 1, 4, 0.6, 5);
    const [e, b, f] = context.sources;
    expect([ends(e), ends(b), ends(f)]).toEqual([NOW + 1, NOW + 4.5, NOW + 5]);
  });
  it('whichever was asked for first', async () => {
    const { it: g } = await guitar();
    g.playNote(65, 1, 4, 0.6, 5);
    g.playNote(64, 0, 4, 0.6, 5);
    expect(ends(last())).toBe(NOW + 1);
  });
  it('stops as under a finger: the high notes first, the rest within a tenth of a second', async () => {
    const { it: g } = await guitar();
    g.playNote(64, 0, 1, 0.6, 5);
    const { tone, gain, stops } = last();
    const highs = tone.gain.asked.at(-1)!;
    const all = gain.gain.asked.at(-1)!;
    expect(highs).toMatchObject({ value: -30, at: NOW + 1 });
    expect(highs.fall!).toBeLessThan(all.fall!);
    expect(all.fall! * 3).toBeLessThan(0.15);
    expect(stops).toBeLessThan(NOW + 1.5);
  });
  it("the app's guitar does not stop the learner's, nor the learner's the app's", async () => {
    const { it: g } = await guitar();
    g.playNote(64, 0, 4, 0.6, 5);
    g.startNote(67, 0.65, 5);
    const [tune, held] = context.sources;
    expect(ends(tune)).toBe(NOW + 4);
    expect(ends(held)).toBeUndefined();
    // Nor a chord of theirs whose length the app has set: only their own hand moves their fingers.
    g.stopNote(67);
    g.playNote(65, 1, 2, 0.6, 5, true);
    const chord = last();
    g.playNote(79, 2, 0.1, 0.6);
    expect([ends(tune), ends(chord)]).toEqual([NOW + 2, NOW + 3]);
    g.playNote(67, 1.5, 1, 0.6, 5, true);
    expect(ends(chord)).toBe(NOW + 1.5);
  });
  it('with a capo a note goes to the string that has it above it', async () => {
    const { it: g } = await guitar();
    g.tuned([40, 45, 50, 55, 59, 64], 3);
    g.playNote(59, 0, 1, 0.6);
    expect(g._voices().find((v) => !v.answer)!.string).toBe(3);
  });
  it('of several short ones on one string, unpacked late, each is heard that still has its place', async () => {
    const { it: g, store } = await made(guitarSet(), {}, true, false);
    await store.get('5.03a1');
    _resetForTesting();
    let open = () => {};
    context.hold = new Promise((done) => (open = done));
    for (let i = 0; i < 4; i++) g.playNote(67, i * 0.4, 0.12, 0.6, 5);
    context.currentTime = NOW + 0.15;
    open();
    await settle();
    const starts = context.sources.map((s) => s.starts![0]).sort((a, b) => a - b);
    expect(starts).toHaveLength(4);
    expect(starts[0]).toBeCloseTo(NOW + 0.15, 9);
    // Whole, but over before the next one has the string.
    const first = context.sources.find((s) => s.starts![0] === starts[0])!;
    expect(ends(first)!).toBeGreaterThan(NOW + 0.2);
    expect(ends(first)!).toBeLessThanOrEqual(NOW + 0.4);
  });
  it('a chord without strings takes one each, and none is lost when they run out', async () => {
    const { it: g } = await guitar();
    for (const n of [40, 47, 52, 56, 59, 64, 65]) expect(g.playNote(n, 0, 2, 0.4)).toBe(true);
    expect(context.sources).toHaveLength(7);
    expect(context.sources.every((s) => ends(s) === NOW + 2)).toBe(true);
    expect(files().slice(0, 6)).toEqual(['0.00a1', '1.02a1', '2.02a1', '3.01a1', '4.00a1', '5.00a1']);
  });
});

describe('a held note', () => {
  it('rings until it is let go, and a short tap still rings a little', async () => {
    const { it: g } = await guitar();
    g.startNote(64, 0.65, 5);
    const s = last();
    expect(ends(s)).toBeUndefined();
    context.currentTime = NOW + 0.05;
    g.stopNote(64);
    expect(ends(s)).toBeCloseTo(NOW + 0.3, 9);
    g.startNote(64, 0.65, 5);
    context.currentTime = NOW + 2;
    g.stopNote(64);
    expect(ends(last())).toBe(NOW + 2);
  });
  it('a little of it may ring on in the wood, and dies more slowly', async () => {
    const { it: p } = await piano({ stopRest: 0.05, stopRestS: 0.3 });
    p.playNote(60, 0, 1, 0.6);
    const falls = last().gain.gain.asked.filter((a) => a.what === 'target');
    expect(falls.map(({ at, value }) => [at, value])).toEqual([
      [NOW + 1, expect.closeTo(0.6 * 0.05, 9)],
      [expect.closeTo(NOW + 1 + 3 * 0.04, 9), 0],
    ]);
    expect(last().stops!).toBeCloseTo(NOW + 1.12 + 7 * 0.3, 9);
  });
  it('the highest keys of a piano have no dampers: they ring to their end, but stop when all is told to stop', async () => {
    const { it: p } = await piano({ undamped: 90 });
    p.startNote(89, 0.6);
    p.stopNote(89);
    expect(ends(last())).toBeDefined();
    p.startNote(90, 0.6);
    p.stopNote(90);
    expect(ends(last())).toBeUndefined();
    p.stopAll();
    expect(ends(last())).toBe(NOW);
  });
  it('the same note on two strings is let go on both', async () => {
    const { it: g } = await guitar();
    g.startNote(64, 0.65, 5);
    g.startNote(64, 0.65, 4);
    context.currentTime = NOW + 1;
    g.stopNote(64);
    expect(context.sources.map(ends)).toEqual([NOW + 1, NOW + 1]);
  });
  it("on a piano, the same key again lets the first note die under the second; other keys don't touch it", async () => {
    const { it: p } = await piano();
    p.startNote(60, 0.65);
    p.startNote(64, 0.65);
    context.currentTime = NOW + 1;
    p.startNote(60, 0.65);
    const [first, other, second] = context.sources;
    expect([ends(first), ends(other), ends(second)]).toEqual([NOW + 1, undefined, undefined]);
    p.stopNote(60);
    expect(ends(second)).toBeCloseTo(NOW + 1.3, 9);
  });
  it('goes on when the app is told to stop; what the app was playing goes at once, and what was to come never sounds', async () => {
    const { it: g } = await guitar();
    g.startNote(40, 0.65, 0);
    g.playNote(64, 0, 4, 0.6);
    g.playNote(67, 3, 4, 0.6);
    context.currentTime = NOW + 1;
    g.cancelScheduled();
    const [mine, ...app] = context.sources;
    expect(ends(mine)).toBeUndefined();
    for (const s of app) expect(s.stops!).toBeLessThan(NOW + 1.1);
    expect(g._voices()).toHaveLength(1);
    g.stopAll();
    expect(mine.stops!).toBeLessThan(NOW + 1.1);
  });
});

describe('what is not there yet', () => {
  it('says so while nothing is, and the caller plays its stand-in; the note is sent for', async () => {
    const { it: g, store } = await made(guitarSet(), {}, true, false);
    expect(g.startNote(64, 0.65, 5)).toBe(false);
    await settle();
    expect(store.ready('5.00a1')).toBe(true);
    expect(g.startNote(64, 0.65, 5)).toBe(true);
  });
  it('another strength, then a neighbour, stands in for a note wanted now', async () => {
    const { it: g, store } = await made(guitarSet({ strengths: 2 }), {}, true, false);
    await store.get('5.00a1');
    await store.get('4.03a1');
    g.startNote(64, 0.65, 5);
    expect(last().buffer!.file).toBe('5.00a1');
    // Its brightness is made up for by the filter.
    expect(last().tone.gain.value).toBe(7);
    g.startNote(63, 0.3, 4);
    expect(last().buffer!.file).toBe('4.03a1');
    expect(last().playbackRate.value).toBeCloseTo(2 ** (1 / 12), 12);
    await settle();
    g.startNote(64, 0.65, 5);
    expect(last().buffer!.file).toBe('5.00b1');
  });
  it('a note on this device but still packed sounds as soon as it is unpacked, and whole', async () => {
    const { it: p, store } = await made(pianoSet(), {}, false, false);
    await store.get('k21');
    // Fetched, and thrown out of what is kept unpacked.
    await store.get('k60');
    _resetForTesting();
    let open = () => {};
    context.hold = new Promise((done) => (open = done));
    expect(p.startNote(60, 0.65)).toBe(true);
    expect(context.sources).toHaveLength(0);
    // The finger is gone before the sound is there.
    context.currentTime = NOW + 0.02;
    p.stopNote(60);
    context.currentTime = NOW + 0.04;
    open();
    await settle();
    expect(last().starts![0]).toBeCloseTo(NOW + 0.04, 9);
    expect(ends(last())!).toBeGreaterThanOrEqual(NOW + 0.3);
  });
  it('a note that is a while away waits for its own recording rather than take another', async () => {
    const { it: g, store } = await made(guitarSet({ strengths: 2 }), {}, true, false);
    await store.get('5.00a1');
    await store.get('5.00b1');
    _resetForTesting();
    await store.get('5.00a1');
    g.playNote(64, 1, 1, 0.65, 5);
    await settle();
    expect(files()).toEqual(['5.00b1']);
    expect(last().starts![0]).toBe(NOW + 1);
  });
  it('its key played again meanwhile, only the second is heard', async () => {
    const { it: p, store } = await made(pianoSet(), {}, false, false);
    await store.get('k60');
    _resetForTesting();
    let open = () => {};
    context.hold = new Promise((done) => (open = done));
    p.playNote(60, 0, 1, 0.6);
    context.currentTime = NOW + 0.02;
    p.playNote(60, 0, 1, 0.6);
    context.currentTime = NOW + 0.05;
    open();
    await settle();
    expect(context.sources).toHaveLength(1);
    expect(ends(last())!).toBeCloseTo(NOW + 1.02, 9);
  });
  it('stopped before it was unpacked, it never sounds', async () => {
    const { it: p, store } = await made(pianoSet(), {}, false, false);
    await store.get('k60');
    _resetForTesting();
    p.playNote(60, 0, 1, 0.6);
    p.cancelScheduled();
    await settle();
    expect(context.sources).toHaveLength(0);
  });
});

describe('strings that ring with it', () => {
  const by = { sympathy: 0.1 };
  const answers = () => context.sources.filter((s) => s.tone.type === 'bandpass');
  it('are open ones that are free, very soft, without a stroke of their own, at the harmonic they share', async () => {
    const { it: g } = await guitar(by);
    g.playNote(64, 0, 1, 0.6, 4);
    expect(answers().map((s) => s.buffer!.file)).toEqual(['5.00a1', '1.00a1']);
    for (const s of answers()) {
      expect(s.gain.gain.value).toBe(0);
      const [up] = s.gain.gain.asked;
      expect(up.value).toBeLessThanOrEqual(0.1 * 0.6);
      expect(s.starts![1]).toBeGreaterThan(context.silence + 0.03);
      expect(s.tone.frequency.value).toBeCloseTo(329.63, 1);
    }
  });
  it('fall silent when they are played themselves', async () => {
    const { it: g } = await guitar(by);
    g.playNote(64, 0, 3, 0.6, 4);
    const [open] = answers();
    expect(ends(open)).toBe(NOW + 3);
    g.playNote(64, 1, 1, 0.6, 5);
    expect(ends(open)).toBe(NOW + 1);
  });
  it('on a piano are only those of keys still held', async () => {
    const { it: p } = await piano(by);
    p.startNote(48, 0.65);
    context.currentTime = NOW + 1;
    p.startNote(60, 0.65);
    expect(answers()).toHaveLength(1);
    // For as long as the note it rings with, and no longer.
    p.stopNote(48);
    expect(ends(answers()[0])!).toBeGreaterThan(NOW + 2);
    p.stopNote(60);
    expect(ends(answers()[0])!).toBeLessThan(NOW + 1.5);
    context.currentTime = NOW + 4;
    p.startNote(72, 0.65);
    expect(answers()).toHaveLength(1);
  });
  it('none at all when the number says so', async () => {
    const { it: g } = await guitar({ sympathy: 0 });
    g.playNote(64, 0, 1, 0.6, 4);
    expect(context.sources).toHaveLength(1);
  });
});

describe('the sound of letting go', () => {
  const set: PackedSet = { ...pianoSet(), releases: [['up', 60, 0]] };
  it('comes with the end of the note, softer than it; moved when the end is', async () => {
    const { it: p, store } = await made(set, { letGo: 0.1 }, false);
    await store.get('up');
    p.playNote(60, 0, 2, 0.6);
    const up = last();
    expect(up.buffer!.file).toBe('up');
    expect(up.starts![0]).toBe(NOW + 2);
    expect(up.gain.gain.value).toBeCloseTo(0.06, 9);
    p.playNote(60, 1, 2, 0.6);
    expect(up.stops).toBe(0);
    const starts = context.sources.filter((s) => s.buffer!.file === 'up' && s.stops === undefined);
    expect(starts.map((s) => s.starts![0])).toEqual([NOW + 1, NOW + 3]);
  });
  it('does not come after the app was told to stop, though its note was already over', async () => {
    const { it: p, store } = await made(set, { letGo: 0.1 }, false);
    await store.get('up');
    p.playNote(60, 0, 2, 0.6);
    const [note, up] = context.sources;
    // The recording is shorter than the note was held.
    note.onended!();
    p.cancelScheduled();
    expect(up.stops).toBe(0);
  });
});

describe('many notes at once', () => {
  it('at most so many: the quietest and oldest goes, softly', async () => {
    LIMITS.otherVoices = LIMITS.phoneVoices = 4;
    const { it: p } = await piano();
    for (const n of [40, 50, 60, 70]) {
      p.startNote(n, n === 50 ? 0.2 : 0.65);
      context.currentTime += 0.1;
    }
    p.startNote(80, 0.65);
    const gone = context.sources.filter((s) => ends(s) !== undefined);
    expect(gone.map((s) => s.buffer!.file)).toEqual(['k51']);
    expect(gone[0].gain.gain.asked.at(-1)!.fall).toBe(LIMITS.stolenS);
    expect(context.sources).toHaveLength(5);
  });
  it('those the app has still to play are counted at their own time, not now', async () => {
    LIMITS.otherVoices = LIMITS.phoneVoices = 4;
    const { it: p } = await piano();
    for (let i = 0; i < 12; i++) p.playNote(48 + i, i, 0.5, 0.6);
    expect(context.sources.map(ends)).toEqual(Array.from({ length: 12 }, (_, i) => NOW + i + 0.5));
  });
});
