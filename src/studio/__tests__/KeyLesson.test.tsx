import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../../i18n';
import { getPitchClass as pc } from '../../core/constants/notes';
import type { TimedNote } from '../../core/services/audio';
import { useAppStore } from '../../state/store';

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

import KeyLesson from '../lesson/KeyLesson';
import { EAR, notesOf } from '../lesson/harmony';
import { goToStep, LESSONS, useLesson, unplayed } from '../lesson/place';

const STEPS = LESSONS.key;
type Step = (typeof STEPS)[number];
const placed = (step: number, runs: number) => ({ ...unplayed(), key: { step, runs } });

const BEAT = 60 / 72;
/** The chords in a phrase, two beats each, as sets of pitch classes; a hand is a few milliseconds off (sound/human.ts). */
const chordsIn = (notes: TimedNote[]) => {
  const chords: string[] = [];
  for (const n of notes) {
    const i = Math.floor((n.at + 0.01) / (2 * BEAT));
    const set = new Set((chords[i] ?? '').split(' ').filter(Boolean).map(Number)).add(pc(n.note));
    chords[i] = [...set].sort((a, b) => a - b).join(' ');
  }
  return chords;
};
const pcs = (symbol: string) =>
  notesOf(symbol)
    .map(pc)
    .sort((a, b) => a - b)
    .join(' ');
const click = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};
/** What is sounding is heard to its end. */
const toTheEnd = async () => {
  const spy = vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 60_000);
  await act(async () => played.end!());
  spy.mockRestore();
};
const open = (step: Step) => {
  goToStep(STEPS.indexOf(step));
  render(<KeyLesson />);
};
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;

class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  played.phrases = [];
  localStorage.clear();
  useLesson.setState({ open: 'key', at: placed(0, 0) });
  useAppStore.setState({ instrument: 'guitar', guitarTuningId: 'standard', capoFret: 0 });
});

afterEach(cleanup);

describe.each(['guitar', 'piano'] as const)('on the %s', (instrument) => {
  beforeEach(() => useAppStore.setState({ instrument }));

  it('plays the song and comes home to G', async () => {
    open('hear');
    await click('Listen');
    expect(chordsIn(played.phrases[0])).toEqual(['G', 'D', 'Am', 'Am', 'G', 'D', 'C', 'C', 'G'].map(pcs));
  });

  it.each([0, 1])('asks for the chord that was really the odd one out, time %i through', async (runs) => {
    for (const level of [0, 1] as const) {
      useLesson.setState({ at: placed(0, runs) });
      played.phrases = [];
      const { chords, at } = EAR[level][runs];
      goToStep(STEPS.indexOf(level ? 'ear2' : 'ear'));
      const { unmount } = render(<KeyLesson />);
      expect(screen.getByRole('button', { name: 'Chord 1' }).hasAttribute('disabled')).toBe(true);
      await click('Listen');
      expect(chordsIn(played.phrases[0])).toEqual(chords.map(pcs));
      const wrong = at === 0 ? 1 : 0;
      // The odd one may be the last: nothing is answered before all four have been there.
      await click(`Chord ${wrong + 1}`);
      expect(heading()).toBe('Listen');
      await toTheEnd();
      await click(`Chord ${wrong + 1}`);
      expect(heading()).toBe('✗No, that one fits');
      expect(document.querySelector('.ft-ear [data-verdict]')!.textContent).toBe(String(wrong + 1));
      expect(screen.getByRole('button', { name: `Chord ${wrong + 1}` }).hasAttribute('disabled')).toBe(true);
      // Nothing on screen names the chords before the answer.
      expect(document.querySelector('.ft-ear')!.textContent).toBe('1234');
      expect(document.querySelectorAll('.ft-board :is(button span)')).toHaveLength(0);
      await click(`Chord ${at + 1}`);
      expect(heading()).toMatch(/^✓Yes, /);
      expect(document.querySelector(".ft-ear [data-verdict='right']")!.textContent).toBe(heading()!.slice(6));
      expect(chordsIn(played.phrases.at(-1)!)[0]).toBe(pcs(chords[at]));
      unmount();
    }
  });

  it('gathers seven notes from four chords, then plays them up to the octave', async () => {
    open('why');
    const have = () =>
      [...document.querySelectorAll('.ft-seven [data-have]')].map((x) => x.textContent).join(' ');
    expect(have()).toBe('');
    await click(/Add G/);
    expect(have()).toBe('G B D');
    screen.getByText('G brings G · B · D.');
    await click(/Add D/);
    expect(have()).toBe('G A B D F♯');
    await click(/Add Am/);
    expect(have()).toBe('G A B C D E F♯');
    expect(heading()).toBe('Add chords one by one');
    await click(/Add C/);
    expect(heading()).toBe('Seven notes: a key');
    expect(screen.getByText(/^Together they make/).textContent).toContain('the key of G major');
    await click(/Hear the seven notes/);
    expect(played.phrases.at(-1)!.map((n) => pc(n.note))).toEqual([7, 9, 11, 0, 2, 4, 6, 7]);
  });
});

it('writes the scale where a beginner plays it, open strings first', async () => {
  open('why');
  for (const c of [/Add G/, /Add D/, /Add Am/, /Add C/, /Hear the seven notes/]) await click(c);
  const frets = [...document.querySelectorAll('.ft-fret[data-chosen]')].map((b) =>
    b.getAttribute('aria-label')!.split(' · ').slice(1).join(' '),
  );
  expect(frets.sort()).toEqual(
    [
      'string 6 fret 3',
      'string 5 Open',
      'string 5 fret 2',
      'string 5 fret 3',
      'string 4 Open',
      'string 4 fret 2',
      'string 4 fret 4',
      'string 3 Open',
    ].sort(),
  );
});

it('a wrong last answer says which note is not in the key; the right one ends the lesson', async () => {
  open('use');
  await click(/^FF/);
  expect(heading()).toBe('✗No, not F');
  screen.getByText('F is not one of the seven.');
  await click(/^EE/);
  screen.getByText('G♯ is not one of the seven.');
  await click(/^Em/);
  expect(heading()).toBe('✓Yes, Em fits');
  await click(/Hear G D Em C/);
  expect(chordsIn(played.phrases.at(-1)!)).toEqual(['G', 'D', 'Em', 'C', 'G'].map(pcs));
  // The screens before this one were played too.
  act(() => useLesson.setState((s) => ({ at: { ...s.at, key: { ...s.at.key, screens: 63 } } })));
  await click(/Done/);
  const { open: still, at } = useLesson.getState();
  expect(still).toBeNull();
  expect(at.key).toEqual({ step: 0, runs: 1, done: true });
});

it('keeps its place, and says so to a screen reader', async () => {
  open('hear');
  await click(/^(Next|Done)/);
  await click(/^(Next|Done)/);
  expect(useLesson.getState().at.key.step).toBe(2);
  expect(JSON.parse(localStorage.getItem('fermatina.studio.lesson.v1')!)).toEqual({
    open: 'key',
    // Two screens gone past, none of them played.
    at: { ...placed(2, 0), key: { step: 2, runs: 0, did: false } },
  });
  screen.getByRole('img', { name: 'Step 3 of 6, 2 not played yet' });
  expect(
    [...document.querySelectorAll('.ft-dots i')].filter((x) => x.hasAttribute('data-left')),
  ).toHaveLength(2);
  expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
  await click(/Back/);
  expect(heading()).toBe('Play along');
});
