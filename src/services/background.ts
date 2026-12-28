/**
 * What the app loads ahead of its need (the rest of the recordings) stands aside while an update goes in: the
 * browser stops the old service worker to replace it, and a file asked for in that moment starts it again instead
 * (docs/guide/updates-and-offline.md, "A tap just after the silent request").
 */
let until = 0;

/** Nothing more is asked for in the background for this long. */
export function holdBackground(ms: number): void {
  until = Date.now() + ms;
}

/** Settled when the background may go on: at once, unless it is held. */
export async function backgroundFree(): Promise<void> {
  for (let left = until - Date.now(); left > 0; left = until - Date.now()) {
    await new Promise((later) => setTimeout(later, left));
  }
}

export function _resetForTesting(): void {
  until = 0;
}
