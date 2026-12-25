import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPitchClass as pc } from '../../core/constants/notes';
import type { TimedNote } from '../../core/services/audio';
import { useAppStore } from '../../state/store';
import { frontIn, pickBootView, trialIn } from '../../state/bootView';
import { fromSymbol, midi } from '../music';

/** What each tap hands to the speakers, in order. */
const played = vi.hoisted(() => ({ phrases: [] as TimedNote[][] }));
vi.mock('../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  cancelScheduledAudio: () => undefined,
  setMasterVolume: () => undefined,
  playTimedNotes: (notes: TimedNote[]) => {
    played.phrases.push(notes);
  },
}));

import { readPlace } from '../courseSave';
import { BAND, FIVE } from '../front/band';
import { CLIMB, COURSE, levelAfter, LEVELS, placeIn, type Lesson } from '../front/course';
import FirstTune from '../front/FirstTune';
import { openHome, useFront } from '../front/front';
import { ODE, ODE_BEATS } from '../front/ode';
import Names from '../front/Names';
import Home from '../front/Home';
import Path from '../front/Path';
import Playground from '../front/Playground';
import {
  closeLesson,
  finishLesson,
  goToStep,
  LESSON_KEY,
  LESSONS,
  openLesson,
  tried,
  useLesson,
  unplayed,
  type LessonId,
} from '../lesson/place';
import { STEPS } from '../practice/skills';
import { openLearn, useStudio } from '../session';

class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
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
/** Every lesson of a level, played. */
const finish = (level: number) =>
  useLesson.setState((s) => ({
    at: {
      ...s.at,
      ...Object.fromEntries(
        LEVELS[level].lessons
          .filter((l) => l.open !== 'tune')
          .map((l) => [l.open, { step: 0, runs: 1, done: true }]),
      ),
    },
  }));
const calls = () => [...document.querySelectorAll('[data-call], [data-ready]')].length;

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  played.phrases = [];
  localStorage.clear();
  useFront.setState({
    played: false,
    past: false,
    tune: true,
    level: 0,
    last: null,
    chords: null,
    filled: null,
    free: 'along',
    song: null,
    course: false,
    names: false,
    skill: null,
    practice: null,
    steps: {},
  });
  useLesson.setState({ open: null, at: unplayed() });
  useStudio.setState({ path: 'learn', tools: false, kept: false, map: false });
  useAppStore.setState({ guitarTuningId: 'standard', capoFret: 0, instrument: 'piano' });
});
afterEach(cleanup);

describe('the link', () => {
  it('opens the new way in, and is not a lesson', () => {
    expect(frontIn('?try=start')).toBe(true);
    expect(frontIn('?try=high')).toBe(false);
    expect(trialIn('?try=start')).toBeUndefined();
    expect(pickBootView('?try=start', 'drill', { v: 'learn' })).toBe('explore');
  });
});

describe.each([
  ['piano', 60, 'Tap the green key'],
  ['guitar', 48, 'Tap the green dot'],
] as const)('the first tune on the %s', (instrument, low, ask) => {
  beforeEach(() => useAppStore.setState({ instrument }));

  it('is played by tapping the one lit note, and says so at once when it is another', async () => {
    render(<FirstTune />);
    expect(heading()).toBe(ask);
    expect(calls()).toBe(1);
    await press(low + 12);
    expect(heading()).toBe('✗' + ask);
    expect(document.querySelector('[data-mark="wrong"]')).toBeTruthy();
    expect(screen.queryByText('1 / 15')).toBeNull();
    for (const [i, n] of ODE.entries()) {
      const lit = [...document.querySelectorAll<HTMLElement>('.ft-board [data-target]')];
      expect(new Set(lit.map((x) => Number(x.dataset.midi)))).toEqual(new Set([low + n]));
      expect(useFront.getState().played).toBe(false);
      await press(low + n);
      expect(screen.getByText(`${i + 1} / 15`)).toBeTruthy();
    }
    expect(heading()).toBe('✓You played it!');
    expect(useFront.getState().played).toBe(true);
    await click('Hear it in time');
    const heard = played.phrases.at(-1)!;
    expect(heard.map((x) => midi(x.note) - low)).toEqual([...ODE]);
    // The long note before the last two, then the quick one.
    const gaps = heard.slice(1).map((x, i) => Math.round(((x.at - heard[i].at) / 0.48) * 10) / 10);
    expect(gaps).toEqual(ODE_BEATS.slice(0, -1));
    expect(ODE_BEATS.reduce((a, b) => a + b)).toBe(16);
    await click(/Next/);
    expect(useFront.getState().tune).toBe(false);
  });
});

