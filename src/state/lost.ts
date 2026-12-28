import { create } from 'zustand';

/** The browser refused to write something down in this visit: nothing on screen may say that it is kept. */
export const useLost = create<{ lost: boolean }>(() => ({ lost: false }));
/** Called by whatever could not save; the learner is told, once. */
export function lost(): void {
  if (useLost.getState().lost) return;
  useLost.setState({ lost: true });
  void import('./storageNotice.ts').then((m) => m.sayNothingIsKept()).catch(() => undefined);
}
