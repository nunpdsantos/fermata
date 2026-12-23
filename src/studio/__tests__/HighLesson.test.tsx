import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import type { TimedNote } from '../../core/services/audio';
import { useAppStore } from '../../state/store';
import { midi } from '../music';

/** What each tap hands to the speakers, in order. */
const played = vi.hoisted(() => ({ phrases: [] as TimedNote[][], end: null as null | (() => void) }));
vi.mock('../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  cancelScheduledAudio: () => undefined,
  setMasterVolume: () => undefined,
  playTimedNotes: (notes: TimedNote[], _config: unknown, on: { onComplete: () => void }) => {
    played.phrases.push(notes);
    played.end = on.onComplete;
  },
}));

import HighLesson from '../lesson/HighLesson';
import { PAIRS, TUNE } from '../lesson/highLow';
import { goToStep, LESSONS, useLesson } from '../lesson/place';

class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
const placed = (step: number, runs: number) => ({ key: { step: 0, runs: 0 }, high: { step, runs } });
const heard = () => played.phrases.at(-1)!.map((n) => midi(n.note));
const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
/** A key or fret, as the keyboard presses it. */
const press = async (n: number) => {
  await act(async () => {
    fireEvent.click(document.querySelector(`.ft-board [data-midi="${n}"]`)!, { detail: 0 });
  });
};
const open = (step: (typeof LESSONS.high)[number]) => {
  goToStep(LESSONS.high.indexOf(step));
  render(<HighLesson />);
};
const copy = () => document.querySelector('.ft-copy')!.textContent;
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
const ready = () => document.querySelector('.ft-foot [data-ready]') !== null;
const named = () => [...document.querySelectorAll('.ft-board button span')].map((x) => x.textContent);

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  played.phrases = [];
  localStorage.clear();
  useLesson.setState({ open: 'high', at: placed(0, 0) });
  useAppStore.setState({ guitarTuningId: 'standard', capoFret: 0 });
});
afterEach(cleanup);

