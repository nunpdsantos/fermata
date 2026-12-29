/**
 * A piano or a guitar out of recordings. A note takes the recording nearest to what is played (its string, its
 * strength, never the same take twice running), a filter brings it to exactly that strength, and it rings until it is
 * let go, or its string is played again. What cannot sound at once is never waited for in silence: another recording
 * stands in; failing that the caller is told, and plays its own stand-in.
 */
import { LIMITS, type InstrumentNumbers } from './numbers.ts';
import {
  closest,
  rateOf,
  shelfDb,
  strengthFor,
  Takes,
  type Recording,
  type RecordingSet,
  type Wanted,
} from './recordings.ts';
import { answering, STANDARD, stringFor, type Sounding } from './strings.ts';
import { smallDevice, Store, type Unpacked } from './store.ts';

interface Voice extends Sounding {
  /** Held by a finger, for as long as that takes, or played from beginning to end. */
  held: boolean;
  /** The learner's hand; else the app's. The two never take a string from each other. */
  own: boolean;
  /** A free string ringing with another's note. */
  answer?: boolean;
  loudness: number;
  /** When nothing is left of it. */
  over: number;
  source?: AudioBufferSourceNode;
  tone?: BiquadFilterNode;
  gain?: GainNode;
  /** Taken away before its recording was unpacked. */
  gone?: boolean;
  /** From when another note has its string, its key or its room: it is never made to last longer. */
  overtaken?: number;
  /** The note a free string rings with, for as long as that sounds. */
  cause?: Voice;
}
export interface Setting {
  numbers: InstrumentNumbers;
  strings: boolean;
  context: () => BaseAudioContext;
  output: () => AudioNode;
}
/** Seven times as long as it takes to fall to a third: nothing is left. */
const GONE = 7;
/** A note this near cannot wait for its recording to be unpacked, when another can stand in. */
const SOON_S = 0.15;
const db = (x: number) => 10 ** (x / 20);
/** Between what holds for the lowest E and for the highest C, by the same factor for every half step. */
const along = ([low, high]: readonly [number, number], midi: number) =>
  low * (high / low) ** ((midi - 28) / 68);

export class Instrument {
  private voices = new Set<Voice>();
  private takes = new Takes();
  private store: Store | null = null;
  private opens = STANDARD;
  private capo = 0;
  private with: Setting;

  constructor(setting: Setting) {
    this.with = setting;
  }
  use(set: RecordingSet): Store {
    return (this.store = new Store(set, this.with.context));
  }
  /** Another sound has taken its place: nothing sounds any more, and nothing more is fetched for it. */
  retire(): void {
    this.stopAll();
    this.store?.stop();
  }
  /** The open strings as they are tuned, and the fret of the capo, above which they ring. */
  tuned(opens: readonly number[], capo = 0): void {
    this.opens = opens;
    this.capo = capo;
  }
  private now = () => this.with.context().currentTime;
  /** The strings as they sound with no finger on them. */
  private free = () => this.opens.map((open) => open + this.capo);

  /**
   * The recording a note gets: the right one if it can be ready in time; else one ready now, or on this device, that is
   * near. The right one is sent for in any case, for the next time.
   */
  private choose(want: Wanted, at: number): Recording | undefined {
    const store = this.store!;
    const right = this.takes.next(want, store.set, at, this.with.numbers);
    if (store.ready(right.file)) return right;
    void store.get(right.file);
    const near = (r: Recording) => Math.abs(r.midi - want.midi) <= LIMITS.standIn;
    const ready = closest(want, store.set.recordings, (r) => near(r) && store.ready(r.file));
    if (store.has(right.file) && (!ready || at - this.now() > SOON_S)) return right;
    return ready ?? closest(want, store.set.recordings, (r) => near(r) && store.has(r.file));
  }

  /**
   * `when` seconds from now, for `duration` seconds; `own` is the learner's, of a length the app has given it.
   * `false`: there is no recording to play it with yet.
   */
  playNote(
    midi: number,
    when: number,
    duration: number,
    loudness = 1,
    string?: number,
    own = false,
  ): boolean {
    // Handed over at no loudness: a rest whose time is all that matters.
    if (loudness <= 0) return true;
    const at = this.now() + Math.max(0, when);
    return this.strike({ midi, string, at, end: at + duration, held: false, own, loudness });
  }
  startNote(midi: number, loudness = 1, string?: number): boolean {
    const at = this.now();
    return this.strike({ midi, string, at, end: Infinity, held: true, own: true, loudness });
  }
  stopNote(midi: number): void {
    for (const v of this.holding(midi)) this.letGo(v, Math.max(this.now(), v.at + this.with.numbers.tapS));
  }
  private holding = (midi: number) =>
    [...this.voices].filter((v) => v.held && v.midi === midi && v.end === Infinity);

