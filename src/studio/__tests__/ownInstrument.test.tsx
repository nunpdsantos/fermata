import { act, cleanup, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TimedNote } from '../../core/services/audio';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
vi.mock('../../services/microphone/support', () => ({
  microphoneSupported: () => true,
  makeAudioContext: () => ({ close: () => Promise.resolve() }),
}));

import { closeTuner, useTunerRequest } from '../../components/tuner/tunerRequest';
import { emitExternalNote } from '../../services/externalNotes';
import { useMidiStatus } from '../../services/midi/midiStatus';
import { setMic, useMic } from '../../services/microphone/micSwitch';
import { APP_SOUND_TAIL_MS } from '../../services/microphone/playedNotes';
import { useAppStore } from '../../state/store';
import { HandsInTime } from '../lesson/BothHands';
import { linesOf, typed, wholeOf } from '../lesson/duet';
import { InTime } from '../lesson/reading';
import { PACES } from '../lesson/staff';
import { usePlayer } from '../lesson/usePlayer';
import { HearIt, TuneIt } from '../practice/OwnInstrument';
import { all, audio, click, copy, heading, reset } from './helpers/lessonDriver';

reset();
beforeEach(() => {
  setMic({ kind: 'off' });
  useMidiStatus.setState({ state: 'off', devices: [] });
});
const listen = () => act(() => setMic({ kind: 'on', heard: null }));
const heard = (midi: number) => act(async () => emitExternalNote({ midi, on: true, source: 'mic' }));

describe('a real instrument', () => {
  const show = (Screen: typeof HearIt) => {
    const done = vi.fn();
    const Shown = () => <Screen player={usePlayer()} done={done} />;
    render(<Shown />);
    return done;
  };
  it('is heard once the microphone is on, and each note is named', async () => {
    const done = show(HearIt);
    expect(heading()).toBe('Let it hear your piano');
    listen();
    expect(heading()).toBe('Now play any note');
    expect(done).not.toHaveBeenCalled();
    await heard(60);
    expect(heading()).toBe('✓It heard C');
    await heard(66);
    expect(heading()).toBe('✓It heard F♯');
    expect(done).toHaveBeenCalledTimes(1);
    expect(all('.ft-heard [data-on]').map((x) => x.textContent)).toEqual(['C', 'F♯']);
  });
  it('is not needed: whoever has none goes on, on the screen', async () => {
    const done = show(HearIt);
    await click('No piano here');
    expect(heading()).toBe('Then play on the screen');
    expect(done).toHaveBeenCalledTimes(1);
  });
  it('is let go of: the microphone off, and what was heard with it', async () => {
    show(HearIt);
    listen();
    await heard(69);
    await click('No piano here');
    expect(useMic.getState().state.kind).toBe('off');
    expect(heading()).toBe('Then play on the screen');
    expect(all('.ft-heard [data-on]')).toEqual([]);
  });
  it('that was heard, and no longer is, says so', async () => {
    // Asked for again, it is there after all.
    show(HearIt);
    await click('Microphone');
    listen();
    await heard(69);
    act(() => setMic({ kind: 'problem', problem: 'ended' }));
    expect(heading()).toBe('It has stopped listening');
  });
  it('on a cable: what is missing is said, and a note only asked for once it can come', async () => {
    const cable = (state: 'denied' | 'error' | 'on', ...devices: string[]) =>
      act(() => useMidiStatus.setState({ state, devices }));
    show(HearIt);
    cable('denied');
    expect(heading()).toBe('The cable was not allowed');
    cable('error');
    expect(heading()).toBe('The cable did not answer');
    cable('on');
    expect(heading()).toBe('Plug in your keyboard');
    cable('on', 'Its keys');
    expect(heading()).toBe('Now play any note');
    expect(copy()).toBe('Its keys');
    await heard(60);
    expect(heading()).toBe('✓It heard C');
    // Pulled out: it no longer counts, and the way on is said.
    cable('on');
    expect(heading()).toBe('Plug in your keyboard');
    // Another one in its place has not been heard yet.
    cable('on', 'Other keys');
    expect(heading()).toBe('Now play any note');
    expect(all('.ft-heard [data-on]')).toEqual([]);
    await heard(62);
    expect(heading()).toBe('✓It heard D');
  });
  it('is asked for once: without a guitar to tune, there is none to hear', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    show(TuneIt);
    await click('No guitar here');
    cleanup();
    const done = show(HearIt);
    expect(heading()).toBe('Then play on the screen');
    expect(done).toHaveBeenCalledTimes(1);
  });
  it('that has strings is tuned first', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    const done = show(TuneIt);
    await click('Open the tuner');
    expect(useTunerRequest.getState().open).toBe(true);
    act(closeTuner);
    // The tuner says nothing of what it heard: the learner does.
    expect(heading()).toBe('Are all six in tune?');
    expect(done).not.toHaveBeenCalled();
    await click('Yes, all six');
    expect(heading()).toBe('✓Six strings in tune');
    expect(done).toHaveBeenCalledTimes(1);
  });
});