describe.each([
  ['piano', 60],
  ['guitar', 48],
] as const)('on the %s', (instrument, low) => {
  beforeEach(() => useAppStore.setState({ instrument }));

  it('plays a low note and a high one, and is done once both were heard', async () => {
    open('hear');
    await click('Low');
    expect(heard()).toEqual([low]);
    expect(ready()).toBe(false);
    await click('High');
    expect(heard()).toEqual([low + 9]);
    expect(copy()).toContain('Not louder: higher');
    expect(ready()).toBe(true);
    await click('Hear both');
    expect(heard()).toEqual([low, low + 9]);
  });

  it.each([0, 1, 2])(
    'asks four times which is higher, and is right about it, time %i through',
    async (runs) => {
      useLesson.setState({ at: placed(1, runs) });
      render(<HighLesson />);
      expect(screen.getByRole('button', { name: 'First' }).hasAttribute('disabled')).toBe(true);
      await click('Listen');
      for (const [level, pairs] of PAIRS.entries()) {
        const [a, b] = pairs[runs];
        expect(heard()).toEqual([low + a, low + b]);
        expect(screen.getByText(`Use your ears · ${level + 1} / 4`)).toBeTruthy();
        // Nothing shows where the notes are before the answer.
        expect(named()).toEqual([]);
        await click(b > a ? 'Second' : 'First');
        expect(copy()).toBe(
          b > a
            ? 'Yes: the sound went up, so the second is higher.'
            : 'Yes: the sound went down, so the first is higher.',
        );
        expect(document.querySelector('[data-target]')?.getAttribute('data-midi')).toBe(
          String(low + Math.max(a, b)),
        );
        expect(ready()).toBe(level === 3);
        if (level < 3) await click('Two more notes');
      }
      expect(screen.queryByRole('button', { name: 'Two more notes' })).toBeNull();
    },
  );

  it('a miss says why and asks the same distance again, with other notes', async () => {
    open('ear');
    await click('Listen');
    await click('First');
    expect(copy()).toBe('Not that one: the sound went up, so the second is higher.');
    expect(ready()).toBe(false);
    await click('Two more notes');
    expect(screen.getByText('Use your ears · 1 / 4')).toBeTruthy();
    expect(heard()).toEqual(PAIRS[0][1].map((n) => low + n));
  });

  it('climbs four notes and comes down four, and nobody gets stuck', async () => {
    open('climb');
    expect(screen.getByRole('button', { name: 'Hear your notes' }).hasAttribute('disabled')).toBe(true);
    // The highest key first leaves nowhere to climb: a lower one starts again from there.
    await press(low + 12);
    await press(low + 2);
    expect(copy()).toBe('That was lower. Climb from there.');
    await press(low + 2);
    expect(copy()).toBe('The same note. Go higher.');
    for (const n of [4, 5, 7]) await press(low + n);
    expect(heading()).toBe('Now come down');
    await click('Hear your notes');
    expect(heard()).toEqual([2, 4, 5, 7].map((n) => low + n));
    await press(low + 9);
    await press(low + 11);
    expect(copy()).toBe('That was higher. Come down from there.');
    for (const n of [7, 5]) await press(low + n);
    expect(ready()).toBe(false);
    await press(low);
    expect(ready()).toBe(true);
    await click('Hear your notes');
    expect(heard()).toEqual([11, 7, 5, 0].map((n) => low + n));
  });

  it('shows which way is up, every note higher than the last', async () => {
    open('why');
    expect(document.querySelector('figcaption')!.textContent).toBe(
      `${instrument === 'piano' ? 262 : 131} times a second`,
    );
    for (const name of instrument === 'piano'
      ? ['Hear them climb']
      : ['Along a string', 'Across the strings']) {
      await click(name);
      const notes = heard();
      for (let i = 1; i < notes.length; i++) expect(notes[i]).toBeGreaterThan(notes[i - 1]);
      expect(notes).toHaveLength(name === 'Hear them climb' ? 13 : name === 'Along a string' ? 5 : 6);
    }
    expect(heading()).toBe(instrument === 'piano' ? 'Higher is to the right' : 'Two ways to go higher');
  });

  it('asks where the tune goes at its end, and says so', async () => {
    open('tune');
    await click('Listen');
    expect(heard()).toEqual(TUNE.map((n) => low + n));
    await click('Higher');
    expect(copy()).toContain('Not that.');
    expect(heard()).toEqual([low + 9, low + 7]);
    await click('Lower');
    expect(copy()).toContain('Yes, lower.');
    expect(screen.getByRole('img', { name: /shape/ }).getAttribute('aria-label')).toBe(
      'The shape of the notes: the same, higher, the same, higher, the same, lower',
    );
    expect(ready()).toBe(true);
  });

  it('the tune is found by ear, with a word on which way to go and a mark after three misses', async () => {
    open('use');
    const marked = () => document.querySelector('[data-target]')?.getAttribute('data-midi') ?? null;
    expect(marked()).toBe(String(low));
    await press(low);
    expect(marked()).toBeNull();
    await press(low);
    await press(low + 4);
    expect(copy()).toBe('Too low. Go higher.');
    await press(low + 11);
    expect(copy()).toBe('Too high. Go lower.');
    await press(low + 5);
    expect(copy()).toBe('Too low. Go higher, or take the marked note.');
    expect(marked()).toBe(String(low + 7));
    for (const n of TUNE.slice(2)) await press(low + n);
    expect(heading()).toBe('You played it by ear');
    await click(/Done/);
    expect(useLesson.getState()).toEqual({ open: null, at: placed(0, 1) });
  });
});

it.each([
  ['pt', 'Grave e agudo', 'Brilha, brilha, estrelinha começa assim.'],
  ['es', 'Grave y agudo', 'Estrellita, ¿dónde estás? empieza así.'],
])('speaks %s', async (lang, title, tune) => {
  await act(async () => {
    await i18n.changeLanguage(lang);
  });
  open('hear');
  expect(heading()).toBe(title);
  cleanup();
  open('tune');
  expect(copy()).toContain(tune);
  await act(async () => {
    await i18n.changeLanguage('en');
  });
});
