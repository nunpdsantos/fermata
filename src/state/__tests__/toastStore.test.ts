import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { holdToasts, useToastStore, toast } from '../toastStore';

describe('toastStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useToastStore.setState({ toasts: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('adds a toast', () => {
    toast('Hello', 'info');
    expect(useToastStore.getState().toasts).toHaveLength(1);
    expect(useToastStore.getState().toasts[0].message).toBe('Hello');
    expect(useToastStore.getState().toasts[0].type).toBe('info');
  });

  it('auto-removes toast after duration', () => {
    toast('Temp', 'success', 2000);
    expect(useToastStore.getState().toasts).toHaveLength(1);
    vi.advanceTimersByTime(2000);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('one that waits for room keeps its whole time until it is in sight', () => {
    toast('Waits', 'success', 2000);
    toast('Seen', 'info', 2000);
    const shown = () => useToastStore.getState().toasts.map((t) => t.message);
    const [{ id }] = useToastStore.getState().toasts;
    holdToasts(new Set([id]));
    vi.advanceTimersByTime(60_000);
    expect(shown()).toEqual(['Waits']);
    holdToasts(new Set());
    vi.advanceTimersByTime(1999);
    expect(shown()).toEqual(['Waits']);
    vi.advanceTimersByTime(1);
    expect(shown()).toEqual([]);
  });

  it('manually removes a toast', () => {
    toast('Remove me', 'warning');
    const id = useToastStore.getState().toasts[0].id;
    useToastStore.getState().removeToast(id);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('limits to 5 visible toasts', () => {
    for (let i = 0; i < 7; i++) {
      toast(`Toast ${i}`, 'info', 0);
    }
    expect(useToastStore.getState().toasts.length).toBeLessThanOrEqual(5);
  });

  it('defaults to info type and 3s duration', () => {
    toast('Default');
    const t = useToastStore.getState().toasts[0];
    expect(t.type).toBe('info');
    expect(t.duration).toBe(3000);
    vi.advanceTimersByTime(3000);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });
});
