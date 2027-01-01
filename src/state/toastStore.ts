import { create } from 'zustand';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
  /** One button beside the message (e.g. a shared link's "Open"): it runs, then the toast closes. */
  action?: { label: string; onSelect: () => void };
  /** The language of the message and action when it is not the app's (audit 2, P9: a link's language offer). */
  lang?: string;
}

interface ToastState {
  toasts: Toast[];
  /** Returns the new toast's id. */
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
  /** The same message in other words (the language changed): its place and its time stay. */
  rewordToast: (id: string, words: Pick<Toast, 'message' | 'action'>) => void;
}

let nextId = 0;
const MAX_TOASTS = 5;

/** The time each one still has, counted only while it is in sight: one waiting for room (ToastRegion) is not over before it was seen. */
const clocks = new Map<string, { duration: number; timer?: ReturnType<typeof setTimeout> }>();
function run(id: string): void {
  const clock = clocks.get(id);
  if (!clock || clock.timer !== undefined) return;
  clock.timer = setTimeout(() => useToastStore.getState().removeToast(id), clock.duration);
}
/** Those with no room on the screen now: their time begins once they have it. */
export function holdToasts(waiting: ReadonlySet<string>): void {
  for (const [id, clock] of clocks) {
    if (!waiting.has(id)) run(id);
    else if (clock.timer !== undefined) {
      clearTimeout(clock.timer);
      clock.timer = undefined;
    }
  }
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = `toast-${++nextId}`;
    set((state) => {
      // At most five; the oldest go first, but a toast waiting for the
      // learner's choice (one with an action, e.g. a held link's "Open") is
      // never pushed out by newer plain ones.
      const next = [...state.toasts, { ...toast, id }];
      while (next.length > MAX_TOASTS) {
        const i = next.findIndex((t) => !t.action);
        next.splice(i === -1 ? 0 : i, 1);
      }
      return { toasts: next };
    });
    if (toast.duration > 0) {
      clocks.set(id, { duration: toast.duration });
      run(id);
    }
    return id;
  },
  removeToast: (id) => {
    clearTimeout(clocks.get(id)?.timer);
    clocks.delete(id);
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
  rewordToast: (id, words) => set((state) => ({ toasts: state.toasts.map((t) => (t.id === id ? { ...t, ...words } : t)) })),
}));

/** Imperative toast helper */
export function toast(message: string, type: ToastType = 'info', duration = 3000) {
  useToastStore.getState().addToast({ type, message, duration });
}
