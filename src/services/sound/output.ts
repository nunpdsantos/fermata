/**
 * Where the piano and the guitar come out: one sound engine of the browser for both, each sound with its width and its
 * share of the same hall, one volume, and at the end a ceiling that no chord goes through.
 */
import { wakeContext } from '../../core/services/wakeAudio.ts';
import { ROOM, SOUNDS, type Sound, type Tone } from './numbers.ts';
import { smallDevice } from './store.ts';

export type Which = 'piano' | 'guitar';
interface Output {
  context: BaseAudioContext;
  /** The way out of each sound that has been heard. */
  ways: Map<Sound, AudioNode>;
  volume: GainNode;
  hall: ConvolverNode;
  /** How loud the hall's file is: its share is counted from it, whatever file it is. */
  hallLevel: GainNode;
}
let out: Output | null = null;
let volume = 0.9;
/** The hall is not asked for before this; after a failure it is, by the next note, once a while has passed. */
let hallFrom = 0;
const AGAIN_MS = 10_000;

const TOP = 0.98;
/** Untouched up to `from`; then it bends towards the top, without a corner. */
export function bent(x: number, from = ROOM.bendsFrom): number {
  const loud = Math.abs(x);
  return loud <= from
    ? x
    : Math.sign(x) * (from + (TOP - from) * (1 - Math.exp(-(loud - from) / (TOP - from))));
}
/** A sum of notes this many times too loud is still followed exactly. */
const REACH = 4;
function ceiling(context: BaseAudioContext): { first: AudioNode; last: AudioNode } {
  const down = context.createGain();
  down.gain.value = 1 / REACH;
  const shape = context.createWaveShaper();
  const n = 8193;
  shape.curve = Float32Array.from({ length: n }, (_, i) => bent(((2 * i) / (n - 1) - 1) * REACH));
  down.connect(shape);
  return { first: down, last: shape };
}
/** Left and right brought nearer to each other: what a phone's one loudspeaker adds up stays whole. */
function narrowed(context: BaseAudioContext, width: number, to: AudioNode): AudioNode {
  const input = context.createGain();
  // A recording with one side only is heard on both.
  input.channelCount = 2;
  input.channelCountMode = 'explicit';
  if (width >= 1) {
    input.connect(to);
    return input;
  }
  const split = context.createChannelSplitter(2);
  const join = context.createChannelMerger(2);
  input.connect(split);
  for (const from of [0, 1])
    for (const side of [0, 1]) {
      const share = context.createGain();
      share.gain.value = from === side ? (1 + width) / 2 : (1 - width) / 2;
      split.connect(share, from);
      share.connect(join, 0, side);
    }
  join.connect(to);
  return input;
}

/** As wide as a phone, held either way; a tablet's loudspeakers have more to them. */
const PHONE_WIDE = 500;
export const onPhone = (): boolean => smallDevice() && Math.min(screen.width, screen.height) < PHONE_WIDE;
/** One filter after another, and then on. */
function toned(context: BaseAudioContext, tones: readonly Tone[], to: AudioNode): AudioNode {
  return tones.reduceRight((next, { type, hz, db = 0, q }) => {
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = hz;
    filter.gain.value = db;
    // Without a corner of its own: the browser counts it in decibels here.
    filter.Q.value = type === 'highpass' ? -3 : (q ?? 1);
    filter.connect(next);
    return filter;
  }, to);
}

function build(context: BaseAudioContext): Output {
  const { first, last } = ceiling(context);
  last.connect(context.destination);
  const master = context.createGain();
  master.gain.value = volume;
  master.connect(first);
  const hall = context.createConvolver();
  hall.normalize = false;
  const hallLevel = context.createGain();
  hallLevel.gain.value = 0;
  hall.connect(hallLevel);
  hallLevel.connect(master);
  return { context, ways: new Map(), volume: master, hall, hallLevel };
}
function wayOut({ context, volume, hall }: Output, sound: Sound, room: number): AudioNode {
  const both = context.createGain();
  const sent = context.createGain();
  sent.gain.value = room;
  both.connect(volume);
  both.connect(sent);
  sent.connect(hall);
  const tones = (onPhone() && sound.phone?.tones) || [];
  return narrowed(context, sound.numbers.width, toned(context, tones, both));
}

const output = (): Output => (out ??= build(new AudioContext()));
export const context = (): BaseAudioContext => output().context;
export function bus(which: Which, sound: Sound = SOUNDS[which].clear): AudioNode {
  const { ways } = output();
  const way = ways.get(sound) ?? wayOut(output(), sound, ROOM[which]);
  ways.set(sound, way);
  return way;
}

/** The hall as it was measured, once: the same for both instruments. Without it they are heard without a room. */
export async function openHall(address: string): Promise<void> {
  if (performance.now() < hallFrom) return;
  hallFrom = Infinity;
  try {
    const answer = await fetch(address);
    if (!answer.ok) throw new Error(String(answer.status));
    const { context: c, hall, hallLevel } = output();
    const buffer = await c.decodeAudioData(await answer.arrayBuffer());
    let energy = 0;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++)
      for (const x of buffer.getChannelData(ch)) energy += x * x;
    if (!energy) return;
    hall.buffer = buffer;
    hallLevel.gain.value = 1 / Math.sqrt(energy / buffer.numberOfChannels);
  } catch {
    hallFrom = performance.now() + AGAIN_MS;
  }
}

export function setVolume(to: number): void {
  volume = to;
  if (out) out.volume.gain.value = to;
}
export async function resumeContext(): Promise<void> {
  await wakeContext(output().context as AudioContext);
}

/** Everything through another engine of the browser: a test's, or one that writes to a file. */
export function _outputForTesting(context: BaseAudioContext | null): void {
  out = context && build(context);
  hallFrom = 0;
}