  private strike(note: Omit<Voice, 'over'>): boolean {
    const { store } = this;
    if (!store) return false;
    const { numbers, strings } = this.with;
    const { at, midi, loudness, own } = note;
    // Two players: the learner's hand does not stop the app's strings, nor the app's hand the learner's.
    const same = [...this.voices].filter((v) => v.own === own && !v.answer);
    const string = strings ? (note.string ?? stringFor(midi, at, this.free(), same)) : undefined;
    const touch = loudness * (numbers.touch ?? 1);
    const want: Wanted = { midi, string, strength: strengthFor(touch, store.set.strengths) };
    const taken = this.choose(want, at);
    if (!taken) return false;
    this.takes.played(want, taken, at);
    const voice: Voice = { ...note, string, over: note.end };
    this.takePlace(voice);
    this.makeRoom(at);
    this.voices.add(voice);
    const now = store.take(taken.file);
    if (now) this.sound(voice, taken, now);
    else
      void store.get(taken.file).then((got) => {
        if (voice.gone) return;
        // Another has its place by now. One that is only late still sounds.
        if ((voice.overtaken ?? Infinity) <= this.now()) return void this.voices.delete(voice);
        // It would not unpack: any other that is ready, rather than nothing.
        const other = got ? taken : closest(want, store.set.recordings, (r) => store.ready(r.file));
        const unpacked = got ?? (other && store.take(other.file));
        if (other && unpacked) this.sound(voice, other, unpacked);
        else this.voices.delete(voice);
      });
    if (numbers.sympathy > 0) this.answer(voice);
    return true;
  }

  private sound(voice: Voice, taken: Recording, { buffer, begins }: Unpacked): void {
    const { numbers, context, output } = this.with;
    const c = context();
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rateOf(voice.midi, taken);
    const tone = c.createBiquadFilter();
    tone.type = 'highshelf';
    tone.frequency.value = along(numbers.shelfHz, voice.midi);
    tone.gain.value = shelfDb(voice.loudness * (numbers.touch ?? 1), taken, this.store!.set, numbers);
    const gain = c.createGain();
    gain.gain.value = voice.loudness * db(taken.gainDb) * along(numbers.level, voice.midi);
    source.connect(tone);
    tone.connect(gain);
    gain.connect(output());
    // Asked for in the past, because its recording had first to be unpacked: at once, and whole.
    const late = Math.max(0, c.currentTime - voice.at);
    if (late > 0) {
      voice.at += late;
      const least = Math.min(voice.at + numbers.tapS, voice.overtaken ?? Infinity);
      if (voice.end < least) voice.end = least;
    }
    source.start(voice.at, begins);
    Object.assign(voice, { source, tone, gain });
    source.onended = () => this.voices.delete(voice);
    if (voice.end !== Infinity) this.damp(voice);
  }

  private letGo(voice: Voice, at: number): void {
    if (at >= voice.end) return;
    voice.end = at;
    if (voice.source) this.damp(voice);
    for (const v of this.voices) if (v.cause === voice) this.letGo(v, at);
  }
  /** The finger or the damper comes back to the string: the high notes in it stop first. */
  private damp(voice: Voice): void {
    const { numbers } = this.with;
    const { source, tone, gain, end, midi } = voice;
    if (!source || !gain || !tone) return;
    if (voice.answer) return this.fade(voice, end, numbers.sympathyRingS / 3);
    if (midi >= numbers.undamped) {
      voice.over = voice.at + source.buffer!.duration / source.playbackRate.value;
      return;
    }
    if (numbers.stopHighsDb < 0) {
      tone.gain.cancelScheduledValues(end);
      tone.gain.setTargetAtTime(numbers.stopHighsDb, end, numbers.stopHighsS);
    }
    this.fade(voice, end, along(numbers.stopS, midi), numbers.stopRest);
    this.letGoSound(voice);
  }
  /** `rest`: this share of it goes on for a while, and dies more slowly. */
  private fade(voice: Voice, at: number, fall: number, rest = 0): void {
    const { stopRestS } = this.with.numbers;
    const turns = at + fall * 3;
    voice.over = rest ? turns + stopRestS * GONE : at + fall * GONE;
    if (!voice.gain || !voice.source) return;
    const { gain } = voice.gain;
    gain.cancelScheduledValues(at);
    gain.setTargetAtTime(gain.value * rest, at, fall);
    if (rest) gain.setTargetAtTime(0, turns, stopRestS);
    voice.source.stop(voice.over);
  }
  private noises = new Map<Voice, AudioBufferSourceNode>();
  private hush(voice: Voice): void {
    this.noises.get(voice)?.stop(0);
    this.noises.delete(voice);
  }
  /** The small noise of the key, or of the finger. */
  private letGoSound(voice: Voice): void {
    const { numbers, context, output } = this.with;
    const { store } = this;
    this.hush(voice);
    if (!store?.set.releases.length || numbers.letGo <= 0) return;
    const r = closest({ midi: voice.midi, strength: 0 }, store.set.releases)!;
    const got = store.take(r.file);
    if (!got) return void store.get(r.file);
    const c = context();
    const source = c.createBufferSource();
    source.buffer = got.buffer;
    const gain = c.createGain();
    gain.gain.value = numbers.letGo * voice.loudness * db(r.gainDb) * along(numbers.level, voice.midi);
    source.connect(gain);
    gain.connect(output());
    source.start(voice.end, got.begins);
    source.onended = () => {
      if (this.noises.get(voice) === source) this.noises.delete(voice);
    };
    this.noises.set(voice, source);
  }