describe('somebody who already plays', () => {
  it('is told what the chords are before they open, and is never sent back to the first tune', async () => {
    const { unmount } = render(<FirstTune />);
    act(() => openLearn());
    expect(useFront.getState().tune).toBe(true);
    await click('I already play');
    expect(useLesson.getState().open).toBeNull();
    expect(useFront.getState()).toMatchObject({ played: false, past: true, tune: false });
    expect(JSON.parse(localStorage.getItem('fermatina.studio.front.v1')!)).toEqual({
      played: false,
      past: true,
    });
    unmount();
    const home = render(<Home />);
    expect(heading()).toBe('Why chords fit together');
    expect(screen.getByText(/^Four chords of a song/)).toBeTruthy();
    expect(calls()).toBe(1);
    await click('Start');
    expect(useLesson.getState().open).toBe('key');
    home.unmount();
    // Home has the tune as the first lesson, still to be played; the Learn tab closes it again.
    act(() => openLearn());
    render(<Home />);
    expect(heading()).toBe('Your first tune');
    await click('Start');
    expect(useFront.getState().tune).toBe(true);
    act(() => openLearn());
    expect(useFront.getState().tune).toBe(false);
  });
});

describe('home', () => {
  it('has one button to go on from, and a line for the lessons and for each skill that opens its own map', async () => {
    useFront.setState({
      played: true,
      tune: false,
      steps: { 'read.five': 2, 'rhythm.long': 1, 'rhythm.rests': 1 },
    });
    render(<Home />);
    expect(heading()).toBe('Low and high');
    expect(screen.getByText('You are here')).toBeTruthy();
    expect(calls()).toBe(1);
    const lines = [...document.querySelectorAll('.ft-line')];
    expect(lines.map((x) => x.getAttribute('aria-label'))).toEqual([
      'Lessons, 1 of 36',
      'Reading, 1 of 8',
      'Rhythm, 2 of 8',
    ]);
    const notes = (i: number, look: string) => lines[i].querySelectorAll(`.ft-climb [data-${look}]`).length;
    expect([0, 1, 2].map((i) => lines[i].querySelectorAll('.ft-climb > *').length)).toEqual([6, 8, 8]);
    expect([0, 1, 2].map((i) => notes(i, 'done'))).toEqual([1, 1, 2]);
    expect([0, 1, 2].map((i) => notes(i, 'next'))).toEqual([1, 1, 1]);
    // One place is where the learner is, not three.
    expect(document.querySelectorAll('.ft-climb [data-here]')).toHaveLength(1);
    await click(/^Lessons/);
    expect(useFront.getState().course).toBe(true);
    await click(/^Reading/);
    expect(useFront.getState().skill).toBe('read');
    await click(/^Rhythm/);
    expect(useFront.getState().skill).toBe('rhythm');
    act(() => openHome());
    expect(useFront.getState()).toMatchObject({ course: false, skill: null });
  });
  it('offers the lesson for players until it is finished, or left for the beginning', async () => {
    useFront.setState({ played: true, tune: false });
    render(<Home />);
    await click(/^I already play/);
    expect(heading()).toBe('Why chords fit together');
    await click(/^Start from the beginning/);
    expect(heading()).toBe('Low and high');
    await click(/^I already play/);
    await click('Start');
    act(() => useLesson.setState((s) => ({ open: null, at: { ...s.at, key: { step: 2, runs: 0 } } })));
    expect(screen.getByRole('button', { name: 'Carry on · 3 / 6' })).toBeTruthy();
    act(() => {
      openLesson('key');
      tried();
      finishLesson();
    });
    expect(heading()).toBe('Low and high');
    // Played once, it is still there for whoever asks.
    await click(/^I already play/);
    expect(screen.getByRole('button', { name: 'Play it again' })).toBeTruthy();
  });
  it('after the last lesson, goes on to what is still to be practised, then to the band', async () => {
    useFront.setState({ played: true, tune: false, steps: { 'read.five': 1 } });
    act(() => LEVELS.forEach((_, i) => finish(i)));
    const first = render(<Home />);
    expect(heading()).toBe('A whole octave');
    expect(document.querySelector('.ft-overline')!.textContent).toBe('Reading');
    expect(calls()).toBe(1);
    await click('Start');
    expect(useFront.getState().practice).toBe('read.octave');
    first.unmount();
    useFront.setState({ practice: null, steps: Object.fromEntries(STEPS.map((s) => [s.id, 1])) });
    render(<Home />);
    expect(heading()).toBe('✓You played them all');
    await click('Now play with a band');
    expect(useStudio.getState()).toMatchObject({ path: 'explore', tools: false });
  });
  it('opens everything else there is, and "Home" comes back to it from Explore, for a newcomer too', async () => {
    render(<Home />);
    await click('Band');
    expect(useStudio.getState()).toMatchObject({ path: 'explore', tools: false, map: true });
    expect(useFront.getState().free).toBe('along');
    act(() => openHome());
    expect(useStudio.getState()).toMatchObject({ path: 'learn', map: false });
    expect(useFront.getState()).toMatchObject({ tune: false, past: true, played: false });
    await click('Chords');
    expect(useFront.getState().free).toBe('chords');
    await click('All tools');
    expect(useStudio.getState()).toMatchObject({ path: 'explore', tools: true, kept: true, map: true });
    await click('Songs');
    expect(useFront.getState().song).toBe('list');
    act(() => openHome());
    expect(useFront.getState().song).toBeNull();
    for (const [name, view] of [
      ['Questions', 'drill'],
      ['Theory', 'learn'],
    ]) {
      act(() => useAppStore.setState({ view: 'explore' }));
      await click(name);
      expect(useAppStore.getState().view).toBe(view);
    }
    act(() => useAppStore.setState({ view: 'explore' }));
  });
});

