import { describe, it, expect, beforeEach, vi } from 'vitest';
import type * as AudioModule from '../audio';
import type { Note, NaturalNote } from '../../types/music';

const N = (natural: NaturalNote): Note => ({ natural, accidental: '' });

// ---------------------------------------------------------------------------
// Mock AudioContext (pattern from src/services/__tests__/karplusStrong.test.ts)
// ---------------------------------------------------------------------------

function makeGainParam() {
  return {
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}

function setupMockAudioContext() {
  const oscillators: Array<{
    type: string;
    frequency: { value: number };
    detune: { value: number };
    connect: ReturnType<typeof vi.fn>;
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
    onended: (() => void) | null;
  }> = [];

  const mockCtx = {
    sampleRate: 44100,
    state: 'running' as AudioContextState,
    currentTime: 0,
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),
    close: vi.fn(),
    createGain: vi.fn(() => ({ gain: makeGainParam(), connect: vi.fn(), disconnect: vi.fn() })),
    createOscillator: vi.fn(() => {
      const osc = {
        type: 'sine',
        frequency: { value: 0 },
        detune: { value: 0 },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
        onended: null as (() => void) | null,
      };
      oscillators.push(osc);
      return osc;
    }),
    createDynamicsCompressor: vi.fn(() => ({
      threshold: { value: 0 },
      knee: { value: 0 },
      ratio: { value: 0 },
      attack: { value: 0 },
      release: { value: 0 },
      connect: vi.fn(),
    })),
    createConvolver: vi.fn(() => ({ buffer: null, connect: vi.fn() })),
    createBiquadFilter: vi.fn(() => ({
      type: 'lowpass',
      frequency: { value: 0 },
      Q: { value: 1 },
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createBuffer: vi.fn((channels: number, length: number, sampleRate: number) => ({
      numberOfChannels: channels,
      length,
      sampleRate,
      getChannelData: vi.fn(() => new Float32Array(length)),
    })),
  };

  vi.stubGlobal('AudioContext', function MockAudioContext() {
    return mockCtx;
  } as unknown as typeof AudioContext);

  return { mockCtx, oscillators };
}

function makeVoice(handles: boolean) {
  return {
    playNote: vi.fn((_midi: number, _when: number, _duration: number, _velocity: number) => handles),
    startNote: vi.fn((_midi: number, _velocity: number) => handles),
    stopNote: vi.fn((_midi: number) => {}),
    setVolume: vi.fn((_volume: number) => {}),
    resume: vi.fn(() => Promise.resolve()),
    cancelScheduled: vi.fn(() => {}),
  };
}

// Core audio uses module-level singletons (AudioContext, registered voice), so
// every test re-imports a fresh module instance.
async function freshAudio(): Promise<typeof AudioModule> {
  return (await import('../audio.ts')) as typeof AudioModule;
}

beforeEach(() => {
  vi.resetModules();
  vi.restoreAllMocks();
});

describe('instrument voice seam — one-shot routing', () => {
  it('routes playNote to the registered voice and skips the synth', async () => {
    const { mockCtx } = setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    audio.playNote(N('C'), 4, 0.5);

    // C4 = MIDI 60; immediate → when offset 0; default velocity 0.5
    expect(voice.playNote).toHaveBeenCalledWith(60, 0, 0.5, 0.5, undefined, undefined);
    expect(mockCtx.createOscillator).not.toHaveBeenCalled();
  });

  it('falls back to the FM synth when the voice declines', async () => {
    const { mockCtx } = setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(false);
    audio.setInstrumentVoice(voice);

    audio.playNote(N('C'), 4, 0.5);

    expect(voice.playNote).toHaveBeenCalled();
    expect(mockCtx.createOscillator).toHaveBeenCalled();
  });

  it('offers every chord note to the voice', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    audio.playChord([N('C'), N('E'), N('G')], 4, 1);

    expect(voice.playNote).toHaveBeenCalledTimes(3);
    const midis = voice.playNote.mock.calls.map((c) => c[0]);
    expect(midis).toEqual([60, 64, 67]);
  });

  it('routes a full scale (with octave note) through the voice', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    audio.playScale(
      [N('C'), N('D'), N('E'), N('F'), N('G'), N('A'), N('B')],
      4,
      true,
      false
    );

    // 7 scale notes + the octave root
    expect(voice.playNote).toHaveBeenCalledTimes(8);
    expect(voice.playNote.mock.calls[0][0]).toBe(60); // C4
    expect(voice.playNote.mock.calls[7][0]).toBe(72); // C5
  });
});

describe('instrument voice seam — sustained + controls', () => {
  it('delegates sustained start/stop to the voice', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    const midi = audio.startSustainedNote(N('C'), 4);
    expect(midi).toBe(60);
    expect(voice.startNote).toHaveBeenCalledWith(60, 0.5, undefined);

    audio.stopSustainedNote(60);
    expect(voice.stopNote).toHaveBeenCalledWith(60);
  });

  it('setMasterVolume pushes to the voice', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    audio.setMasterVolume(0.4);
    expect(voice.setVolume).toHaveBeenCalledWith(0.4);
  });

  it('resumeAudio resumes the voice', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    await audio.resumeAudio();
    expect(voice.resume).toHaveBeenCalled();
  });
});