describe('with the beat, through the microphone', () => {
  const tune = { notes: [0, 2, 4, 5, 4, 2, 0], beats: [1, 1, 1, 1, 1, 1, 2], bar: 4 };
  const [gap] = PACES;
  /** When the app is silent again, in seconds: it hears nothing before, and a note still rings a second after its end. */
  const quietFrom = (notes: readonly TimedNote[]) =>
    Math.max(...notes.filter((n) => n.volume !== 0).map((n) => n.at + n.duration + 1)) +
    APP_SOUND_TAIL_MS / 1000;
  const Tune = ({ done, echo }: { done: () => void; echo?: boolean }) => (
    <InTime player={usePlayer()} done={done} label="In time" won="In time!" tunes={[tune]} echo={echo} />
  );
  const played = async (lead: number) => {
    audio.now += 1000;
    const from = audio.now;
    await click('Start');
    const [phrase, on] = [audio.phrases.at(-1)!, audio.on!];
    for (const [i, n] of tune.notes.entries()) {
      // The microphone tells of a note a tenth of a second after it was struck.
      audio.now = from + (lead + i) * gap * 1000 + 120;
      await heard(60 + n);
    }
    await act(async () => {
      audio.now = from + (lead + 8) * gap * 1000;
      on.onComplete();
    });
    return phrase;
  };
  it('the count is heard, and then the app keeps quiet and listens', async () => {
    listen();
    const done = vi.fn();
    render(<Tune done={done} />);
    expect(copy()).toBe('Then the count goes quiet, and it listens.');
    const phrase = await played(4);
    expect(phrase.filter((n) => n.volume !== 0).length).toBeGreaterThan(1);
    expect(quietFrom(phrase)).toBeLessThanOrEqual(4 * gap);
    expect(heading()).toBe('✓In time!');
    expect(done).toHaveBeenCalledTimes(1);
  });
  it('a line to give back is heard whole, and has a bar to fade in', async () => {
    listen();
    const done = vi.fn();
    render(<Tune done={done} echo />);
    const phrase = await played(12);
    expect(quietFrom(phrase)).toBeLessThanOrEqual(12 * gap);
    const loud = phrase.filter((n) => n.volume !== 0 && n.duration > 0.2);
    expect(loud).toHaveLength(tune.notes.length);
    expect(done).toHaveBeenCalledTimes(1);
  });
  it('on the screen the beat goes on under the tune, as ever', async () => {
    render(<Tune done={vi.fn()} />);
    await click('Start');
    expect(quietFrom(audio.phrases.at(-1)!)).toBeGreaterThan(8 * gap);
  });
  it('of two parts one is asked for: it hears one note at a time', async () => {
    listen();
    const done = vi.fn();
    const whole = wholeOf(linesOf([typed({ right: 'C D E F', left: 'C,4' })], 'piano'));
    const Two = () => (
      <HandsInTime player={usePlayer()} done={done} label="In time" won="Both!" whole={whole} />
    );
    render(<Two />);
    expect(all('.ft-whose [aria-pressed="true"]').map((b) => b.textContent)).toEqual(['Right']);
    await click('Both');
    expect(copy()).toBe('The microphone hears one note at a time.');
    expect(useMic.getState().state.kind).toBe('on');
  });
});
