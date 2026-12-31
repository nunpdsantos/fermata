import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
/** The voice, a frame at a time, where the microphone would be. */
const voice = vi.hoisted(() => ({
  read: null as null | ((heard: { frequency: number; clarity: number } | null, at: number) => void),
}));
vi.mock('../../services/microphone/micSession', async (original) => ({
  ...(await original<object>()),
  closeMic: () => undefined,
  subscribeMicFrames: (read: typeof voice.read) => {
    voice.read = read;
    return () => (voice.read = null);
  },
}));
vi.mock('../../services/microphone/support', async (original) => ({
  ...(await original<object>()),
  microphoneSupported: () => true,
}));

import { setMic, useMic, type MicState } from '../../services/microphone/micSwitch';
import { openPractice, useFront } from '../front/front';
import { Sing, type Line } from '../practice/Sing';
import SingPractice from '../practice/SingPractice';
import { useLesson } from '../lesson/place';
import { usePlayer } from '../lesson/usePlayer';
import { all, audio, choose, click, finish, heading, looks, reset } from './helpers/lessonDriver';

const FRAME = 33;
const done = vi.fn();
const LINES: Line[] = [{ notes: [0, 4] }, { notes: [7] }];
function Screen({ read, lines = LINES }: { read?: boolean; lines?: Line[] }) {
  return (
    <Sing player={usePlayer()} done={done} label="By ear" lines={lines} read={read} more="Another one" />
  );
}
/** Sings a note, by its MIDI number, for so long. */
const sing = async (midi: number | null, ms = 600) => {
  await act(async () => {
    for (let t = 0; t < ms; t += FRAME) {
      audio.now += FRAME;
      voice.read!(
        midi === null ? null : { frequency: 440 * 2 ** ((midi - 69) / 12), clarity: 0.95 },
        audio.now,
      );
    }
  });
};
const lane = () => document.querySelector<HTMLElement>('.ft-lane')!;
const listen = async (name = 'Listen') => {
  await click(name);
  await finish();
  // What was played has died away in the room.
  audio.now += 5000;
};

reset();
beforeEach(() => {
  done.mockClear();
  setMic({ kind: 'off' });
});

describe('singing alone', () => {
  it('is heard, sung and compared; "Not yet" plays it again, "Yes" goes on, and the last one ends it', async () => {
    render(<Screen />);
    expect(heading()).toMatch(/^(Listen|Hear \d notes), then sing$/);
    expect(all('.ft-choices button').every((b) => b.hasAttribute('disabled'))).toBe(true);
    // Before it is ever turned on, what the microphone does is said.
    expect(document.querySelector('.ft-copy')!.textContent).toMatch(/Nothing is recorded/);
    await listen();
    expect(heading()).toBe('Sing. Was it the same?');
    const heard = audio.phrases.length;
    await choose(1);
    expect(audio.phrases).toHaveLength(heard + 1);
    await finish();
    await choose(0);
    // Nobody listened but the learner, and the title says so.
    expect(heading()).toBe('✓The same, by your ear!');
    expect(looks()).toEqual(['right', 'right']);
    expect(done).not.toHaveBeenCalled();
    await click('Another one');
    expect(heading()).toMatch(/^(Listen|Hear \d notes), then sing$/);
    await listen();
    await choose(0);
    expect(done).toHaveBeenCalledTimes(1);
  });
  it('from the staff, gives the first note only, then plays it all to compare; the names come at the end', async () => {
    render(<Screen read />);
    await listen();
    expect(audio.phrases.at(-1)).toHaveLength(1);
    expect(heading()).toBe('Now sing it all');
    expect(document.querySelector('.ft-score')!.textContent).not.toMatch(/[CE]/);
    await listen('Compare');
    expect(audio.phrases.at(-1)).toHaveLength(2);
    expect(heading()).toBe('Sing. Was it the same?');
    await choose(0);
    expect(document.querySelector('.ft-score')!.textContent).toMatch(/C.*E/);
  });
});