describe('the map of the course', () => {
  it('shows the next lesson with one thing to press, and moves on when it is finished', async () => {
    useFront.setState({ played: true, tune: false });
    const { unmount } = render(<Path />);
    expect(heading()).toBe('Low and high');
    expect(calls()).toBe(1);
    await click('Start');
    expect(useLesson.getState().open).toBe('high');
    unmount();
    act(() => {
      tried();
      goToStep(5);
      finishLesson();
    });
    expect(useLesson.getState().open).toBeNull();
    expect(JSON.parse(localStorage.getItem(LESSON_KEY)!).at.high.done).toBe(true);
    render(<Path />);
    expect(screen.getByText('2 / 6')).toBeTruthy();
    expect(screen.getByText('2 of 36 played')).toBeTruthy();
    // Its note has just been filled; the one after it is where the learner is now.
    expect(document.querySelector('[data-filled]')!.getAttribute('aria-label')).toBe('Low and high, played');
    expect(heading()).toBe('The beat');
    expect(screen.getByText('You are here')).toBeTruthy();
    await click(/Low and high, played/);
    expect(heading()).toBe('Low and high');
    // The note that is drawn: the first space of the staff.
    expect(played.phrases.at(-1)!.map((x) => midi(x.note))).toEqual([65]);
    expect(screen.getByText('Played')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play it again' })).toBeTruthy();
  });
  it('carries on where a lesson was left', () => {
    useFront.setState({ played: true, tune: false });
    openLesson('high');
    useLesson.setState((s) => ({ open: null, at: { ...s.at, high: { step: 2, runs: 0 } } }));
    render(<Path />);
    expect(screen.getByRole('button', { name: 'Carry on · 3 / 6' })).toBeTruthy();
  });
  it('when a level is done, says so and leads to the next one; the last leads to the band', async () => {
    const steps = Object.fromEntries(STEPS.map((s) => [s.id, 1]));
    for (const [i, { name }] of LEVELS.entries()) {
      useFront.setState({ played: true, tune: false, steps });
      finish(i);
      const { unmount } = render(<Path />);
      const after = LEVELS[i + 1];
      expect(heading()).toBe(after ? '✓You did all six' : '✓You played them all');
      expect(calls()).toBe(1);
      // A tick stands where the count was.
      expect(screen.getAllByRole('img', { name: 'done' })).toHaveLength(i + 1);
      await click(after ? `Level ${i + 2}: ${after.name[0]}` : 'Now play with a band');
      if (after) {
        expect(heading()).toBe(after.lessons[0].name[0]);
        expect(screen.getAllByText('0 / 6')).toHaveLength(5 - i);
        const saved = JSON.parse(localStorage.getItem('fermatina.studio.front.v1')!);
        expect(saved, name[0]).toEqual({ played: true, level: i + 1, steps });
      }
      unmount();
    }
    expect(useStudio.getState()).toMatchObject({ path: 'explore', tools: false });
  });
  it('shows all of the course, every lesson one tap away, and stays where the learner went', async () => {
    useFront.setState({ played: true, tune: false });
    const first = render(<Path />);
    for (const { name, lessons } of LEVELS) {
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(name[0]) })).toBeTruthy();
      for (const l of lessons)
        expect(screen.getByRole('button', { name: new RegExp(`^${l.name[0]}(, played)?$`) })).toBeTruthy();
    }
    await click('Counting in three');
    expect(screen.getByText('Later')).toBeTruthy();
    await click('Start');
    expect(useLesson.getState().open).toBe('three');
    // Only looked into: they are still where they were.
    act(() => closeLesson());
    first.unmount();
    const again = render(<Path />);
    expect(heading()).toBe('Low and high');
    again.unmount();
    // Left at its second screen: that is where they are, though nothing before it has been played.
    act(() => {
      openLesson('three');
      goToStep(1);
      closeLesson();
    });
    const second = render(<Path />);
    expect(heading()).toBe('Counting in three');
    expect(screen.getByText('You are here')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Carry on · 2 / 5' })).toBeTruthy();
    expect(document.querySelector('[data-filled]')).toBeNull();
    expect(JSON.parse(localStorage.getItem('fermatina.studio.front.v1')!)).toEqual({
      played: true,
      level: 2,
      last: 'three',
    });
    second.unmount();
    // Another one played again moves nothing.
    act(() => {
      useLesson.setState((s) => ({ at: { ...s.at, high: { step: 0, runs: 1, done: true } } }));
      openLesson('high');
      finishLesson();
    });
    render(<Path />);
    expect(heading()).toBe('Counting in three');
    expect(document.querySelector('[data-filled]')).toBeNull();
  });
  it('leaves the note of a lesson empty when every screen of it was gone past, and goes on from the next one', () => {
    useFront.setState({ played: true, tune: false });
    const past = (id: LessonId) =>
      act(() => {
        openLesson(id);
        goToStep(1);
        finishLesson();
      });
    past('beat');
    expect(useLesson.getState().at.beat).toEqual({ step: 0, runs: 1 });
    const first = render(<Path />);
    expect(screen.getByText('1 of 36 played')).toBeTruthy();
    expect(heading()).toBe('Long and short');
    expect(document.querySelector('[data-filled]')).toBeNull();
    first.unmount();
    // The last lesson of a level leads into the next level.
    past('ear');
    const second = render(<Path />);
    expect(heading()).toBe('The staff');
    second.unmount();
    // One screen played is enough, whatever was gone past after it, and it is remembered until then.
    act(() => {
      openLesson('staff');
      tried();
      goToStep(1);
    });
    expect(JSON.parse(localStorage.getItem(LESSON_KEY)!).at.staff).toEqual({ step: 1, runs: 0, did: true });
    act(() => finishLesson());
    expect(useLesson.getState().at.staff).toEqual({ step: 0, runs: 1, done: true });
    // Played once, it stays so, however it is gone through again.
    past('staff');
    expect(useLesson.getState().at.staff).toEqual({ step: 0, runs: 2, done: true });
    // Left half-way with nothing played, that is remembered; a save from before release 26 says nothing, and counts as played in.
    act(() => {
      openLesson('five');
      goToStep(2);
      closeLesson();
    });
    const saved = JSON.parse(localStorage.getItem(LESSON_KEY)!).at.five;
    expect(saved).toEqual({ step: 2, runs: 0, did: false });
    expect(readPlace(saved)).toEqual({ step: 2, runs: 0 });
    expect(readPlace({ step: 2, runs: 0 })).toEqual({ step: 2, runs: 0, did: true });
    expect(readPlace({ step: 0, runs: 0 })).toEqual({ step: 0, runs: 0 });
    // The very last one has nothing after it.
    past('song');
    render(<Path />);
    expect(heading()).toBe('A whole song');
  });
  it('has a list of the same lessons by name: each opens at once, and finished it leads home', async () => {
    useFront.setState({ played: true, tune: false });
    const path = render(<Path />);
    await click('List of lessons');
    expect(useFront.getState().names).toBe(true);
    path.unmount();
    const list = render(<Names />);
    expect(heading()).toBe('Pick a lesson');
    expect(screen.getByText('1 of 36 played')).toBeTruthy();
    expect(
      [...document.querySelectorAll('.ft-names button')].map((x) => x.getAttribute('aria-label')),
    ).toEqual(COURSE.map((l, i) => l.name[0] + ([', played', ', you are here'][i] ?? '')));
    await click(/^Two kinds of third/);
    expect(useLesson.getState().open).toBe('third');
    // A phone's Back: the list is still there.
    act(() => closeLesson());
    expect(useFront.getState().names).toBe(true);
    act(() => {
      openLesson('third');
      tried();
      goToStep(1);
      finishLesson();
    });
    expect(useFront.getState()).toMatchObject({ names: false, filled: 'third' });
    act(() => useFront.setState({ names: true }));
    await click(/^Your first tune/);
    expect(useFront.getState().tune).toBe(true);
    act(() => openHome());
    expect(useFront.getState()).toMatchObject({ names: false, tune: false });
    // Opened from the map of the course it goes back there, and otherwise home.
    act(() => useFront.setState({ names: true, course: true }));
    await click(/Map/);
    expect(useFront.getState()).toMatchObject({ names: false, course: true });
    act(() => useFront.setState({ names: true, course: false }));
    await click(/Home/);
    expect(useFront.getState().names).toBe(false);
    act(() => useFront.setState({ names: true }));
    act(() => openLearn());
    expect(useFront.getState().names).toBe(false);
    list.unmount();
  });
  it('goes on from the lesson last opened, then back to what was left out, then to the next level with something in it', () => {
    const but =
      (...left: string[]) =>
      (l: Lesson) =>
        !left.includes(l.id);
    const at = (...x: Parameters<typeof placeIn>) => COURSE[placeIn(...x) ?? -1]?.id;
    expect(at(2, null, but('rest', 'dot'))).toBe('rest');
    expect(at(2, 'three', but('rest', 'three', 'dot'))).toBe('three');
    expect(at(2, 'three', but('rest', 'dot'))).toBe('dot');
    expect(at(2, 'dot', but('rest'))).toBe('rest');
    expect(at(2, 'staff', but('rest', 'dot'))).toBe('rest');
    expect(at(2, 'dot', but('beat'))).toBeUndefined();
    expect(levelAfter(2, but('beat', 'mood'))).toBe(5);
    expect(levelAfter(5, but('beat', 'mood'))).toBe(0);
    expect(levelAfter(2, but())).toBeUndefined();
  });
  it('has six levels, and one white key to climb for each lesson', () => {
    expect(LEVELS).toHaveLength(6);
    const ids = COURSE.map((l) => l.open);
    for (const { lessons } of LEVELS) expect(lessons).toHaveLength(CLIMB.length);
    // Every lesson has its place on the map; the one for players has a way in of its own.
    expect(new Set(ids)).toEqual(new Set(['tune', ...Object.keys(LESSONS).filter((id) => id !== 'key')]));
    expect(ids).toHaveLength(new Set(ids).size);
    expect(ids as (LessonId | 'tune')[]).not.toContain('key');
  });
});

