import type { ComponentType } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import type { TimedNote } from '../../core/services/audio';
import { useAppStore } from '../../state/store';
import { midi } from '../music';

/** What reached the speakers, and the clock everything is timed by. */
const audio = vi.hoisted(() => ({
  phrases: [] as TimedNote[][],
  on: null as null | { onNotePlay: (i: number) => void; onComplete: () => void },
  now: 0,
}));
vi.mock('../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  cancelScheduledAudio: () => undefined,
  setMasterVolume: () => undefined,
  startSustainedNote: () => undefined,
  stopSustainedNote: () => undefined,
  playTimedNotes: (notes: TimedNote[], _config: unknown, on?: typeof audio.on) => {
    audio.phrases.push(notes);
    if (on) audio.on = on;
  },
}));

import BeatLesson from '../lesson/BeatLesson';
import EarLesson from '../lesson/EarLesson';
import { ECHOES, ONCE, PHRASES, SUNG } from '../lesson/earTune';
import LongLesson from '../lesson/LongLesson';
import { FIND, SAY, UP } from '../lesson/names';
import NamesLesson from '../lesson/NamesLesson';
import { goToStep, LESSONS, unplayed, useLesson, type LessonId } from '../lesson/place';
import { GAP, TWINKLE } from '../lesson/pulse';

const SCREENS = { beat: BeatLesson, long: LongLesson, names: NamesLesson, ear: EarLesson } satisfies Partial<
  Record<LessonId, ComponentType>
>;
class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
function open<L extends keyof typeof SCREENS>(id: L, step: (typeof LESSONS)[L][number], runs = 0) {
  useLesson.setState({ open: id, at: { ...unplayed(), [id]: { step: 0, runs } } });
  goToStep((LESSONS[id] as readonly string[]).indexOf(step));
  const Screen: ComponentType = SCREENS[id];
  render(<Screen />);
}
const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
const press = async (n: number) => {
  await act(async () => {
    fireEvent.click(document.querySelector(`.ft-board [data-midi="${n}"]`)!, { detail: 0 });
  });
};
const drum = () => document.querySelector('.ft-drum')!;
/** The drum goes down at a moment, and comes up `after` seconds later. */
const tap = async (at: number, after = 0.05) => {
  await act(async () => {
    audio.now = at * 1000;
    fireEvent.keyDown(drum(), { key: ' ' });
  });
  await act(async () => {
    audio.now = (at + after) * 1000;
    fireEvent.keyUp(drum(), { key: ' ' });
  });
};
/** Starts what is played, taps on the beats given, and hears it to the end. */
const play = async (button: string, taps: number[], beats: number, lead = 4) => {
  audio.now += 1000;
  const from = audio.now / 1000;
  await click(button);
  const { on } = audio;
  for (const beat of taps) await tap(from + (lead + beat) * GAP);
  await act(async () => {
    audio.now = (from + (lead + beats) * GAP) * 1000;
    on!.onComplete();
  });
};
/** What sounds is heard to its end. */
const finish = async () => {
  await act(async () => {
    audio.now += Math.max(...audio.phrases.at(-1)!.map((n) => n.at + n.duration)) * 1000;
    audio.on!.onComplete();
  });
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
const copy = () => document.querySelector('.ft-copy')!.textContent;
const ready = () => document.querySelector('.ft-foot [data-ready]') !== null;
const heard = () => audio.phrases.at(-1)!.map((n) => midi(n.note));
const missed = () => document.querySelectorAll('.ft-beats [data-missed]').length;

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  audio.now = 1e7;
  // Not a spy, which would keep every answer: see helpers/lessonDriver.tsx.
  Object.defineProperty(performance, 'now', { configurable: true, value: () => audio.now });
  audio.phrases = [];
  localStorage.clear();
  useAppStore.setState({ guitarTuningId: 'standard', capoFret: 0, instrument: 'piano' });
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(performance, 'now');
  vi.restoreAllMocks();
});

