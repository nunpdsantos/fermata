import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ProgressionLoop, type Cycle } from '../../components/explore/progression/progressionLoop';
import {
  cancelScheduledAudio,
  playTimedNotes,
  resumeAudio,
  setMasterVolume,
  type TimedNote,
} from '../../core/services/audio';
import type { PitchedNote } from '../../core/types/music';
import { onSheetOpened } from '../../components/ui/sheetOpen';
import { getSynthConfig } from '../../services/synthConfig';
import { byHand } from '../../services/sound/human';
import { registerWorkInProgress } from '../../services/workInProgress';
import { useAppStore } from '../../state/store';
import { rhythmStarting } from '../../utils/rhythmStart';
import { fromSymbol, guitarVoicings, tuningFor, type Voicing } from '../music';
import { ALL_CHORDS, BEATS, handful, strummed, TEMPO } from './harmony';
import { useCapo } from './neck';

/** What is sounding: which control started it, and the chord it has reached. */
interface Now {
  id: string;
  at: number | null;
}
/** Handed over at no volume: the screen still needs to know when it comes. */
const REST: PitchedNote = { natural: 'C', accidental: '', octave: 4 };
const SILENT: Now = { id: '', at: null };
/** A phone may refuse sound, or never say whether it will start. */
const PATIENCE_MS = 3000;
/** A wait for the sound longer than this was a phone asleep, not a promise settling. */
const ASLEEP_MS = 40;
/** The string each note of a guitar's shape is on. */
const strings = new WeakMap<PitchedNote, number>();
function placed(shape: Voicing): Voicing {
  shape.stops.forEach((s, i) => strings.set(shape.notes[i], s.row));
  return shape;
}
const onStrings = (cycle: Cycle): Cycle => ({
  ...cycle,
  notes: cycle.notes.map((n) => ({ ...n, string: n.string ?? strings.get(n.note) })),
});
/** Chords as someone would strum them, their count-in exact. */
const strummedByHand = (cycle: Cycle, bpm: number): Cycle => ({
  ...cycle,
  notes: byHand(cycle.notes, { beat: 60 / bpm, bar: BEATS, from: cycle.chordStarts[0] }),
});
const awake = () =>
  Promise.race([
    resumeAudio(),
    new Promise<never>((_, refuse) => setTimeout(() => refuse(new Error('no sound')), PATIENCE_MS)),
  ]);