// Audit W0-04 review B1 / ledger W8-01 (F-02): stopPlayback only silenced the
// FM fallback. Once samples decode, every scale/progression note is handed to
// the registered voice up front (on the audio clock), so "stop" stopped nothing
// and an abandoned ear-training scale rang on under the next item.
describe('stopPlayback — cancels what the voice has scheduled', () => {
  it('a pre-scheduled scale on the voice is cancelled by stopPlayback', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    audio.playScale([N('C'), N('D'), N('E'), N('F'), N('G'), N('A'), N('B')], 4, true, false, 0.35);
    // All 8 notes are handed over immediately, the last ~2.8 s in the future.
    expect(voice.playNote).toHaveBeenCalledTimes(8);
    expect(voice.playNote.mock.calls[7][1]).toBeGreaterThan(2.5);

    audio.stopPlayback();
    expect(voice.cancelScheduled).toHaveBeenCalledTimes(1);
  });

  it('does not release sustained notes the user is holding on the voice', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);

    audio.startSustainedNote(N('E'), 4);
    audio.stopPlayback();
    expect(voice.stopNote).not.toHaveBeenCalled();
  });

  it('is safe with no voice registered', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    audio.setInstrumentVoice(null);
    expect(() => audio.stopPlayback()).not.toThrow();
  });
});

