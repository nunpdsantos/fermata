/** A file that hangs never fails: the screen must say so by itself, with a way on (release 41). */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { reloadPage } = vi.hoisted(() => ({ reloadPage: vi.fn() }));
vi.mock('../../utils/pageReload', () => ({ reloadPage }));

import { ViewLoadingFallback, ViewSlot } from '../ViewSlot';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  reloadPage.mockClear();
});
const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const again = () => screen.queryByRole('button', { name: /try again/i });

describe('a screen that never comes', () => {
  it('says so after a while, and "Try again" loads the app anew', async () => {
    render(<ViewSlot viewKey="explore" loaders={{ explore: () => new Promise(() => {}) }} />);
    await pass(5000);
    expect(again()).toBeNull();
    await pass(4000);
    expect(screen.getByRole('status').textContent).toContain('longer than usual');
    fireEvent.click(again()!);
    await pass(5000);
    expect(reloadPage).toHaveBeenCalled();
  });
  it('from one screen of Studio to the next shows nothing at first', async () => {
    const { container } = render(<ViewLoadingFallback quiet />);
    expect(container.querySelector('.animate-spin')).toBeNull();
    await pass(1100);
    expect(container.querySelector('.animate-spin')).toBeTruthy();
    expect(again()).toBeNull();
    await pass(8000);
    expect(again()).toBeTruthy();
  });
});
