/**
 * MUST stay the first import of main.tsx: a browser may refuse to keep
 * anything (site data blocked, or its store full), and then `localStorage`
 * throws, on being touched or at every write. The app is played all the same:
 * from here on it reads and writes a stand-in that lasts as long as the tab
 * does, over whatever was saved before and can still be read.
 * state/storageNotice.ts says so, once.
 */
type Kind = 'localStorage' | 'sessionStorage';
const PROBE = 'fermatina-probe';

/** Reads what is really there, keeps what is new here. */
class TabStorage implements Storage {
  [name: string]: unknown;
  // Not private fields by `#`: what is asked of a Storage is asked by name.
  constructor(real: Storage | null) {
    const mine = new Map<string, string | null>();
    const names = () => {
      const all = new Set<string>();
      for (let i = 0; real && i < real.length; i++) all.add(real.key(i)!);
      for (const [key, value] of mine) {
        if (value === null) all.delete(key);
        else all.add(key);
      }
      return [...all];
    };
    const own = {
      getItem: (key: string) => (mine.has(key) ? mine.get(key)! : (real?.getItem(key) ?? null)),
      setItem: (key: string, value: string) => void mine.set(key, String(value)),
      removeItem: (key: string) => {
        mine.set(key, null);
        // What frees room, or was asked to go, goes for good.
        real?.removeItem(key);
      },
      clear: () => names().forEach((key) => own.removeItem(key)),
      key: (i: number) => names()[i] ?? null,
    };
    for (const [name, value] of Object.entries(own)) Object.defineProperty(this, name, { value });
    Object.defineProperty(this, 'length', { get: () => names().length });
  }
  declare readonly length: number;
  declare getItem: Storage['getItem'];
  declare setItem: Storage['setItem'];
  declare removeItem: Storage['removeItem'];
  declare clear: Storage['clear'];
  declare key: Storage['key'];
}

/** Whether what is written there stays; where it does not, the stand-in takes its place. */
export function secure(kind: Kind, on: Window & typeof globalThis = window): boolean {
  let real: Storage | null = null;
  try {
    real = on[kind];
    real.setItem(PROBE, '1');
    real.removeItem(PROBE);
    return true;
  } catch {
    try {
      Object.defineProperty(on, kind, { configurable: true, value: new TabStorage(real) });
    } catch {
      /* As it was: each place that saves has its own way of going on. */
    }
    return false;
  }
}

/** Is what the learner does here kept for the next visit? */
export const lasting = secure('localStorage');
secure('sessionStorage');
