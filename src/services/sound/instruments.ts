/** The two instruments of the app, each with its own recordings, in one room. */
import { GUITAR, PIANO } from './numbers.ts';
import { Instrument } from './instrument.ts';
import { _outputForTesting, bus, context, openHall, resumeContext, setVolume, type Which } from './output.ts';
import { unpacked, type PackedSet } from './recordings.ts';
import { _resetForTesting as forgetUnpacked } from './store.ts';

const SETS: Record<Which, () => Promise<{ default: PackedSet }>> = {
  piano: () => import('./sets/piano.ts'),
  guitar: () => import('./sets/guitar.ts'),
};

export function sampled(which: Which) {
  const make = () =>
    new Instrument({
      numbers: which === 'piano' ? PIANO : GUITAR,
      strings: which === 'guitar',
      context,
      output: () => bus(which),
    });
  let instrument = make();
  let set: Promise<PackedSet> | null = null;
  let loading: Promise<void> | null = null;
  let room: string | undefined;
  /** What was recorded, without fetching any of it: small, and one of the app's own files. */
  const know = () =>
    (set ??= SETS[which]().then(
      (m) => m.default,
      (e: unknown) => {
        set = null;
        throw e;
      },
    ));
  return {
    know: () => void know().catch(() => undefined),
    /** Settled once what comes first is there; the rest follows by itself. To be called again: what did not come is asked for once more. */
    preload: () => {
      if (room) void openHall(room);
      return (loading ??= know().then(
        (packed) =>
          instrument
            .use(unpacked(packed))
            .load()
            .then(() => {
              // The notes first; the hall is the softest thing in them.
              room = packed.room;
              if (room) void openHall(room);
            }),
        () => {
          loading = null;
        },
      ));
    },
    playNote: (midi: number, when: number, duration: number, loudness = 1, string?: number, own?: boolean) =>
      instrument.playNote(midi, when, duration, loudness, string, own),
    startNote: (midi: number, loudness = 1, string?: number) => instrument.startNote(midi, loudness, string),
    stopNote: (midi: number) => instrument.stopNote(midi),
    stopAll: () => instrument.stopAll(),
    cancelScheduled: () => instrument.cancelScheduled(),
    tuned: (opens: readonly number[], capo = 0) => instrument.tuned(opens, capo),
    setVolume,
    resumeContext,
    _resetForTesting: () => {
      instrument = make();
      loading = null;
      room = undefined;
      _outputForTesting(null);
      forgetUnpacked();
    },
  };
}
