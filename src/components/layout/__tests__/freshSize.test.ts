import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepUpWithTheWindow } from '../freshSize';

describe('a page at rest keeps up with the size of its window', () => {
  let stop = () => {};
  const sheets = () => document.head.querySelectorAll('style').length;
  const resize = () => window.dispatchEvent(new Event('resize'));
  beforeEach(() => {
    vi.useFakeTimers();
    document.head.replaceChildren();
    stop = keepUpWithTheWindow();
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
  });

  it('a sheet with a rule in it comes with the change, and goes', () => {
    resize();
    expect(sheets()).toBe(1);
    expect(document.head.querySelector('style')!.sheet!.cssRules).toHaveLength(1);
    vi.runAllTimers();
    expect(sheets()).toBe(0);
  });
  it('a window being dragged has one at a time, and one goes after the last change', () => {
    for (let i = 0; i < 9; i++) {
      resize();
      expect(sheets()).toBe(1);
      vi.advanceTimersByTime(20);
    }
    resize();
    vi.runAllTimers();
    expect(sheets()).toBe(0);
  });
  it('nothing after it was told to stop', () => {
    stop();
    resize();
    expect(sheets()).toBe(0);
  });
});