describe('Explore, first', () => {
  it('marks only the five notes, and no others, over the band', () => {
    render(<Playground />);
    expect(heading()).toBe('Start the band');
    const marked = [...document.querySelectorAll<HTMLElement>('.ft-board [data-chosen]')];
    expect(marked.length).toBeGreaterThan(5);
    for (const x of marked) expect(FIVE).toContain(Number(x.dataset.midi) % 12);
    // Every chord of the band has at least two of the five in it.
    for (const c of BAND)
      expect(fromSymbol(c).actual.notes.filter((n) => FIVE.includes(pc(n))).length).toBeGreaterThanOrEqual(2);
  });
  it.each(['piano', 'guitar'] as const)(
    'makes a song of the last four chords tapped, on the %s',
    async (instrument) => {
      useAppStore.setState({ instrument });
      render(<Playground />);
      await click('Chords');
      expect(heading()).toBe('Tap a chord');
      expect(screen.getByRole('button', { name: /Play your song/ }).hasAttribute('disabled')).toBe(true);
      for (const c of ['G', 'Em', 'C', 'D', 'Am']) await click(c);
      expect(heading()).toBe('A minor');
      expect(document.querySelector('.ft-copy')!.textContent).toBe('A · C · E');
      expect([...document.querySelectorAll('.ft-mine li')].map((x) => x.textContent)).toEqual([
        'Em',
        'C',
        'D',
        'Am',
      ]);
      expect(document.querySelector('.ft-mine [data-call]')).toBeTruthy();
    },
  );
  it('keeps every tool one tap away', async () => {
    render(<Playground />);
    await click(/All tools/);
    expect(useStudio.getState().tools).toBe(true);
  });
});
