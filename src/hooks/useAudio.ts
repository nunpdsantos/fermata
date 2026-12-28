import { useCallback, useEffect, useRef } from 'react';
import {
  resumeAudio,
  startSustainedNote,
  stopSustainedNote,
  setMasterVolume,
} from '../core/services/audio.ts';
import { useAppStore } from '../state/store.ts';
import { getPitchClass } from '../core/constants/notes.ts';
import type { Note } from '../core/types/music.ts';
import { getSynthConfig } from '../services/synthConfig.ts';

/**
 * Sustained note-on/off for the instrument components (Piano keys, Fretboard
 * frets). EVERY note routes through core audio's sustained-note path, which
 * tries the registered InstrumentVoice first (the recorded piano or guitar;
 * Karplus-Strong for the guitar while it loads, or offline)
 * and only then falls back to the FM synth.
 *
 * Do NOT call an engine (karplusStrong, samplers) directly from here — the
 * seam in instrumentVoices.ts owns engine choice. A direct Karplus-Strong
 * call in this hook is exactly what kept the fretboard sounding synthesized
 * after the WS10 guitar sampler shipped.
 *
 * The vestigial 'pluck' synth preset (no UI sets it since WS1) also routes
 * through core: the registered voice decides the sound, as intended.
 */
/** How long a note rings that could be heard only once the finger was lifted. */
const WOKEN_MS = 600;
/** A wait for the sound longer than this was a phone asleep, not a promise settling. */
const ASLEEP_MS = 40;

export function useAudio() {
  const synthPreset = useAppStore((s) => s.synthPreset);
  const addActiveNote = useAppStore((s) => s.addActiveNote);
  const removeActiveNote = useAppStore((s) => s.removeActiveNote);

  /** Notes that began late, and until when they ring at least (`performance.now`). */
  const woken = useRef(new Map<number, number>());
  /** The keys are no longer on the screen. */
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => void (gone.current = true);
  }, []);

  const noteOn = useCallback(
    /** `string`: the one a fret was pressed on, 0 = the lowest. */
    async (note: Note, octave: number, string?: number) => {
      const asked = performance.now();
      const midi = 12 + octave * 12 + getPitchClass(note);
      // Still ringing for a finger that has gone: this touch is a new note, and is seen as one.
      if (woken.current.delete(midi)) removeActiveNote(midi);
      try {
        // Cheap when already running. Resuming on every noteOn (not a
        // once-ref) keeps the active voice's engines awake across
        // instrument flips mid-session.
        await resumeAudio();
      } catch (e) {
        console.warn('[useAudio] Failed to resume AudioContext:', e);
      }
      // The phone took its time, and the keys were left meanwhile: nobody is waiting for this note.
      if (gone.current && performance.now() - asked > ASLEEP_MS) return midi;
      // As loud as it is now, which may not be what it was at the touch.
      setMasterVolume(useAppStore.getState().volume);

      startSustainedNote(note, octave, getSynthConfig(synthPreset), string);
      addActiveNote(midi);
      const now = performance.now();
      if (now - asked > ASLEEP_MS) woken.current.set(midi, now + WOKEN_MS);
      return midi;
    },
    [synthPreset, addActiveNote, removeActiveNote],
  );

  const noteOff = useCallback(
    (midi: number) => {
      const until = woken.current.get(midi);
      const stop = () => {
        stopSustainedNote(midi);
        removeActiveNote(midi);
      };
      if (until === undefined) return stop();
      // Touched again meanwhile, it is that touch's to stop.
      setTimeout(() => {
        if (woken.current.get(midi) !== until) return;
        woken.current.delete(midi);
        stop();
      }, Math.max(0, until - performance.now()));
    },
    [removeActiveNote],
  );

  return { noteOn, noteOff };
}