// Round-2 review B2: a playback RESTART must cancel sound only. stopPlayback()
// also clears every tracked visual timeout, which killed another component's
// onComplete (the chord panel's arpeggio never un-lit its keys).
describe('cancelScheduledAudio — sound only, visuals and held notes untouched', () => {
  it("cancels the voice's scheduled one-shots", async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);
    audio.playScale([N('C'), N('D'), N('E')], 4, true, false, 0.35);
    audio.cancelScheduledAudio();
    expect(voice.cancelScheduled).toHaveBeenCalledTimes(1);
  });

  it('fades and stops FM one-shots but leaves a held FM note sounding', async () => {
    const { oscillators } = setupMockAudioContext();
    const audio = await freshAudio();
    audio.setInstrumentVoice(makeVoice(false)); // FM fallback path
    audio.startSustainedNote(N('E'), 4);
    const heldCount = oscillators.length;
    audio.playNote(N('C'), 4, 2);
    const oneShots = oscillators.slice(heldCount);
    expect(oneShots.length).toBeGreaterThan(0);

    audio.cancelScheduledAudio();

    for (const o of oneShots) {
      const lastStop = o.stop.mock.calls[o.stop.mock.calls.length - 1][0] as number;
      expect(lastStop).toBeLessThanOrEqual(0.1); // currentTime 0 + fade
    }
    for (const o of oscillators.slice(0, heldCount)) {
      expect(o.stop).not.toHaveBeenCalled();
    }
  });

  it("does not clear tracked visual timeouts: a playback's onComplete still fires", async () => {
    vi.useFakeTimers();
    try {
      setupMockAudioContext();
      const audio = await freshAudio();
      audio.setInstrumentVoice(makeVoice(true));
      const onComplete = vi.fn();
      audio.playArpeggioAscending([N('C'), N('E'), N('G')], 4, 0.35, () => {}, onComplete);
      vi.advanceTimersByTime(200);
      audio.cancelScheduledAudio();
      vi.advanceTimersByTime(5000);
      expect(onComplete).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('W10-09: classical melodic minor sounds its raised ascent and natural descent', () => {
  it.each([
    ['A', '', [69, 71, 72, 74, 76, 78, 80, 81, 79, 77, 76, 74, 72, 71, 69]],
    ['E', '', [64, 66, 67, 69, 71, 73, 75, 76, 74, 72, 71, 69, 67, 66, 64]],
    ['B', 'b', [70, 72, 73, 75, 77, 79, 81, 82, 80, 78, 77, 75, 73, 72, 70]],
  ] as const)('%s%s: every sounding pitch and onset, top tonic once', async (natural, accidental, expected) => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const { buildScale } = await import('../../constants/scales');
    const { classicalDescendingNotes } = await import('../../utils/classicalScale');
    const root = { natural, accidental };
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);
    audio.playScale(buildScale(root, 'melodic_minor').notes, 4, true, true, 0.25, undefined, undefined, {}, classicalDescendingNotes(root, 'melodic_minor'));
    expect(voice.playNote.mock.calls.map((c) => c[0])).toEqual(expected);
    voice.playNote.mock.calls.forEach((c, i) => {
      expect(c[1]).toBeCloseTo(i * 0.2875);
      expect(c[2]).toBe(0.25);
    });
  });

  it('an unqualified jazz caller still uses the raised form in both directions', async () => {
    setupMockAudioContext();
    const audio = await freshAudio();
    const { buildScale } = await import('../../constants/scales');
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);
    audio.playScale(buildScale(N('A'), 'melodic_minor').notes, 4, true, true, 0.25);
    expect(voice.playNote.mock.calls.map((c) => c[0])).toEqual([69, 71, 72, 74, 76, 78, 80, 81, 80, 78, 76, 74, 72, 71, 69]);
  });
});

describe('practice timed phrase — shown pitches and cancellable visual callbacks', () => {
  it('hands the exact scale, dyad and pinch schedule to the registered voice', async () => {
    const { mockCtx } = setupMockAudioContext();
    mockCtx.currentTime = 10;
    const audio = await freshAudio();
    const voice = makeVoice(true);
    audio.setInstrumentVoice(voice);
    const { practiceSchedule, scalePractice, rightHandPractice, technicalSet } = await import('../../../components/practice/practiceModel');
    const { TUNING_STANDARD: tuning } = await import('../../constants/guitarTunings');
    for (const route of [scalePractice(N('C'), 'major', tuning, 2, 'im')!, rightHandPractice(N('C'), 'major', tuning, 'p+a-i-m-i')!, technicalSet(N('C'), 'major', tuning).find((i) => i.id === 'thirds-together')!.route!]) {
      voice.playNote.mockClear();
      const schedule = practiceSchedule(route, 80);
      audio.playTimedNotes(schedule.notes);
      const shown = route.events.flatMap((e) => e.notes.map((n) => n.midi));
      expect(voice.playNote.mock.calls.map((c) => c[0])).toEqual(shown);
      voice.playNote.mock.calls.forEach((c, i) => {
        expect(c[1]).toBeCloseTo(schedule.notes[i].at);
        expect(c[2]).toBeCloseTo(schedule.notes[i].duration);
      });
    }
  });
  it('another playback or a view exit cancels timed highlights and settles once', async () => {
    vi.useFakeTimers();
    try {
      setupMockAudioContext();
      const audio = await freshAudio();
      audio.setInstrumentVoice(makeVoice(true));
      const onNotePlay = vi.fn();
      const onComplete = vi.fn();
      audio.playTimedNotes([0, 1, 2].map((at) => ({ note: { ...N('C'), octave: 3 }, at, duration: 0.9 })), {}, { onNotePlay, onComplete });
      vi.advanceTimersByTime(1000);
      expect(onNotePlay.mock.calls).toEqual([[0], [1]]);
      audio.cancelScheduledAudio();
      vi.advanceTimersByTime(5000);
      expect(onNotePlay).toHaveBeenCalledTimes(2);
      expect(onComplete).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });
});