  /** One string sounds one note at a time, whichever of the two was asked for first; so does one key of a piano. */
  private takePlace(voice: Voice): void {
    const there = (v: Voice) =>
      this.with.strings ? v.string !== undefined && v.string === voice.string : v.midi === voice.midi;
    for (const v of [...this.voices]) {
      if (v.own !== voice.own || !there(v)) continue;
      const [first, next] = v.at <= voice.at ? [v, voice] : [voice, v];
      if (next.answer) continue;
      this.letGo(first, next.at);
      first.overtaken = Math.min(first.overtaken ?? Infinity, next.at);
    }
  }

  /** Strings that are free to ring, ringing with it, very softly: the open ones of a guitar, a piano's held keys. */
  private answer(voice: Voice): void {
    const { numbers, strings, context, output } = this.with;
    const { store } = this;
    const { at, midi, own } = voice;
    const busy = [...this.voices].filter(
      (v) => !v.answer && v !== voice && v.own === own && v.at <= at && v.end > at,
    );
    const free = strings
      ? this.free()
          .map((midi, string) => ({ midi, string }))
          .filter(({ string }) => string !== voice.string && !busy.some((v) => v.string === string))
      : busy.filter((v) => at - v.at > 0.1).map((v) => ({ midi: v.midi }));
    for (const { hz, share, ...string } of answering(midi, free)) {
      const ringing = [...this.voices].some(
        (v) => v.answer && v.midi === string.midi && v.own === own && v.over > at,
      );
      if (ringing) continue;
      const want = { ...string, strength: 0 };
      const r = closest(
        want,
        store!.set.recordings,
        (x) => store!.ready(x.file) && Math.abs(x.midi - want.midi) <= 1,
      );
      const got = r && store!.take(r.file);
      if (!r || !got) continue;
      const c = context();
      const source = c.createBufferSource();
      source.buffer = got.buffer;
      source.playbackRate.value = rateOf(string.midi, r);
      const tone = c.createBiquadFilter();
      tone.type = 'bandpass';
      tone.frequency.value = hz;
      tone.Q.value = 6;
      const gain = c.createGain();
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(
        numbers.sympathy * share * voice.loudness * db(r.gainDb) * along(numbers.level, string.midi),
        at,
        numbers.sympathyRiseS,
      );
      source.connect(tone);
      tone.connect(gain);
      gain.connect(output());
      // Past the stroke itself: this string was not struck.
      source.start(at, got.begins + 0.05);
      const end = Math.min(voice.end, at + 4);
      const ring: Voice = {
        ...string,
        at,
        end,
        held: voice.held,
        own,
        answer: true,
        cause: voice,
        loudness: 0,
        over: end,
        source,
        tone,
        gain,
      };
      source.onended = () => this.voices.delete(ring);
      this.voices.add(ring);
      this.damp(ring);
    }
  }

  /** At most so many at once: the quietest by then goes, softly, a ringing string before a note. */
  private makeRoom(at: number): void {
    const most = smallDevice() ? LIMITS.phoneVoices : LIMITS.otherVoices;
    const there = [...this.voices].filter((v) => v.at <= at && v.over > at);
    if (there.length < most) return;
    const left = (v: Voice) =>
      v.answer ? 0 : v.loudness * Math.exp(-(at - v.at) / 1.5) * (v.end <= at ? 0.2 : 1);
    const [quietest] = there.sort((a, b) => left(a) - left(b) || a.at - b.at);
    quietest.end = Math.min(quietest.end, at);
    this.fade(quietest, at, LIMITS.stolenS);
    quietest.over = at;
    quietest.overtaken = Math.min(quietest.overtaken ?? Infinity, at);
    this.hush(quietest);
  }

  /** What the app was playing stops at once, without a click; what a finger holds goes on. */
  cancelScheduled(): void {
    this.silence((v) => !v.held);
  }
  stopAll(): void {
    this.silence(() => true);
  }
  private silence(which: (v: Voice) => boolean): void {
    // A note may be over and its key still to come up: that small noise goes too.
    const there = new Set([...this.voices, ...this.noises.keys()]);
    if (!there.size) return;
    const now = this.now();
    for (const v of there) {
      if (!which(v)) continue;
      v.gone = true;
      this.hush(v);
      this.fade(v, now, LIMITS.cancelledS);
      this.voices.delete(v);
    }
  }
  /** For a test: what is sounding or still to come. */
  _voices(): readonly Readonly<Sounding & { loudness: number; answer?: boolean; over: number }>[] {
    return [...this.voices];
  }
}
