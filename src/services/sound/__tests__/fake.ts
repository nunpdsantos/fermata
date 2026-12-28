/** A browser's sound engine that plays nothing and remembers what it was asked. */
import type { PackedSet, Row } from '../recordings';
import type { InstrumentNumbers } from '../numbers';

export interface Asked {
  what: 'set' | 'target' | 'cancel';
  value: number;
  at: number;
  fall?: number;
}
export class Param {
  asked: Asked[] = [];
  value: number;
  constructor(value = 1) {
    this.value = value;
  }
  setValueAtTime(value: number, at: number) {
    this.asked.push({ what: 'set', value, at });
  }
  setTargetAtTime(value: number, at: number, fall: number) {
    this.asked.push({ what: 'target', value, at, fall });
  }
  cancelScheduledValues(at: number) {
    this.asked = this.asked.filter((a) => a.at < at);
  }
}
class Node {
  to: Node[] = [];
  connect(node: Node) {
    this.to.push(node);
  }
}
export class Source extends Node {
  buffer: FakeBuffer | null = null;
  playbackRate = new Param();
  starts?: [at: number, from: number];
  stops?: number;
  onended: (() => void) | null = null;
  start(at: number, from = 0) {
    this.starts = [at, from];
  }
  stop(at: number) {
    this.stops = at;
  }
  /** The filter and the loudness it goes through. */
  get tone() {
    return this.to[0] as Filter;
  }
  get gain() {
    return (this.to[0] instanceof Filter ? this.to[0].to[0] : this.to[0]) as Gain;
  }
}
export class Filter extends Node {
  type = '';
  frequency = new Param();
  gain = new Param(0);
  Q = new Param();
}
export class Gain extends Node {
  gain = new Param();
}
export interface FakeBuffer {
  file: string;
  length: number;
  numberOfChannels: number;
  sampleRate: number;
  getChannelData: (c: number) => Float32Array;
}
export class FakeContext {
  currentTime = 10;
  sampleRate = 1000;
  sources: Source[] = [];
  unpacked: string[] = [];
  /** Waits here until it is let through, when a test wants it to. */
  hold: Promise<void> | null = null;
  /** Seconds a file lasts, and the silence at its beginning. */
  lasts = 1;
  silence = 0.03;
  createBufferSource() {
    const s = new Source();
    this.sources.push(s);
    return s;
  }
  createBiquadFilter = () => new Filter();
  createGain = () => new Gain();
  private emptied = new WeakSet<ArrayBuffer>();
  async decodeAudioData(data: ArrayBuffer): Promise<FakeBuffer> {
    // As a browser does: what it is given is empty afterwards.
    if (this.emptied.has(data)) throw new Error('nothing left in it');
    this.emptied.add(data);
    const file = new TextDecoder().decode(data);
    if (this.hold) await this.hold;
    if (file.includes('broken')) throw new Error('no sound in it');
    this.unpacked.push(file);
    const side = new Float32Array(this.lasts * this.sampleRate).fill(0.5);
    side.fill(0, 0, this.silence * this.sampleRate);
    return {
      file,
      length: side.length,
      numberOfChannels: 2,
      sampleRate: this.sampleRate,
      getChannelData: () => side,
    };
  }
}

/** Every file is its own name; `missing` ones are not on the server. */
export function fakeServer(missing: (file: string) => boolean = () => false) {
  const asked: string[] = [];
  const fetch = async (address: string) => {
    const file = address.split('/').at(-1)!;
    asked.push(file);
    return {
      ok: !missing(file),
      status: 404,
      arrayBuffer: async () => new TextEncoder().encode(file).buffer,
    };
  };
  return { asked, fetch };
}

export const NUMBERS: InstrumentNumbers = {
  level: [1, 1],
  width: 1,
  shelfHz: [2000, 2000],
  tiltDb: 10,
  shelfMostDb: 7,
  stopS: [0.04, 0.04],
  stopRest: 0,
  stopRestS: 0.3,
  undamped: Infinity,
  stopHighsS: 0.01,
  stopHighsDb: -30,
  tapS: 0.3,
  letGo: 0,
  sympathy: 0,
  sympathyRiseS: 0.05,
  sympathyRingS: 0.6,
  againS: 0,
  borrow: 0,
};
const OPENS = [40, 45, 50, 55, 59, 64];
/** A guitar with every fret up to the twelfth: "2.05" is the fifth fret of the third string from below. */
export function guitarSet({ strengths = 1, takes = 1, to = 12 } = {}): PackedSet {
  const rows: Row[] = [];
  for (let s = 0; s < strengths; s++)
    for (let t = 1; t <= takes; t++)
      OPENS.forEach((open, string) => {
        for (let fret = 0; fret <= to; fret++)
          rows.push([
            `${string}.${String(fret).padStart(2, '0')}${'abc'[s]}${t}`,
            open + fret,
            string,
            s,
            t,
            0,
            0,
            s * 8,
          ]);
      });
  return {
    base: '/samples/test/',
    strengths: [0.3, 0.65, 1].slice(0, strengths),
    rows,
    first: rows.map(([file]) => file),
  };
}
/** A piano recorded every third key. */
export function pianoSet(): PackedSet {
  const rows: Row[] = Array.from({ length: 30 }, (_, i) => [`k${21 + 3 * i}`, 21 + 3 * i, -1, 0, 1, 0, 0, 0]);
  return { base: '/samples/test/', strengths: [0.65], rows, first: rows.map(([f]) => f) };
}
