import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';

// ---------------------------------------------------------------------------
// Mock dependencies
// ---------------------------------------------------------------------------
const mockResumeAudio = vi.fn().mockResolvedValue(undefined);
const mockStartSustainedNote = vi.fn();
const mockStopSustainedNote = vi.fn();
const mockSetMasterVolume = vi.fn();

vi.mock('../../core/services/audio.ts', () => ({
  resumeAudio: (...args: unknown[]) => mockResumeAudio(...args),
  startSustainedNote: (...args: unknown[]) => mockStartSustainedNote(...args),
  stopSustainedNote: (...args: unknown[]) => mockStopSustainedNote(...args),
  setMasterVolume: (...args: unknown[]) => mockSetMasterVolume(...args),
  SYNTH_PRESETS: {
    piano: { volume: 0.5 },
    classic: { volume: 0.5 },
    organ: { volume: 0.5 },
    strings: { volume: 0.5 },
    pluck: {},
  },
}));

// The hook must never touch an engine directly — the InstrumentVoice seam
// (instrumentVoices.ts) owns engine choice. This mock exists purely to pin
// that regression: a direct KS call here is what bypassed the WS10 sampler.
const mockKSStartNote = vi.fn();
const mockKSStopNote = vi.fn();

vi.mock('../../services/karplusStrong.ts', () => ({
  resumeContext: vi.fn().mockResolvedValue(undefined),
  startNote: (...args: unknown[]) => mockKSStartNote(...args),
  stopNote: (...args: unknown[]) => mockKSStopNote(...args),
  setVolume: vi.fn(),
}));

import { useAudio } from '../useAudio';
import { useAppStore } from '../../state/store';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const noteC = { natural: 'C', accidental: '' } as const;

beforeEach(() => {
  vi.clearAllMocks();
  mockResumeAudio.mockResolvedValue(undefined);
  useAppStore.setState({
    synthPreset: 'piano',
    volume: 0.7,
    activeNotes: new Set<number>(),
  });
});

afterEach(() => {
  cleanup();
});

// =========================================================================
// Basic API
// =========================================================================
describe('useAudio — API shape', () => {
  it('returns noteOn and noteOff functions', () => {
    const { result } = renderHook(() => useAudio());
    expect(typeof result.current.noteOn).toBe('function');
    expect(typeof result.current.noteOff).toBe('function');
  });
});

// =========================================================================
// noteOn
// =========================================================================
describe('useAudio — noteOn', () => {
  it('resumes core audio (and thus the registered voice) on every call', async () => {
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
      await result.current.noteOn(noteC, 5);
    });

    // Per-call resume keeps engines awake across instrument flips; it is a
    // no-op when the context is already running.
    expect(mockResumeAudio).toHaveBeenCalledTimes(2);
  });

  it('routes every note through core startSustainedNote (seam decides the engine)', async () => {
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
    });

    expect(mockStartSustainedNote).toHaveBeenCalledWith(
      noteC,
      4,
      expect.objectContaining({ volume: expect.any(Number) }),
      undefined,
    );
    // The string a fret was pressed on goes with it.
    await act(async () => {
      await result.current.noteOn(noteC, 4, 3);
    });
    expect(mockStartSustainedNote).toHaveBeenLastCalledWith(noteC, 4, expect.anything(), 3);
  });

  it('NEVER calls Karplus-Strong directly — the regression that hid the guitar sampler', async () => {
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
    });
    act(() => {
      result.current.noteOff(60);
    });

    expect(mockKSStartNote).not.toHaveBeenCalled();
    expect(mockKSStopNote).not.toHaveBeenCalled();
  });

  it('routes the vestigial pluck preset through core like everything else', async () => {
    useAppStore.setState({ synthPreset: 'pluck' });
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
    });

    expect(mockStartSustainedNote).toHaveBeenCalled();
    expect(mockKSStartNote).not.toHaveBeenCalled();
  });

  it('returns the MIDI number', async () => {
    const { result } = renderHook(() => useAudio());

    let midi: number | undefined;
    await act(async () => {
      midi = await result.current.noteOn(noteC, 4);
    });

    expect(midi).toBe(60); // C4
  });

  it('adds MIDI number to activeNotes in store', async () => {
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
    });

    expect(useAppStore.getState().activeNotes.has(60)).toBe(true);
  });

  it('pushes the session volume through core before sounding', async () => {
    useAppStore.setState({ volume: 0.42 });
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
    });

    expect(mockSetMasterVolume).toHaveBeenCalledWith(0.42);
  });

  it('still sounds the note when resume fails (warns, does not throw)', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockResumeAudio.mockRejectedValueOnce(new Error('blocked'));
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
    });

    expect(mockStartSustainedNote).toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});