/** A lesson's one voice: notes in a line, a chord, a song once through, or a song going round. */
export function usePlayer() {
  const piano = useAppStore((s) => s.instrument) === 'piano';
  const tuning = useAppStore((s) => s.guitarTuningId);
  const capo = useCapo();
  const volume = useAppStore((s) => s.volume);
  const preset = useAppStore((s) => s.synthPreset);
  const [now, setNow] = useState(SILENT);
  const [mute, setMute] = useState(false);
  const run = useRef(0);
  const began = useRef(0);
  const struckLast = useRef(0);
  const [round] = useState(() => new ProgressionLoop());
  const opens = useMemo(() => tuningFor(tuning), [tuning]);
  /** The lesson's chords as the learner's own instrument plays them. */
  const made = useCallback(
    (symbol: string): Voicing =>
      piano
        ? { notes: handful(symbol), stops: [] }
        : placed(guitarVoicings(fromSymbol(symbol).actual, tuning, capo)[0]),
    [piano, tuning, capo],
  );
  const shapes = useMemo(() => new Map(ALL_CHORDS.map((symbol) => [symbol, made(symbol)])), [made]);
  const shape = (symbol: string) => shapes.get(symbol) ?? made(symbol);

  const stop = useCallback(() => {
    run.current++;
    round.stop('user');
    cancelScheduledAudio();
    setNow(SILENT);
  }, [round]);
  // Another instrument, tuning or capo; the page put away; the lesson left.
  useEffect(() => stop, [stop, shapes]);
  useEffect(() => {
    const hidden = () => document.hidden && stop();
    document.addEventListener('visibilitychange', hidden);
    return () => document.removeEventListener('visibilitychange', hidden);
  }, [stop]);
  // A panel over the whole screen: nobody can answer, or keep time, through it.
  useEffect(() => onSheetOpened(stop), [stop]);
  const sounding = now.id !== '';
  useEffect(() => (sounding ? registerWorkInProgress('studio-lesson', () => true) : undefined), [sounding]);

  function begin(id: string) {
    stop();
    setMasterVolume(volume);
    setNow({ id, at: null });
    return run.current;
  }
  /** Once through. `finished` is called only if it was heard to the end. */
  async function once(id: string, cycle: Cycle, finished?: () => void) {
    const token = begin(id);
    try {
      await awake();
      setMute(false);
    } catch {
      if (token !== run.current) return;
      setNow(SILENT);
      setMute(true);
      return;
    }
    if (token !== run.current) return;
    began.current = performance.now();
    // It is over when its last note is, which a phrase that says how long it is may put later: a chord cut short.
    const last = Math.max(...cycle.notes.map((n) => n.at + n.duration));
    const ends = began.current + Math.min(cycle.length, last) * 1000 - 400;
    playTimedNotes(onStrings(cycle).notes, getSynthConfig(preset), {
      onNotePlay: (i) => {
        const at = cycle.chordAt[i];
        if (token === run.current && at !== undefined) setNow({ id, at });
      },
      onComplete: () => {
        if (token !== run.current) return;
        setNow(SILENT);
        if (performance.now() >= ends) finished?.();
      },
    });
  }
  const voices = (symbols: readonly string[]) => symbols.map((s) => shape(s).notes);
  return {
    piano,
    opens,
    now,
    /** The last thing asked for could not be heard. */
    mute,
    shape,
    stop,
    note: (n: PitchedNote) =>
      void once('note', {
        notes: [{ note: n, at: 0, duration: 1.2 }],
        chordAt: [],
        chordStarts: [],
        length: 1.2,
      }),
    /** When what is playing began, on the clock a tap is timed by (`performance.now`). */
    began: () => began.current,
    /** Notes at times of their own; `at` says where each stands (`now.at`), when that is to be shown. */
    phrase: (
      id: string,
      { notes, at, length }: { notes: TimedNote[]; at: (number | undefined)[]; length: number },
      finished?: () => void,
      /** Only to be listened to, no time judged by it: the beat in seconds, and its bar. */
      heard?: { beat: number; bar?: number; from?: number },
    ) => {
      rhythmStarting();
      void once(
        id,
        { notes: heard ? byHand(notes, heard) : notes, chordAt: at, chordStarts: [], length },
        finished,
      );
    },
    /** What the learner plays: a note at once, or a chord, over whatever is playing. */
    strike: (struck: PitchedNote | readonly PitchedNote[], duration = 0.3, loudness = 0.6) => {
      const notes = [struck].flat().map((note, i) => ({
        note,
        at: piano ? 0 : i * 0.018,
        duration,
        volume: loudness,
        own: true,
      }));
      setMasterVolume(volume);
      const asked = performance.now();
      const token = run.current;
      const mine = ++struckLast.current;
      void resumeAudio()
        .then(() => {
          // The phone had to wake: what was stopped or left meanwhile stays silent, and of several touches the last is heard.
          const late = performance.now() - asked > ASLEEP_MS;
          if (late && (token !== run.current || mine !== struckLast.current)) return;
          playTimedNotes(notes, getSynthConfig(preset));
        })
        .catch(() => undefined);
    },
    chord: (id: string, symbol: string) =>
      void once(id, strummed({ chords: [], bpm: TEMPO, guitar: !piano, end: shape(symbol).notes })),
    /**
     * Notes one after another, `gap` seconds apart, each sounding for `ring`;
     * with `beats`, `gap` is one beat and each note lasts as many as it says.
     * `null` is a rest.
     */
    line: (
      id: string,
      notes: readonly (PitchedNote | null)[],
      { gap = 0.4, ring = 0.7, beats }: { gap?: number; ring?: number; beats?: readonly number[] } = {},
      finished?: () => void,
    ) => {
      rhythmStarting();
      const last = Math.max(ring, 0.7);
      const start = (i: number) => gap * (beats ? beats.slice(0, i).reduce((sum, b) => sum + b, 0) : i);
      void once(
        id,
        {
          notes: notes.map((note, i) => ({
            note: note ?? REST,
            ...(!note && { volume: 0 }),
            at: start(i),
            duration: i === notes.length - 1 ? last : beats ? beats[i] * gap * 0.96 : ring,
          })),
          chordAt: notes.map((_, i) => i),
          chordStarts: [],
          length: start(notes.length - 1) + last,
        },
        finished,
      );
    },
    song: (
      id: string,
      symbols: readonly string[],
      opts: { plain?: boolean; end?: string } = {},
      finished?: () => void,
    ) => {
      rhythmStarting();
      const cycle = strummed({
        chords: voices(symbols),
        bpm: TEMPO,
        guitar: !piano,
        plain: opts.plain,
        end: opts.end ? shape(opts.end).notes : undefined,
      });
      // Played plain it may be a question, and is the same every time.
      void once(id, opts.plain ? cycle : strummedByHand(cycle, TEMPO), finished);
    },
    loop: (id: string, symbols: readonly string[], bpm: number) => {
      rhythmStarting();
      const token = begin(id);
      const chords = voices(symbols);
      void round.start({
        chords: [],
        beats: 0,
        bpm,
        pitches: () => [],
        cycle: (countIn) =>
          onStrings(strummedByHand(strummed({ chords, bpm, guitar: !piano, plain: true, countIn }), bpm)),
        config: getSynthConfig(preset),
        onChord: (at) => token === run.current && setNow({ id, at }),
        onStop: () => token === run.current && setNow(SILENT),
      });
    },
  };
}
export type Player = ReturnType<typeof usePlayer>;
