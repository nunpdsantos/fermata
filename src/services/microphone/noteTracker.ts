/**
 * From a stream of pitch readings to notes played (wave 3, brief T): a note
 * starts once it has been heard, sure of its pitch, for HOLD_MS (about a
 * tenth of a second) and ends when it has not been heard for RELEASE_MS, or
 * when another note has been held long enough to take its place. A single
 * unsure or stray frame inside a held note changes nothing.
 *
 * The same note played again while it still rings (release 23: a lesson's tune
 * has two E's in a row) is a new note: its pitch does not change, its loudness
 * jumps. It ends and starts again once it is RESTRIKE times as loud as its
 * quietest moment of the last RESTRIKE_MS. Slower swells are the same note.
 * Proved with made-up strings only; no real instrument has been heard.
 */
import { nearestNote, SURE_CLARITY, type PitchEstimate } from './pitch.ts';

export const HOLD_MS = 100;
export const RELEASE_MS = 150;
/** 3.5 dB: a struck string jumps by more, a steady one never does so fast. */
export const RESTRIKE = 1.5;
export const RESTRIKE_MS = 200;

export interface NoteTracker {
  /** One reading (null = nothing heard) at `time` ms. */
  push(estimate: PitchEstimate | null, time: number): void;
  /** Forget everything; a note that was on is reported off. */
  reset(): void;
  /** The note on now, if any. */
  readonly current: number | null;
}

export function createNoteTracker(onNote: (midi: number, on: boolean) => void): NoteTracker {
  let active: number | null = null;
  let activeSeen = 0;
  let candidate: number | null = null;
  let candidateSince = 0;
  let candidateSeen = 0;
  /** When the note on now was struck, and how loud it has been lately. */
  let struck = 0;
  let levels: { time: number; level: number }[] = [];

  const end = () => {
    if (active === null) return;
    const was = active;
    active = null;
    onNote(was, false);
  };

  const start = (midi: number, time: number) => {
    active = midi;
    struck = time;
    levels = [];
    onNote(midi, true);
  };
  /** The note on now is far louder than it just was: struck again. */
  const again = (level: number | undefined, time: number) => {
    if (level === undefined) return false;
    levels = levels.filter((l) => time - l.time <= RESTRIKE_MS);
    const jumped = time - struck >= RESTRIKE_MS && levels.some((l) => level >= RESTRIKE * l.level);
    levels.push({ time, level });
    return jumped;
  };

  return {
    get current() {
      return active;
    },
    push(estimate, time) {
      const midi = estimate && estimate.clarity >= SURE_CLARITY ? nearestNote(estimate.frequency).midi : null;
      if (midi !== null && midi === active) {
        activeSeen = time;
        candidate = null;
        if (again(estimate!.level, time)) {
          end();
          start(midi, time);
        }
      } else if (midi !== null) {
        if (candidate !== midi || time - candidateSeen > RELEASE_MS) {
          candidate = midi;
          candidateSince = time;
        }
        candidateSeen = time;
        if (time - candidateSince >= HOLD_MS) {
          end();
          activeSeen = time;
          candidate = null;
          start(midi, time);
        }
      }
      if (active !== null && time - activeSeen > RELEASE_MS) end();
      if (candidate !== null && time - candidateSeen > RELEASE_MS) candidate = null;
    },
    reset() {
      end();
      candidate = null;
    },
  };
}
