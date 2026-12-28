import { useEffect, useRef, type CSSProperties } from 'react';
import { appSoundingUntil } from '../../core/services/audio';
import type { PitchEstimate } from '../../services/microphone/pitch';
import { HELD, listen, SILENCE, sung, way, type Target } from './voice';

/** As sure as a voice is: less than a string. */
const CLEAR = 0.8;
/** What the app has just played still sounds in the room. */
const TAIL = 300;
/** The ball is at the edge this many cents away. */
const EDGE = 300;
/** How long one breath has to last to be two notes on the same line. */
const BOTH = 900;
/** Notes nobody sings: a door, a chair, a whistle. */
const [LOWEST, HIGHEST] = [36, 88];
const midiOf = ({ frequency }: PitchEstimate) => 69 + 12 * Math.log2(frequency / 440);

interface Props {
  /** The note to sing, by its name. */
  name: string;
  target: Target;
  /** It is the learner's turn. */
  live: boolean;
  /** All of them have been sung. */
  done: boolean;
  /** The note was held: where the voice was. */
  onSung: (midi: number) => void;
  /** Off for a while: which way to go. */
  onWay: (go?: 'higher' | 'lower') => void;
}
/**
 * The voice as a ball, and the note to sing as a line: it goes up and down with
 * the voice, and fills while it is on the line. The screen is drawn again only
 * when a note is done; the ball moves by itself, some thirty times a second.
 */
export function Lane(props: Props) {
  const { name, live, done } = props;
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });
  useEffect(() => {
    let voice = SILENCE;
    let quiet = 0;
    let told: 'higher' | 'lower' | undefined;
    /** The note that has just been sung, until the next is asked for. */
    let sang: Target | null = null;
    let target: Target | null = null;
    /** The same note once more: sung anew, or held for as long as both. */
    let anew = true;
    let stop: (() => void) | undefined;
    let gone = false;
    const frame = (heard: PitchEstimate | null) => {
      const at = performance.now();
      if (appSoundingUntil(at) > at) quiet = at + TAIL;
      const now = latest.current;
      if (now.target !== target) {
        target = now.target;
        anew = target.before?.note !== target.note;
        voice = { ...voice, held: 0, off: 0 };
      }
      const midi = heard && heard.clarity >= CLEAR ? midiOf(heard) : null;
      const turn = now.live && !now.done && at > quiet && target !== sang;
      voice = listen(voice, target, turn && midi && midi > LOWEST && midi < HIGHEST ? midi : null, at);
      if (midi === null) anew = true;
      const { cents, held } = voice;
      const need = anew ? HELD : BOTH;
      const el = box.current;
      if (el) {
        el.dataset.voice = cents === null ? 'quiet' : held ? 'near' : 'off';
        if (cents !== null) el.style.setProperty('--at', String(Math.max(-1, Math.min(1, cents / EDGE))));
        el.style.setProperty('--held', String(Math.min(1, held / need)));
      }
      const go = way(voice);
      if (go !== told) now.onWay((told = go));
      // Sung once: it is still held for a moment after.
      if (held < need || target === sang) return;
      sang = target;
      now.onSung(sung(voice));
    };
    void import('../../services/microphone/micSession').then((m) => {
      if (!gone) stop = m.subscribeMicFrames(frame);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return (
    <div
      className="ft-lane"
      ref={box}
      data-live={live || undefined}
      data-done={done || undefined}
      data-voice="quiet"
      style={{ '--at': 0, '--held': 0 } as CSSProperties}
      aria-hidden="true"
    >
      <span>{done ? '✓' : name}</span>
      <i />
    </div>
  );
}
