/**
 * What a voice sang, against the note asked for: pure, a frame at a time
 * (services/microphone/pitch.ts gives one about every 30 ms). voice.test.ts
 * holds it to what a voice does: slides, vibrato, breath, another octave.
 *
 * Everybody sings where their voice is: the first note counts in any octave, and
 * so do the others as long as the voice goes the way the tune does. A leap of
 * exactly an octave has to be one, or the same note would do for both.
 */
/** How far from the middle of the note is still that note: a quarter tone, and a little more once it is held. */
export const NEAR = 50;
const STILL = 70;
/** How long it has to be held, and to be off before the way to go is said, in milliseconds. */
export const HELD = 320;
export const OFF = 450;
/** A breath, or a consonant, shorter than this is no silence. */
const BREATH = 160;
/** A frame that came late counts for no more than this. */
const FRAME = 60;
const LAST = 5;

export interface Voice {
  /** The last few notes heard, as MIDI numbers with their fraction. */
  notes: readonly number[];
  /** Half steps in cents from the note asked for, or `null` while nothing is sung. */
  cents: number | null;
  /** For how long it has been right, and for how long it has not. */
  held: number;
  off: number;
  /** When a note was last heard, and the last frame. */
  heard: number;
  at: number;
}
export const SILENCE: Voice = { notes: [], cents: null, held: 0, off: 0, heard: 0, at: 0 };
export interface Target {
  note: number;
  /** The note before it, as it was asked for and as it was sung. */
  before?: { note: number; sung: number };
}
const middle = (list: readonly number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
/** The note a voice is on, wherever it is. */
export const sung = ({ notes }: Voice) => middle(notes);

/** How far, in cents, by the nearest way: from -600 to 600. */
function distance(midi: number, { note, before }: Target): number {
  const away = midi - note;
  const near = (away - 12 * Math.round(away / 12)) * 100;
  if (!before || before.note === note) return near;
  const up = note > before.note;
  const gone = midi - before.sung;
  // An octave from the last one: the voice has to have gone there.
  if ((before.note - note) % 12 === 0) return (up ? gone > 6 : gone < -6) ? near : up ? -600 : 600;
  // The right note the wrong way round is another tune: from E down to D is not up to the next D.
  if (Math.abs(near) > STILL) return near;
  return (up ? gone > 0 : gone < 0) ? near : up ? -600 : 600;
}
export function listen(was: Voice, target: Target, midi: number | null, at: number): Voice {
  const time = Math.min(FRAME, Math.max(0, was.at ? at - was.at : 0));
  if (midi === null) return at - was.heard < BREATH ? { ...was, at } : { ...SILENCE, at };
  // A jump to another note starts anew: the middle of two notes is neither.
  const kept = was.notes.length && Math.abs(midi - middle(was.notes)) > 1.5 ? [] : was.notes;
  const notes = [...kept, midi].slice(-LAST);
  const cents = distance(middle(notes), target);
  const right = Math.abs(cents) <= (was.held > 0 ? STILL : NEAR);
  return {
    notes,
    cents,
    held: right ? was.held + time : 0,
    off: right ? 0 : was.off + time,
    heard: at,
    at,
  };
}
/** The way to go, once it has been off for a while. */
export const way = ({ cents, off }: Voice) =>
  cents === null || off < OFF ? undefined : cents < 0 ? ('higher' as const) : ('lower' as const);
