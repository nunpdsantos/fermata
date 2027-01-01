import { soundedUntil } from '../core/services/audio';
import { subscribeExternalNotes } from './externalNotes';

/**
 * A phone turns its screen off when nobody has touched it for half a minute or
 * so, and whoever plays a real instrument does not touch it. So the app asks
 * for the screen to stay on (the Screen Wake Lock API,
 * https://www.w3.org/TR/screen-wake-lock/; Safari from 16.4) from the first
 * touch until `AWAKE` after the last sign of anybody: a touch, a key, a note
 * the microphone or the cable heard, a sound of the app's own (a song, the
 * metronome). After that the phone does as it is set to, so that one put down
 * and forgotten does not stay on for the night.
 *
 * The browser takes the screen back when the page is left, and may refuse (a
 * battery that is low; Safari, before anything has been pressed): the next
 * sign asks again. Nothing is said of it, and there is nothing to choose.
 */
export const AWAKE = 15 * 60_000;
/** Each of these is a press to every browser; in Safari a finger put down is not one yet. */
const SIGNS = ['pointerup', 'touchend', 'keydown'] as const;

export function stayAwake(win: Window = window): () => void {
  const { document: page, performance: clock } = win;
  // Older browsers have none, whatever the types say.
  const screen = win.navigator.wakeLock as WakeLock | undefined;
  if (!screen) return () => {};
  let lock: WakeLockSentinel | null = null;
  let asking = false;
  let last = -Infinity;
  let timer: number | undefined;
  /** How long there still is: a sound that goes on counts from its end. */
  const left = () => Math.max(last, soundedUntil()) + AWAKE - clock.now();
  const letGo = () => {
    lock?.release().catch(() => {});
    lock = null;
  };
  async function ask() {
    if (lock || asking || page.visibilityState !== 'visible') return;
    asking = true;
    try {
      const got = await screen!.request('screen');
      lock = got;
      got.addEventListener('release', () => {
        if (lock === got) lock = null;
      });
    } catch {
      // Refused: as it was before, until the next sign.
    }
    asking = false;
  }
  const look = () => {
    timer = undefined;
    const ms = left();
    if (ms > 0) timer = win.setTimeout(look, ms);
    else letGo();
  };
  const sign = () => {
    last = clock.now();
    timer ??= win.setTimeout(look, AWAKE);
    void ask();
  };
  /** The page is back on the screen: whoever brought it is there. */
  const back = () => {
    if (page.visibilityState === 'visible') sign();
  };
  SIGNS.forEach((name) => win.addEventListener(name, sign, { capture: true, passive: true }));
  page.addEventListener('visibilitychange', back);
  const deaf = subscribeExternalNotes(sign);
  return () => {
    SIGNS.forEach((name) => win.removeEventListener(name, sign, { capture: true }));
    page.removeEventListener('visibilitychange', back);
    deaf();
    win.clearTimeout(timer);
    letGo();
  };
}
