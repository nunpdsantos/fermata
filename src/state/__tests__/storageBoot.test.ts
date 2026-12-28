import { describe, expect, it } from 'vitest';
import { secure } from '../storageBoot';

type Page = Window & typeof globalThis;
const page = (get: () => Storage) =>
  Object.defineProperty({}, 'localStorage', { configurable: true, get }) as Page;
const full = (kept: Record<string, string>): Storage =>
  ({
    get length() {
      return Object.keys(kept).length;
    },
    key: (i: number) => Object.keys(kept)[i] ?? null,
    getItem: (key: string) => kept[key] ?? null,
    removeItem: (key: string) => void delete kept[key],
    setItem: () => {
      throw new DOMException('full', 'QuotaExceededError');
    },
  }) as unknown as Storage;

describe('a browser that keeps nothing', () => {
  it('and says so on being asked: the visit goes on, out of a stand-in', () => {
    const here = page(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    expect(secure('localStorage', here)).toBe(false);
    const { localStorage: store } = here;
    expect(store.getItem('a')).toBeNull();
    store.setItem('a', '1');
    expect([store.getItem('a'), store.length, store.key(0)]).toEqual(['1', 1, 'a']);
    store.clear();
    expect(store.length).toBe(0);
  });
  it('or is full: what was saved before is still read, and what is new lasts as long as the tab', () => {
    const kept: Record<string, string> = { old: 'x', gone: 'y' };
    const here = page(() => full(kept));
    expect(secure('localStorage', here)).toBe(false);
    const { localStorage: store } = here;
    expect(store.getItem('old')).toBe('x');
    store.setItem('old', 'z');
    store.setItem('new', '1');
    store.removeItem('gone');
    expect([store.getItem('old'), store.getItem('new'), store.getItem('gone')]).toEqual(['z', '1', null]);
    expect(Array.from({ length: store.length }, (_, i) => store.key(i)).sort()).toEqual(['new', 'old']);
    // Nothing that was there has been written over.
    expect(kept).toEqual({ old: 'x' });
  });
  it('one that keeps things is left alone', () => {
    const real = window.localStorage;
    expect(secure('localStorage')).toBe(true);
    expect(window.localStorage).toBe(real);
    expect(real.getItem('fermatina-probe')).toBeNull();
  });
});
