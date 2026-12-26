/**
 * An iPhone's ring switch. Set to silent, it mutes everything a page plays
 * through Web Audio, and the page is told nothing: keys light up and nothing
 * is heard. A page whose sound is the point may say so (the Audio Session
 * API, https://w3c.github.io/audio-session/; Safari from 16.4, nothing else
 * has it), and is then heard as a video is.
 *
 * The microphone needs a kind of its own, asked for before it opens, and the
 * phone keeps that kind afterwards unless it is put back.
 */
type Kind = 'playback' | 'play-and-record';

let listening = false;

/** The page is about to sound. Asked at every touch, so it says something only when that changes. */
export function claimSound(): void {
  const session =
    typeof navigator === 'undefined' ? undefined : (navigator as { audioSession?: { type: string } }).audioSession;
  if (!session) return;
  const kind: Kind = listening ? 'play-and-record' : 'playback';
  try {
    if (session.type !== kind) session.type = kind;
  } catch {
    // A browser that has it and refuses: the sound is as it was before.
  }
}

/** The microphone is opening, or has closed. */
export function soundWhileListening(on: boolean): void {
  listening = on;
  claimSound();
}
