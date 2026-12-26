/**
 * Waking the sound on a phone.
 *
 * A page may make sound only once the visitor has acted, and for a touch the
 * web counts the finger being LIFTED, not the press (the HTML standard's
 * "activation triggering input event"). An instrument answers the press, so
 * the first note of a visit was asked for too early and never heard. An
 * iPhone also "interrupts" the sound when another app or a call takes over.
 */
import { claimSound } from './audioSession';

/** Awake, unless it is already (or is gone for good); and heard with an iPhone set to silent. */
export async function wakeContext(ctx: AudioContext): Promise<void> {
  claimSound();
  if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') await ctx.resume();
}

const LIFTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;

/** From now on, every finger lifted wakes whatever is not awake. */
export function wakeOnTouch(wake: () => Promise<void>): void {
  if (typeof document === 'undefined') return;
  const lifted = () => void wake().catch(() => undefined);
  for (const type of LIFTS) document.addEventListener(type, lifted, { capture: true, passive: true });
}
