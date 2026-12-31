/**
 * The recordings on their way: fetched a few at a time, what is needed first before the rest, kept as the small files
 * they are, and unpacked only when they are to sound. Unpacked they are ten times as big, so a phone holds a certain
 * amount of them and lets go of the one not heard for longest.
 */
import { backgroundFree } from '../background.ts';
import { LIMITS } from './numbers.ts';
import type { RecordingSet } from './recordings.ts';

export interface Unpacked {
  buffer: AudioBuffer;
  /** Where in the file the note begins, in seconds. */
  begins: number;
}
interface Kept extends Unpacked {
  bytes: number;
  used: number;
}

/** A phone or a tablet; or a computer that says it has little memory. */
export const smallDevice = (): boolean =>
  (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) ||
  ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
/** The learner has asked for less data, or the line is a very slow one. */
export function sparing(): boolean {
  const line = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  return !!line?.saveData || /2g$/.test(line?.effectiveType ?? '');
}

// One amount for both instruments together.
const kept = new Map<string, Kept>();
let clock = 0;
export const unpackedBytes = (): number => [...kept.values()].reduce((sum, k) => sum + k.bytes, 0);
export const mostBytes = (): number => (smallDevice() ? LIMITS.phoneMB : LIMITS.otherMB) * 1e6;
function makeRoom(): void {
  let over = unpackedBytes() - mostBytes();
  for (const [file, k] of [...kept].sort((a, b) => a[1].used - b[1].used)) {
    if (over <= 0 || kept.size < 2) return;
    kept.delete(file);
    over -= k.bytes;
  }
}

const LOOKED_AT_S = 0.15;
/**
 * Where the note begins. Packed as mp3 a file gains some 25 ms of silence, which one browser takes away again and
 * another leaves; so it is looked for in what came out, and is right in both.
 */
export function beginning(buffer: AudioBuffer): number {
  const ends = Math.min(buffer.length, Math.round(LOOKED_AT_S * buffer.sampleRate));
  const sides = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c));
  let peak = 0;
  for (const side of sides) for (let i = 0; i < ends; i++) peak = Math.max(peak, Math.abs(side[i]));
  if (!peak) return 0;
  let at = 0;
  while (at < ends && sides.every((side) => Math.abs(side[at]) < peak * 0.04)) at++;
  return Math.max(0, at / buffer.sampleRate - 0.0015);
}

export class Store {
  private files = new Map<string, ArrayBuffer>();
  private coming = new Map<string, Promise<void>>();
  private unpacking = new Map<string, Promise<Unpacked | null>>();
  /** Still to fetch, what is needed first at the front. */
  private waiting: string[] = [];
  private busy = 0;
  private turns: (() => void)[] = [];
  private started: Promise<void> | null = null;
  readonly set: RecordingSet;
  private context: () => BaseAudioContext;

  constructor(set: RecordingSet, context: () => BaseAudioContext) {
    this.set = set;
    this.context = context;
  }

  private name = (file: string) => `${this.set.base}${file}`;

  /** Everything, in order: settled when what comes first is there and unpacked. */
  load(): Promise<void> {
    this.started ??= this.inOrder();
    return this.started;
  }
  private async inOrder(): Promise<void> {
    const first = [...this.set.first];
    const later = [...this.set.releases, ...this.set.recordings].map((r) => r.file);
    await this.hands(first, LIMITS.firstAtOnce, (file) => this.fetched(file).then(() => this.warm(file)));
    // What came may be no sound at all (`unpack` throws such a file away): one that can be played is enough.
    for (const file of this.set.first) if (await this.get(file)) break;
    if (sparing()) return;
    this.waiting = later.filter((file) => !this.set.first.includes(file));
    void this.hands(this.waiting, LIMITS.restAtOnce, (file) =>
      backgroundFree().then(() => this.fetched(file, 'low')),
    );
  }
  private async hands(
    files: string[],
    atOnce: number,
    load: (file: string) => Promise<unknown>,
  ): Promise<void> {
    const hand = async () => {
      for (let file = files.shift(); file; file = files.shift()) await load(file);
    };
    await Promise.all(Array.from({ length: atOnce }, hand));
  }
  /** Unpacked ahead of its first note, while that takes no more than half of what may be kept. */
  private async warm(file: string): Promise<void> {
    if (this.files.has(file) && unpackedBytes() < mostBytes() / 2) await this.unpack(file);
  }

  /** Never fails: a file that did not come is asked for again when it is next needed. */
  private fetched(file: string, priority: 'high' | 'low' | 'auto' = 'auto'): Promise<void> {
    if (this.files.has(file)) return Promise.resolve();
    const already = this.coming.get(file);
    if (already) return already;
    const come = (async () => {
      try {
        const answer = await fetch(this.name(file), { priority });
        if (answer.ok) this.files.set(file, await answer.arrayBuffer());
      } catch {
        // Offline, and never fetched before: the stand-in sound is heard.
      } finally {
        this.coming.delete(file);
      }
    })();
    this.coming.set(file, come);
    return come;
  }

  /** What was still to come is not asked for any more. */
  stop(): void {
    this.waiting.length = 0;
  }
  /** Something of it came: it can be played. */
  came = (): boolean => this.set.first.some(this.has);

  /** On this device already, packed or not. */
  has = (file: string): boolean => this.files.has(file);
  /** Ready to sound this moment. */
  ready = (file: string): boolean => kept.has(this.name(file));
  take(file: string): Unpacked | undefined {
    const k = kept.get(this.name(file));
    if (k) k.used = ++clock;
    return k;
  }

  /** Fetched if need be, and unpacked; `null` if it cannot be had. */
  async get(file: string): Promise<Unpacked | null> {
    const had = this.take(file);
    if (had) return had;
    if (!this.files.has(file)) await this.fetched(file, 'high');
    return this.files.has(file) ? this.unpack(file) : null;
  }
  private unpack(file: string): Promise<Unpacked | null> {
    const had = this.take(file);
    if (had) return Promise.resolve(had);
    const already = this.unpacking.get(file);
    if (already) return already;
    const out = this.inTurn(async () => {
      // The browser empties what it is given: it gets a copy, the file stays.
      const buffer = await this.context().decodeAudioData(this.files.get(file)!.slice(0));
      const one: Kept = {
        buffer,
        begins: beginning(buffer),
        bytes: buffer.length * buffer.numberOfChannels * 4,
        used: ++clock,
      };
      kept.set(this.name(file), one);
      makeRoom();
      return one;
    })
      .catch(() => {
        // Not a sound file: what was kept is no use, and is asked for again.
        this.files.delete(file);
        return null;
      })
      .finally(() => this.unpacking.delete(file));
    this.unpacking.set(file, out);
    return out;
  }
  private async inTurn<T>(work: () => Promise<T>): Promise<T> {
    if (this.busy >= LIMITS.unpackAtOnce) await new Promise<void>((go) => this.turns.push(go));
    this.busy++;
    try {
      return await work();
    } finally {
      this.busy--;
      this.turns.shift()?.();
    }
  }
}

export function _resetForTesting(): void {
  kept.clear();
  clock = 0;
}
