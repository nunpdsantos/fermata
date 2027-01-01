import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { _resetAppSoundForTesting, noteAppSound } from '../../core/services/audio';
import { emitExternalNote } from '../externalNotes';
import { AWAKE, stayAwake } from '../stayAwake';

/** A screen that can be kept on, as a browser has it: every lock tells when it goes. */
class Lock extends EventTarget {
  released = false;
  release = async () => {
    this.released = true;
    this.dispatchEvent(new Event('release'));
  };
}
const locks: Lock[] = [];
const on = () => locks.filter((l) => !l.released).length;
let refuses = false;
const request = vi.fn(async () => {
  if (refuses) throw new DOMException('no', 'NotAllowedError');
  const lock = new Lock();
  locks.push(lock);
  return lock;
});
let seen: DocumentVisibilityState = 'visible';
const show = async (state: DocumentVisibilityState) => {
  seen = state;
  // The browser takes it back by itself.
  if (state === 'hidden') for (const l of locks) if (!l.released) await l.release();
  document.dispatchEvent(new Event('visibilitychange'));
  await vi.advanceTimersByTimeAsync(0);
};
const touch = async () => {
  window.dispatchEvent(new Event('pointerup'));
  await vi.advanceTimersByTimeAsync(0);
};
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const MINUTE = 60_000;

describe('the screen stays on while somebody plays', () => {
  let stop = () => {};
  beforeEach(() => {
    vi.useFakeTimers();
    _resetAppSoundForTesting();
    locks.length = 0;
    request.mockClear();
    refuses = false;
    seen = 'visible';
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => seen);
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
    stop = stayAwake();
  });
  afterEach(() => {
    stop();
    Reflect.deleteProperty(navigator, 'wakeLock');
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('from the first touch, asked for once, until a quarter of an hour after the last', async () => {
    await wait(MINUTE);
    expect(request).not.toHaveBeenCalled();
    await touch();
    await touch();
    expect(request.mock.calls).toEqual([['screen']]);
    await wait(10 * MINUTE);
    await touch();
    await wait(14 * MINUTE);
    expect(on()).toBe(1);
    await wait(2 * MINUTE);
    expect(on()).toBe(0);
    // And on again for whoever comes back.
    await touch();
    expect(on()).toBe(1);
  });
  it('a real instrument that is heard is a sign, and so is what the app plays by itself', async () => {
    await touch();
    for (let i = 0; i < 5; i++) {
      await wait(10 * MINUTE);
      emitExternalNote({ midi: 60, on: true, source: 'mic' });
    }
    expect(on()).toBe(1);
    // The metronome: a click now and then, for half an hour, and nobody touches anything.
    for (let i = 0; i < 30; i++) {
      await wait(MINUTE);
      noteAppSound(0, 0.1);
    }
    expect(on()).toBe(1);
    await wait(AWAKE + MINUTE);
    expect(on()).toBe(0);
  });
  it('is asked for again when the page comes back, and not while it is away', async () => {
    await touch();
    await show('hidden');
    expect(on()).toBe(0);
    emitExternalNote({ midi: 60, on: true, source: 'midi' });
    await wait(0);
    expect(on()).toBe(0);
    await show('visible');
    expect(on()).toBe(1);
  });
  it('refused, it is asked for with the next sign, and nothing breaks', async () => {
    refuses = true;
    await touch();
    expect(on()).toBe(0);
    refuses = false;
    await touch();
    expect(on()).toBe(1);
  });
  it('stopped, it lets go and asks no more', async () => {
    await touch();
    stop();
    await touch();
    expect(on()).toBe(0);
    expect(request).toHaveBeenCalledTimes(1);
  });
  it('a browser that has none goes on as before', () => {
    Reflect.deleteProperty(navigator, 'wakeLock');
    expect(() => stayAwake()()).not.toThrow();
  });
});