describe('The beat', () => {
  it('is made by the learner: eight even taps, and how many a minute', async () => {
    open('beat', 'make');
    for (const i of range(7)) await tap(20_000 + i * 0.6);
    expect(ready()).toBe(false);
    await tap(20_000 + 7 * 0.6);
    expect(heading()).toBe('✓You made a beat');
    expect(copy()).toBe('100 beats a minute');
    expect(ready()).toBe(true);
    await click('Hear your beat');
    expect(audio.phrases.at(-1)![1].at).toBeCloseTo(0.6);
  });
  it('is tapped along with, and shows which beats were missed', async () => {
    open('beat', 'follow');
    await play('Start', [0, 2, 4, 6], 8);
    expect(heading()).toBe('✗Nearly. Once more');
    expect(missed()).toBe(4);
    expect(ready()).toBe(false);
    await play('Again', range(8), 8);
    expect(heading()).toBe('✓You’re on the beat');
    expect(missed()).toBe(0);
    expect(ready()).toBe(true);
  });
  it('goes on when the sound stops, and says how it ended', async () => {
    open('beat', 'keep');
    await play('Start', [0, 1, 2, 3, ...range(9).map((i) => 4 + i * 0.93)], 12);
    expect(heading()).toBe('✓You kept the beat');
    expect(copy()).toBe('You sped up a little.');
    await play('Again', range(12), 12);
    expect(copy()).toBe('And ended right with it.');
  });
  it('has a strong one in four, and only that one is asked for', async () => {
    open('beat', 'strong');
    await play('Start', range(16), 16);
    expect(heading()).toBe('✗Nearly. Once more');
    await play('Again', [0, 4, 8, 12], 16);
    expect(heading()).toBe('✓That is the strong beat');
  });
  it('goes on under a tune whose long notes have no beat of their own', async () => {
    open('beat', 'under');
    await play('Start', range(16), 16);
    expect(heading()).toBe('✓The beat never stopped');
    const tune = audio.phrases.find((p) => p.length > 20)!.filter((n) => n.volume === 0.7);
    expect(tune.map((n) => midi(n.note) - 60)).toEqual(TWINKLE);
  });
});

describe('Long and short', () => {
  it('a note is held for two beats, then one, then four', async () => {
    open('long', 'hold');
    expect(heading()).toBe('Hold it for 2 beats');
    await tap(20_000, GAP);
    expect(heading()).toBe('✗Too short');
    await tap(20_010, 2 * GAP);
    expect(heading()).toBe('✓Yes! Now 1 beat');
    await tap(20_020, 2 * GAP);
    expect(heading()).toBe('✗Too long');
    await tap(20_030, GAP);
    await tap(20_040, 4 * GAP);
    expect(heading()).toBe('✓You held all three');
    expect(ready()).toBe(true);
  });
  it.each([0, 1])('asks how many beats, and is right about it, time %i through', async (runs) => {
    open('long', 'count', runs);
    await click('Listen');
    for (const round of range(3)) {
      const long = audio.phrases.at(-1)!.find((n) => n.volume === 0.75)!;
      const beats = Math.round(long.duration / GAP);
      // It cannot be answered before it has been heard to its end.
      await click(String(beats));
      expect(heading()).toBe('Listen and count');
      await finish();
      // Before the answer the picture does not give it away.
      expect(document.querySelector('.ft-bars [data-hidden]')).toBeTruthy();
      await click(String(beats));
      expect(heading()).toBe(`✓Yes, ${beats} beat${beats > 1 ? 's' : ''}`);
      if (round < 2) await click('Another note');
    }
    expect(ready()).toBe(true);
  });
  it('shows each sign with its name and its beats', async () => {
    open('long', 'signs');
    for (const [name, beats] of [
      ['Quarter note', '1 beat'],
      ['Half note', '2 beats'],
      ['Whole note', '4 beats'],
    ]) {
      await click(`${name}, ${beats}`);
      expect(heading()).toBe(name);
      expect(copy()).toBe(beats);
    }
    expect(ready()).toBe(true);
  });
  it('a rhythm tapped as written plays the tune, line by line', async () => {
    open('long', 'tap');
    await play('Start', range(8), 8);
    // The long note is one tap: a second one on its second beat is a stray.
    expect(heading()).toBe('✓Yes! Now the next line');
    const taps = () => audio.phrases.filter((p) => p.length === 1).map((p) => midi(p[0].note) - 60);
    expect(taps().slice(0, 7)).toEqual(TWINKLE.slice(0, 7));
    audio.phrases = [];
    await play('The next line', range(7), 8);
    expect(taps()).toEqual(TWINKLE.slice(7));
    expect(heading()).toBe('✓You tapped a tune');
    expect(ready()).toBe(true);
  });
});

