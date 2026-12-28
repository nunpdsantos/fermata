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
import { goToStep, LESSONS, unplayed, useLesson } from '../lesson/place';

class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
const placed = (step: number, runs: number) => ({ ...unplayed(), high: { step, runs } });
const heard = () => played.phrases.at(-1)!.map((n) => midi(n.note));
const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
/** What is sounding is heard to its end: before that a question about it takes no answer. */
const toTheEnd = async () => {
  const spy = vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 60_000);
  await act(async () => played.end!());
  spy.mockRestore();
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
/** What the thing just pressed says about it. */
const verdicts = () =>
  [...document.querySelectorAll('[data-verdict]:not(h1), [data-mark]')].map(
    (x) => (x.getAttribute('data-verdict') ?? x.getAttribute('data-mark')) + ' ' + x.textContent,
  );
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
    expect(heading()).toBe('Tap “Low”');
    await click('Low');
    expect(heard()).toEqual([low]);
    expect(heading()).toBe('Now tap “High”');
    expect(ready()).toBe(false);
    await click('High');
    expect(heard()).toEqual([low + 9]);
    expect(heading()).toBe('Low and high');
    expect(copy()).toBe('Not louder: higher.');
    expect(ready()).toBe(true);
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
        // Nor can it be answered before both have been there.
        await click(b > a ? 'Second' : 'First');
        expect(heading()).toBe('Listen');
        await toTheEnd();
        await click(b > a ? 'Second' : 'First');
        expect(heading()).toBe(b > a ? '✓Yes, it went up' : '✓Yes, it went down');
        expect(copy()).toBe(b > a ? 'The second is higher.' : 'The first is higher.');
        expect(verdicts()).toEqual([b > a ? 'right Second' : 'right First']);
        expect(document.querySelector('[data-answer]')).toBeNull();
        expect(ready()).toBe(level === 3);
        if (level < 3) await click('Two more notes');
      }
      expect(screen.queryByRole('button', { name: 'Two more notes' })).toBeNull();
    },
  );

  it('a miss says why and asks the same distance again, with other notes', async () => {
    open('ear');
    await click('Listen');
    await toTheEnd();
    await click('First');
    expect(heading()).toBe('✗No, it went up');
    expect(verdicts()).toEqual(['wrong First']);
    expect(document.querySelector('[data-answer]')!.textContent).toBe('Second');
    expect(ready()).toBe(false);
    await click('Two more notes');
    expect(screen.getByText('Use your ears · 1 / 4')).toBeTruthy();
    expect(heard()).toEqual(PAIRS[0][1].map((n) => low + n));
  });

  it('climbs four notes and comes down four, and nobody gets stuck', async () => {
    open('climb');
    expect(screen.getByRole('button', { name: 'Hear your notes' }).hasAttribute('disabled')).toBe(true);
    expect(copy()).toBe('Start on a low one.');
    // The highest key leaves nowhere to climb, so nothing is begun from it. The neck goes on past that note.
    await press(low + 12);
    if (instrument === 'piano') {
      expect(new Set(verdicts())).toEqual(new Set(['wrong ✗']));
      expect(heading()).toBe('✗Play 4 notes going up');
      expect(copy()).toBe('Start lower down, for room.');
      expect(screen.getByText('Find it · 0 / 4')).toBeTruthy();
      await press(low + 4);
    }
    expect(new Set(verdicts())).toEqual(new Set(['right ✓']));
    expect(screen.getByText('Find it · 1 / 4')).toBeTruthy();
    await press(low + 2);
    expect(heading()).toBe('✗That was lower');
    expect(new Set(verdicts())).toEqual(new Set(['wrong ✗']));
    await press(low + 2);
    expect(heading()).toBe('✗The same note');
    expect(copy()).toBe('Go higher.');
    for (const n of [4, 5, 7]) await press(low + n);
    expect(heading()).toBe('✓Great! Now 4 going down');
    await click('Hear your notes');
    expect(heard()).toEqual([2, 4, 5, 7].map((n) => low + n));
    if (instrument === 'piano') {
      await press(low);
      expect(heading()).toBe('✗Play 4 notes going down');
      expect(copy()).toBe('Start higher up, for room.');
    }
    await press(low + 9);
    await press(low + 11);
    expect(heading()).toBe('✗That was higher');
    expect(copy()).toBe('Go down from there.');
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
    for (const name of instrument === 'piano' ? ['Listen'] : ['Along a string', 'Across the strings']) {
      await click(name);
      const notes = heard();
      for (let i = 1; i < notes.length; i++) expect(notes[i]).toBeGreaterThan(notes[i - 1]);
      expect(notes).toHaveLength(name === 'Listen' ? 13 : name === 'Along a string' ? 5 : 6);
    }
    expect(heading()).toBe(instrument === 'piano' ? 'Higher is to the right' : 'Two ways up');
  });

  it('asks where the tune goes at its end, and says so', async () => {
    open('tune');
    await click('Listen');
    expect(heard()).toEqual(TUNE.map((n) => low + n));
    await click(/goes up/);
    expect(heading()).toBe('✗No, listen again');
    expect(verdicts()).toEqual(['wrong ↑ goes up']);
    expect(heard()).toEqual([low + 9, low + 7]);
    await click(/goes down/);
    expect(heading()).toBe('✓Yes, it goes down');
    expect(verdicts()).toEqual(['wrong ↑ goes up', 'right ↓ goes down']);
    expect(screen.getByRole('img', { name: /shape/ }).getAttribute('aria-label')).toBe(
      'The shape of the notes: the same, up, the same, up, the same, down',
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
    expect(heading()).toBe('↑Go higher');
    expect(new Set(verdicts())).toEqual(new Set(['wrong ↑']));
    await press(low + 11);
    expect(heading()).toBe('↓Go lower');
    expect(copy()).toBe('');
    await press(low + 5);
    expect(heading()).toBe('↑Go higher');
    expect(copy()).toBe('Or tap the marked note.');
    expect(marked()).toBe(String(low + 7));
    for (const n of TUNE.slice(2)) await press(low + n);
    // One of them was marked: that is not all seven by ear.
    expect(heading()).toBe('✓Found, with some help');
    // The screens before this one were played too.
    act(() => useLesson.setState((s) => ({ at: { ...s.at, high: { ...s.at.high, screens: 63 } } })));
    await click(/Done/);
    const { open: still, at } = useLesson.getState();
    expect(still).toBeNull();
    expect(at.high).toEqual({ step: 0, runs: 1, done: true });
  });
});

it.each([
  ['pt', 'Carrega em “Grave”', 'Brilha, brilha, estrelinha'],
  ['es', 'Pulsa “Grave”', 'Estrellita, ¿dónde estás?'],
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
