/** A panel over the whole screen says so as it opens: a lesson that plays, or counts the learner in, stops then. */
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, render, renderHook } from '@testing-library/react';
import { Sheet } from '../Sheet';
import { onSheetOpened } from '../sheetOpen';
import { QuickSearch } from '../../navigation/QuickSearch';
import { useAppStore } from '../../../state/store';

const { stops } = vi.hoisted(() => ({ stops: vi.fn() }));
vi.mock('../../explore/progression/progressionLoop', async (orig) => {
  const real = await orig<typeof import('../../explore/progression/progressionLoop')>();
  return {
    ...real,
    ProgressionLoop: class extends real.ProgressionLoop {
      stop(...args: Parameters<InstanceType<typeof real.ProgressionLoop>['stop']>) {
        stops();
        super.stop(...args);
      }
    },
  };
});

const heard = vi.fn();
afterEach(() => {
  cleanup();
  heard.mockClear();
  stops.mockClear();
  useAppStore.setState({ quickSearchOpen: false });
});

it('a sheet speaks when it opens, not while it is closed nor as it closes', () => {
  const off = onSheetOpened(heard);
  const sheet = (open: boolean) => (
    <Sheet open={open} onClose={() => undefined} title="Settings" closeLabel="Close">
      x
    </Sheet>
  );
  const { rerender } = render(sheet(false));
  expect(heard).not.toHaveBeenCalled();
  rerender(sheet(true));
  expect(heard).toHaveBeenCalledTimes(1);
  rerender(sheet(false));
  expect(heard).toHaveBeenCalledTimes(1);
  off();
});

it('Quick Search too', () => {
  const off = onSheetOpened(heard);
  render(<QuickSearch />);
  expect(heard).not.toHaveBeenCalled();
  act(() => useAppStore.setState({ quickSearchOpen: true }));
  expect(heard).toHaveBeenCalledTimes(1);
  off();
});

it("a lesson's player stops what it was playing or counting when one opens", async () => {
  const { usePlayer } = await import('../../../studio/lesson/usePlayer');
  const { sheetOpened } = await import('../sheetOpen');
  const { unmount } = renderHook(() => usePlayer());
  stops.mockClear();
  act(() => sheetOpened());
  expect(stops).toHaveBeenCalledTimes(1);
  unmount();
});