describe.each([
  ['piano', 60],
  ['guitar', 48],
] as const)('on the %s', (instrument, low) => {
  beforeEach(() => useAppStore.setState({ instrument }));
  const all = async (notes: readonly number[]) => {
    for (const n of notes) await press(low + n);
  };
  const names = 'C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');

  it('names go up seven and start again', async () => {
    open('names', 'up');
    await all(UP.slice(0, 2));
    expect(heading()).toBe('That was D');
    await all(UP.slice(2));
    expect(heading()).toBe('✓Seven names, then C');
    expect(ready()).toBe(true);
  });
  it('both Cs are found, and another note says its own name', async () => {
    open('names', 'find');
    await press(low + 5);
    expect(document.querySelector('[data-mark="wrong"]')!.textContent).toBe('F');
    expect(ready()).toBe(false);
    await all([12, 0]);
    expect(heading()).toBe('✓Two notes, one name');
    expect(ready()).toBe(true);
  });
  it.each([0, 1])('every name is asked for, and marked after three misses, time %i through', async (runs) => {
    open('names', 'name', runs);
    expect(heading()).toBe('Tap ' + names[FIND[runs][0]]);
    expect(document.querySelector('[data-target]')).toBeNull();
    await all([1, 1, 1]);
    expect(document.querySelector('[data-target]')!.getAttribute('data-midi')).toBe(
      String(low + FIND[runs][0]),
    );
    await all(FIND[runs]);
    expect(heading()).toBe('✓You know all seven');
    expect(ready()).toBe(true);
  });
  it('a note is named from three, and does not show its name first', async () => {
    open('names', 'say');
    for (const round of range(4)) {
      expect(document.querySelector('.ft-board button span')!.textContent).toBe('?');
      await click(names[SAY[round].note]);
      expect(heading()).toBe('✓Yes, ' + names[SAY[round].note]);
      if (round < 3) await click('Another note');
    }
    expect(ready()).toBe(true);
  });
  it('a tune is read from its names', async () => {
    open('names', 'read');
    await all(TWINKLE.slice(0, 13));
    expect(heading()).toBe('Play C');
    await press(low);
    expect(heading()).toBe('✓You read a tune');
    await click('Hear it in time');
    expect(heard()).toEqual(TWINKLE.map((n) => low + n));
  });
  it('echoes are heard and played back, one note longer at a time', async () => {
    open('ear', 'echo');
    for (const [i, echo] of ECHOES.entries()) {
      // The next ones sound as soon as they are asked for.
      if (!i) await click('Listen');
      expect(heard()).toEqual(echo.map((n) => low + n));
      await all(echo);
      expect(ready()).toBe(i === ECHOES.length - 1);
      if (i < ECHOES.length - 1) await click('The next one');
    }
  });
  it.each(range(4))('part %i of the tune is found by ear', async (i) => {
    open('ear', (['one', 'two', 'three', 'four'] as const)[i]);
    await click('Listen');
    expect(heard()).toEqual(PHRASES[i].notes.map((n) => low + n));
    await all(PHRASES[i].notes);
    expect(heading()).toBe('✓That’s it');
    expect(ready()).toBe(true);
  });
  it('then the whole tune, heard at the end as it is sung', async () => {
    open('ear', 'whole');
    // Not by ear without having heard it.
    await all([ONCE[0]]);
    expect(ready()).toBe(false);
    await click('Listen');
    await all(ONCE);
    expect(heading()).toBe('✓Four parts, one tune');
    await click('Hear it all');
    expect(heard()).toEqual(SUNG.notes.map((n) => low + n));
  });
});

it.each(['en', 'pt', 'es'])('the drum is called by the word on it, in %s', async (lang) => {
  await i18n.changeLanguage(lang);
  try {
    for (const [id, step] of [
      ['beat', 'make'],
      ['long', 'hold'],
      ['long', 'tap'],
    ] as const) {
      open(id, step as never);
      const words = drum().getAttribute('aria-label')!.toLowerCase().split(' ');
      expect(words).toContain(drum().textContent!.toLowerCase());
      cleanup();
    }
  } finally {
    await i18n.changeLanguage('en');
  }
});

it.each(['pt', 'es'])('says every line in %s too', async (lang) => {
  const english = /\b(the|and|your|you|tap|hold|listen|beats?|note|tune|again|next)\b/i;
  await i18n.changeLanguage(lang);
  try {
    for (const id of Object.keys(SCREENS) as (keyof typeof SCREENS)[])
      for (const step of LESSONS[id]) {
        open(id, step as never);
        const text = document.querySelector('.ft-frame')!.textContent!;
        const labels = [...document.querySelectorAll('.ft-frame [aria-label]')].map((x) =>
          x.getAttribute('aria-label'),
        );
        expect([id, step, (text + ' ' + labels.join(' ')).match(english)]).toEqual([id, step, null]);
        cleanup();
      }
  } finally {
    await i18n.changeLanguage('en');
  }
});
