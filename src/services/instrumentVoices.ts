/**
 * Builds the two instrument voices — the recorded piano and the recorded
 * classical guitar (`sound/`) — registers the one matching the store's selected instrument
 * into core audio, and keeps the registration in sync when the instrument
 * changes. With the guitar voice active, every one-shot path (Explore play
 * buttons, Circle of Fifths, ear training, celebration, drill answer audio)
 * sounds the sampled guitar instead of the piano.
 *
 * Both voices are sampler-first with a synthesis fallback. The piano falls back
 * to the FM synth (core audio) while its samples decode; the guitar falls back
 * to the Karplus-Strong engine. Crucially, the guitar voice ALWAYS returns true
 * (sampler hit OR KS fallback fired), so core's FM synth never leaks into guitar
 * mode — exactly as before WS10, only now a real guitar sample plays once
 * decoded. Only the SELECTED instrument's bank downloads, on first use (first
 * tap / key press, or first note); the other bank downloads when the learner
 * switches to it. A first visit offline still sounds (FM synth / KS pluck).
 */
import { setInstrumentVoice, type InstrumentVoice } from '../core/services/audio.ts';
import * as pianoSampler from './pianoSampler.ts';
import * as guitarSampler from './guitarSampler.ts';
import * as ks from './karplusStrong.ts';
import { getTuningById } from '../core/constants/guitarTunings.ts';
import { getPitchClass } from '../core/constants/notes.ts';
import { useBareNeck } from '../state/capo.ts';
import { GUITAR_SOUNDS, PIANO_SOUNDS } from '../state/sounds.ts';
import { useAppStore, type AppState, type InstrumentType } from '../state/store.ts';

/** Long enough for the page to come first. */
const KNOW_AFTER_MS = 1500;

const pianoVoice: InstrumentVoice = {
  playNote: (midi, when, duration, velocity, _, own) =>
    pianoSampler.playNote(midi, when, duration, velocity, undefined, own),
  startNote: (midi, velocity) => pianoSampler.startNote(midi, velocity),
  stopNote: (midi) => pianoSampler.stopNote(midi),
  setVolume: (volume) => pianoSampler.setVolume(volume),
  resume: () => pianoSampler.resumeContext(),
  cancelScheduled: () => pianoSampler.cancelScheduled(),
};

// Sampler-first guitar with a Karplus-Strong fallback. The sampler returns
// false until a note's sample is decoded (or permanently when offline-uncached),
// in which case KS plucks it. Either way the voice reports handled=true so the
// FM synth stays silent. stopNote/setVolume/resume fan out to both engines: a
// sustained note may live in either, and a no-op stop on the engine that does
// not own it is harmless.
const guitarVoice: InstrumentVoice = {
  playNote: (midi, when, duration, velocity, string, own) => {
    if (guitarSampler.playNote(midi, when, duration, velocity, string, own)) return true;
    ks.playNote(midi, when, duration, velocity);
    return true;
  },
  startNote: (midi, velocity, string) => {
    if (guitarSampler.startNote(midi, velocity, string)) return true;
    ks.startNote(midi);
    return true;
  },
  stopNote: (midi) => {
    guitarSampler.stopNote(midi);
    ks.stopNote(midi);
  },
  setVolume: (volume) => {
    guitarSampler.setVolume(volume);
    ks.setVolume(volume);
  },
  resume: async () => {
    await Promise.all([guitarSampler.resumeContext(), ks.resumeContext()]);
  },
  // A scheduled sequence may straddle both engines (KS plucks the notes whose
  // samples had not decoded yet), so cancel fans out too.
  cancelScheduled: () => {
    guitarSampler.cancelScheduled();
    ks.cancelScheduled();
  },
};

function voiceFor(instrument: InstrumentType): InstrumentVoice {
  return instrument === 'guitar' ? guitarVoice : pianoVoice;
}

/** Returns the store unsubscribe (ignored in prod, used by tests). */
export function registerInstrumentVoices(): () => void {
  let current = useAppStore.getState().instrument;

  // Which of its sounds each has (state/sounds.ts): from the first note on.
  pianoSampler.begin(useAppStore.getState().pianoSound ?? PIANO_SOUNDS[0]);
  guitarSampler.begin(useAppStore.getState().guitarSound ?? GUITAR_SOUNDS[0]);

  // Sample banks download on FIRST USE (audit W8-03 / D-22): the first tap or
  // key press anywhere, or the first note a voice is asked for — whichever
  // comes first — and only the selected instrument's bank (~2 MB each). They
  // used to download on the first idle slot of every visit, before any tap.
  // The synth / KS fallback covers notes until samples decode.
  // Asked at every note: only what is not there yet, or did not come the last time, is fetched.
  const warm = (instrument: InstrumentType) => {
    void (instrument === 'guitar' ? guitarSampler.preload() : pianoSampler.preload());
  };
  const warmingVoice = (instrument: InstrumentType): InstrumentVoice => {
    const voice = voiceFor(instrument);
    return {
      ...voice,
      playNote: (...note) => {
        warm(instrument);
        return voice.playNote(...note);
      },
      startNote: (midi, velocity, string) => {
        warm(instrument);
        return voice.startNote(midi, velocity, string);
      },
    };
  };

  const onFirstGesture = () => {
    removeGestureListeners();
    warm(current);
  };
  const removeGestureListeners = () => {
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
  };
  window.addEventListener('pointerdown', onFirstGesture, true);
  window.addEventListener('keydown', onFirstGesture, true);

  setInstrumentVoice(warmingVoice(current));
  // What was recorded is one small file of the app itself, read once the page is up: the first tap finds it there.
  const know = () => (current === 'guitar' ? guitarSampler : pianoSampler).know();
  const waiting = setTimeout(know, KNOW_AFTER_MS);

  // Which note each string has, so that a note the app plays takes the string a hand would.
  // The capo is on Explore's guitar alone (state/capo.ts).
  const capoOf = ({ view, capoFret }: AppState) => (view === 'explore' && !useBareNeck.getState().bare ? capoFret : 0);
  const tune = (state: AppState) =>
    guitarSampler.tuned(
      getTuningById(state.guitarTuningId).strings.map((n) => 12 * (n.octave + 1) + getPitchClass(n)),
      capoOf(state),
    );
  tune(useAppStore.getState());
  const unbare = useBareNeck.subscribe(() => tune(useAppStore.getState()));

  const unsubscribe = useAppStore.subscribe((state, before) => {
    if (state.guitarTuningId !== before.guitarTuningId || capoOf(state) !== capoOf(before)) tune(state);
    if (state.instrument === current) return;
    current = state.instrument;
    const voice = warmingVoice(current);
    setInstrumentVoice(voice);
    // The swapped-in voice picks up the session volume; boot-time volume
    // arrives via useAudio's mount sync instead (pushing here at boot would
    // create the sampler's AudioContext during initial script eval).
    voice.setVolume(state.volume);
    // A flip is a learner action: warm the newly selected bank now; the
    // synth/KS fallback covers the gap until samples decode, so switching is
    // never silent.
    warm(current);
  });

  return () => {
    clearTimeout(waiting);
    unbare();
    unsubscribe();
    removeGestureListeners();
  };
}