describe('singing with the microphone', () => {
  beforeEach(() => setMic({ kind: 'on' } as MicState));
  const start = async (props: Parameters<typeof Screen>[0] = {}) => {
    render(<Screen {...props} />);
    await act(async () => {
      await vi.waitFor(() => expect(voice.read).toBeTruthy());
    });
  };
  it('each note waits for the voice, in any octave, and is counted once', async () => {
    await start();
    // Not its turn before it has been heard.
    await sing(60);
    // Nor is there anything to read: it is to be sung by ear.
    expect(document.querySelectorAll('.ft-head')).toHaveLength(0);
    await listen();
    expect(looks()).toHaveLength(2);
    expect(heading()).toBe('Sing C');
    // A tone too low: it says which way, and nothing is done.
    await sing(58, 900);
    expect(lane().dataset.voice).toBe('off');
    expect(heading()).toMatch(/Higher$/);
    // A man's voice, an octave below what is written.
    await sing(48, 800);
    expect(heading()).toBe('Sing E');
    // Still on the first note: the second waits.
    await sing(48, 300);
    expect(looks()[1]).not.toBe('have');
    await sing(null, 300);
    await sing(52, 1200);
    expect(heading()).toBe('✓You sang it!');
    expect(looks()).toEqual(['right', 'right']);
    await sing(52, 600);
    expect(heading()).toBe('✓You sang it!');
    await click('Another one');
    await listen();
    await sing(55, 600);
    expect(done).toHaveBeenCalledTimes(1);
  });
  it('the right note reached the wrong way round is another tune', async () => {
    await start();
    await listen();
    await sing(60, 600);
    expect(heading()).toBe('Sing E');
    // From C down to E, a sixth below, is not up to it.
    await sing(52, 1200);
    expect(heading()).toMatch(/Higher$/);
    await sing(64, 600);
    expect(heading()).toBe('✓You sang it!');
  });
  it('does not listen while the app itself is playing', async () => {
    await start();
    await click('Listen');
    await sing(60, 1000);
    expect(heading()).toBe('Listen');
    expect(looks()).not.toContain('have');
  });
  it('from the staff, does not give the name of the note away', async () => {
    await start({ read: true });
    await listen();
    expect(heading()).toBe('Sing the marked note');
    expect(lane().textContent).toBe('?');
    await sing(60, 600);
    await sing(null, 300);
    await sing(64, 600);
    expect(heading()).toBe('✓You sang it!');
  });
});

describe('a step of singing', () => {
  it('sung to its last note has been done, and the microphone goes off on leaving', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    useFront.setState({ steps: {}, passed: [], practice: null, skill: 'sing' });
    // The lesson on the staff has been done: the last screen is read from it.
    act(() => useLesson.setState(({ at }) => ({ at: { ...at, staff: { ...at.staff, done: true } } })));
    act(() => openPractice('sing.one'));
    const { unmount } = render(<SingPractice step="one" />);
    await click(/^(Next|Done)/);
    await click(/^(Next|Done)/);
    const lines = all('.ft-overline')[0].textContent!.match(/\/\s(\d+)/)![1];
    for (let i = 0; i < Number(lines); i++) {
      if (i) await click('Another one');
      await listen();
      await listen('Compare');
      await choose(0);
    }
    expect(useFront.getState().steps).toEqual({ 'sing.one': 1 });
    expect(screen.getByRole('button', { name: /^Done/ })).toBeTruthy();
    act(() => setMic({ kind: 'on' } as MicState));
    unmount();
    expect(useMic.getState().state.kind).toBe('off');
  });
  it('before the lesson on the staff, asks for nothing to be read from it', async () => {
    act(() => useLesson.setState(({ at }) => ({ at: { ...at, staff: { ...at.staff, done: false } } })));
    render(<SingPractice step="one" />);
    for (let i = 0; i < 2; i++) await click(/^(Next|Done)/);
    expect(all('.ft-overline')[0].textContent).toMatch(/^Use your ears/);
    expect(heading()).toMatch(/^(Listen|Hear \d notes), then sing$/);
  });
});
