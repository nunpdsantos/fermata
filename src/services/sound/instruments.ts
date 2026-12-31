/** The two instruments of the app, each with the recordings of the sound that was chosen, in one room. */
import { USUAL_SOUND, type GuitarSound, type PianoSound } from '../../state/sounds.ts';
import { SOUNDS, type Sound } from './numbers.ts';
import { Instrument } from './instrument.ts';
import {
  _outputForTesting,
  bus,
  context,
  onPhone,
  openHall,
  resumeContext,
  setVolume,
  type Which,
} from './output.ts';
import { forTouch, unpacked, type PackedSet } from './recordings.ts';
import { _resetForTesting as forgetUnpacked, type Store } from './store.ts';

const SETS: Record<Sound['set'], () => Promise<{ default: PackedSet }>> = {
  piano: () => import('./sets/piano.ts'),
  'piano-upright': () => import('./sets/piano-upright.ts'),
  guitar: () => import('./sets/guitar.ts'),
  'guitar-warm': () => import('./sets/guitar-warm.ts'),
  'guitar-deep': () => import('./sets/guitar-deep.ts'),
};

/** One sound of an instrument: what is known of it, and what of it has come. */
class Choice {
  readonly instrument: Instrument;
  private set: Promise<PackedSet> | null = null;
  private loading: Promise<void> | null = null;
  private store: Store | null = null;
  private room: string | undefined;
  readonly sound: Sound;

  constructor(which: Which, sound: Sound) {
    this.sound = sound;
    this.instrument = new Instrument({
      numbers: { ...sound.numbers, ...(onPhone() && sound.phone?.numbers) },
      strings: which === 'guitar',
      context,
      output: () => bus(which, sound),
    });
  }
  /** What was recorded, without fetching any of it: small, and one of the app's own files. */
  know(): Promise<PackedSet> {
    return (this.set ??= SETS[this.sound.set]().then(
      (m) => m.default,
      (e: unknown) => {
        this.set = null;
        throw e;
      },
    ));
  }
  /** Settled once what comes first is there; the rest follows by itself. To be called again: what did not come is asked for once more. */
  load(): Promise<void> {
    if (this.room) void openHall(this.room);
    return (this.loading ??= this.know().then(
      (packed) => {
        this.store = this.instrument.use(forTouch(unpacked(packed), this.sound.numbers.touch));
        return this.store.load().then(() => {
          // The notes first; the hall is the softest thing in them.
          this.room = packed.room;
          if (this.room) void openHall(this.room);
        });
      },
      () => {
        this.loading = null;
      },
    ));
  }
  came = (): boolean => !!this.store?.came();
}

export function sampled<W extends Which>(which: W) {
  type Name = W extends 'piano' ? PianoSound : GuitarSound;
  const sounds = SOUNDS[which] as Record<Name, Sound>;
  let strings: Parameters<Instrument['tuned']> | null = null;
  const make = (name: Name) => {
    const choice = new Choice(which, sounds[name]);
    if (strings) choice.instrument.tuned(...strings);
    return choice;
  };
  let chosen = USUAL_SOUND as Name;
  let playing: Choice | null = null;
  /** How many times another sound has been asked for: only the last one asked for is taken. */
  let asked = 0;
  const now = () => (playing ??= make(chosen));
  const instrument = () => now().instrument;
  return {
    know: () => void now().know().catch(() => undefined),
    preload: () => now().load(),
    /** The sound this visit begins with. Nothing is fetched for it yet. */
    begin: (name: Name) => {
      chosen = name;
      playing = null;
    },
    /**
     * Another sound: the one there was plays on until the first notes of the new one have come. `false`: they did not
     * come, or yet another was asked for meanwhile, and nothing has changed.
     */
    choose: async (name: Name): Promise<boolean> => {
      // What plays now, before the other name is noted.
      const { sound } = now();
      const turn = ++asked;
      chosen = name;
      if (sound === sounds[name]) return true;
      const next = make(name);
      await next.load();
      if (turn !== asked || !next.came()) {
        next.instrument.retire();
        // Nothing else was asked for: the one that plays is the one chosen.
        if (turn === asked) chosen = (Object.keys(sounds) as Name[]).find((n) => sounds[n] === now().sound)!;
        return false;
      }
      now().instrument.retire();
      playing = next;
      return true;
    },
    playNote: (midi: number, when: number, duration: number, loudness = 1, string?: number, own?: boolean) =>
      instrument().playNote(midi, when, duration, loudness, string, own),
    startNote: (midi: number, loudness = 1, string?: number) => instrument().startNote(midi, loudness, string),
    stopNote: (midi: number) => instrument().stopNote(midi),
    stopAll: () => instrument().stopAll(),
    cancelScheduled: () => instrument().cancelScheduled(),
    tuned: (opens: readonly number[], capo = 0) => {
      strings = [opens, capo];
      playing?.instrument.tuned(opens, capo);
    },
    setVolume,
    resumeContext,
    _resetForTesting: () => {
      playing?.instrument.retire();
      playing = null;
      _outputForTesting(null);
      forgetUnpacked();
    },
  };
}