// =========================================================================
// noteOff
// =========================================================================
describe('useAudio — noteOff', () => {
  it('stops via core stopSustainedNote', () => {
    const { result } = renderHook(() => useAudio());

    act(() => {
      result.current.noteOff(60);
    });

    expect(mockStopSustainedNote).toHaveBeenCalledWith(60);
  });

  it('removes MIDI number from activeNotes', async () => {
    const { result } = renderHook(() => useAudio());

    await act(async () => {
      await result.current.noteOn(noteC, 4);
    });
    expect(useAppStore.getState().activeNotes.has(60)).toBe(true);

    act(() => {
      result.current.noteOff(60);
    });
    expect(useAppStore.getState().activeNotes.has(60)).toBe(false);
  });
});

// =========================================================================
// The first note of a visit, on a phone (wakeAudio.ts)
// =========================================================================
describe('useAudio — a note that had to wait for the sound', () => {
  /** Asked for on the press; the sound wakes `wait` ms later, when the finger is lifted. */
  async function late(wait: number) {
    const { result } = renderHook(() => useAudio());
    mockResumeAudio.mockImplementationOnce(() => new Promise<void>((r) => setTimeout(r, wait)));
    const asked = result.current.noteOn(noteC, 4);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(wait);
      await asked;
    });
    return result;
  }
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('rings for a moment, though the finger is already up', async () => {
    const result = await late(120);
    act(() => result.current.noteOff(60));
    expect(mockStopSustainedNote).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(599));
    expect(mockStopSustainedNote).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(mockStopSustainedNote).toHaveBeenCalledExactlyOnceWith(60);
    expect(useAppStore.getState().activeNotes.has(60)).toBe(false);
  });

  it('is not cut short when the same key is touched again meanwhile', async () => {
    const result = await late(120);
    act(() => result.current.noteOff(60));
    act(() => vi.advanceTimersByTime(300));
    await act(async () => void (await result.current.noteOn(noteC, 4)));
    act(() => vi.advanceTimersByTime(2000));
    expect(mockStopSustainedNote).not.toHaveBeenCalled(); // that finger is still down
    act(() => result.current.noteOff(60));
    expect(mockStopSustainedNote).toHaveBeenCalledTimes(1);
  });

  it('and that second touch is seen as a new note, so an answer can be taken back', async () => {
    const result = await late(120);
    act(() => result.current.noteOff(60));
    const seen: boolean[] = [];
    const stop = useAppStore.subscribe((s) => seen.push(s.activeNotes.has(60)));
    await act(async () => void (await result.current.noteOn(noteC, 4)));
    stop();
    expect(seen).toEqual([false, true]);
  });

  it('is as loud as the sound is by then, not as it was at the touch', async () => {
    const { result } = renderHook(() => useAudio());
    mockResumeAudio.mockImplementationOnce(() => new Promise<void>((r) => setTimeout(r, 120)));
    const asked = result.current.noteOn(noteC, 4);
    act(() => useAppStore.setState({ volume: 0.2 }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(120);
      await asked;
    });
    expect(mockSetMasterVolume).toHaveBeenLastCalledWith(0.2);
  });

  it('never sounds on another screen', async () => {
    const { result, unmount } = renderHook(() => useAudio());
    mockResumeAudio.mockImplementationOnce(() => new Promise<void>((r) => setTimeout(r, 120)));
    const asked = result.current.noteOn(noteC, 4);
    unmount();
    await vi.advanceTimersByTimeAsync(120);
    await asked;
    expect(mockStartSustainedNote).not.toHaveBeenCalled();
    expect(useAppStore.getState().activeNotes.has(60)).toBe(false);
  });

  it('changes nothing once the sound is awake: a note stops as the finger lifts', async () => {
    const result = await late(5);
    act(() => result.current.noteOff(60));
    expect(mockStopSustainedNote).toHaveBeenCalledTimes(1);
  });
});
