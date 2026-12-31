import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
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

import { FRONT_KEY, readPlace } from '../courseSave';
import { BAND, FIVE } from '../front/band';
import {
  CLIMB,
  COURSE,
  levelAfter,
  levelSaved,
  LEVELS,
  placeIn,
  savedLevel,
  type Lesson,
} from '../front/course';
import { dayOf } from '../front/dayPlan';
import Everything from '../front/Everything';
import FirstTune from '../front/FirstTune';
import {
  finishTune,
  openHome,
  performed,
  passPractice,
  practise,
  showGrade,
  showTune,
  skipTune,
  useFront,
  showCourse,
} from '../front/front';
import { ODE, ODE_BEATS } from '../front/ode';
import Names from '../front/Names';
import Exercises from '../front/Exercises';
import Home from '../front/Home';
import Path from '../front/Path';
import Placement from '../front/Placement';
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
import { PRACTICES, STEPS, type PracticeId } from '../practice/skills';
import { subjects, toExplore, useStudio } from '../session';

class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
/** Every screen of a lesson, or its first few, played; and the lesson left by its end. */
const playLesson = (id: LessonId, screens: number = LESSONS[id].length) =>
  act(() => {
    openLesson(id);
    LESSONS[id].forEach((_, step) => {
      goToStep(step);
      if (step < screens) tried();
    });
    finishLesson();
  });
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
    song: null,
    course: false,
    touched: null,
    ended: false,
    names: false,
    skill: null,
    practice: null,
    steps: {},
    passed: [],
    left: {},
    drills: false,
    placing: false,
    when: {},
    today: null,
    concerts: {},
    note: 0,
    mine: [],
    shown: null,
  });
  useLesson.setState({ open: null, at: unplayed() });
  useStudio.setState({ path: 'learn', tools: false, kept: false, free: null, map: false });
  useAppStore.setState({ guitarTuningId: 'standard', capoFret: 0, instrument: 'piano', view: 'explore' });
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
    // By its name now: green alone says nothing to some eyes.
    expect(heading()).toBe('✗Tap the green E');
    expect(document.querySelector('[data-mark="wrong"]')).toBeTruthy();
    expect(screen.queryByText('1 / 15')).toBeNull();
    for (const [i, n] of ODE.entries()) {
      const lit = [...document.querySelectorAll<HTMLElement>('.ft-board [data-target]')];
      expect(new Set(lit.map((x) => Number(x.dataset.midi)))).toEqual(new Set([low + n]));
      expect(useFront.getState().played).toBe(false);
      await press(low + n);
      expect(screen.getByText(`${i + 1} / 15`, { selector: '.ft-tally' })).toBeTruthy();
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
    const tune = render(<FirstTune />);
    await click('I already play');
    expect(useFront.getState()).toMatchObject({ placing: true, tune: true, past: false });
    tune.unmount();
    const { unmount } = render(<Placement />);
    expect(heading()).toBe('How do you play?');
    await click(/^By ear, or with chords/);
    expect(useFront.getState().placing).toBe(false);
    expect(useLesson.getState().open).toBeNull();
    expect(useFront.getState()).toMatchObject({ played: false, past: true, tune: false });
    expect(JSON.parse(localStorage.getItem('fermatina.studio.front.v1')!)).toEqual({
      played: false,
      past: true,
      // Said once: the day after, home still offers it.
      chords: 0,
    });
    unmount();
    const home = render(<Home />);
    expect(heading()).toBe('Why chords fit together');
    expect(screen.getByText(/^Four chords of a song/)).toBeTruthy();
    expect(calls()).toBe(1);
    await click('Start');
    expect(useLesson.getState().open).toBe('key');
    home.unmount();
    // Left before its end, it is still what home offers; the first tune, looked at from the map, is left for home too.
    act(() => openHome());
    render(<Home />);
    expect(heading()).toBe('Why chords fit together');
    act(() => showTune(true));
    act(() => openHome());
    expect(useFront.getState().tune).toBe(false);
  });
});

describe('home', () => {
  it('has today, a thing a row, one button to the first that is not done, and four doors', async () => {
    useFront.setState({
      played: true,
      tune: false,
      steps: { 'read.five': 2 },
      when: { 'read.five': [1, 0] },
      last: 'five',
      // Without the warm-up, which goes before all of it.
      passed: ['hand.own', 'hand.sit', 'hand.fingers'],
    });
    playLesson('five');
    render(<Home />);
    const rows = () =>
      [...document.querySelectorAll('.ft-today button')].map((x) => x.getAttribute('aria-label'));
    expect(calls()).toBe(1);
    const [first, second] = rows();
    expect(rows().length).toBeGreaterThanOrEqual(3);
    expect(rows().length).toBeLessThanOrEqual(4);
    expect(first).toMatch(/, Reading$/);
    expect(heading()).toBe(first!.split(',')[0]);
    expect(document.querySelector('.ft-overline')!.textContent).toContain('Reading · again');
    expect(screen.getByText(`Today 0 of ${rows().length}`)).toBeTruthy();
    await click('Start');
    expect(useFront.getState().practice).toBe('read.five');
    // Done, it has its tick, and the button goes to the next one.
    act(() => {
      practise('read.five');
      openHome();
    });
    expect(rows()[0]).toBe(`${first}, done`);
    expect(heading()).toBe(second!.split(',')[0]);
    expect(screen.getByText(`Today 1 of ${rows().length}`)).toBeTruthy();
    // Any of them opens, done or not.
    act(() => fireEvent.click(document.querySelector('.ft-today button')!));
    expect(useFront.getState().practice).toBe('read.five');
    act(() => openHome());
    await click(/^Lessons/);
    expect(useFront.getState().course).toBe(true);
    act(() => openHome());
    await click(/^Exercises/);
    expect(useFront.getState().drills).toBe(true);
    act(() => openHome());
    expect(useFront.getState()).toMatchObject({ course: false, drills: false });
  });
  it('goes on first with what was left half-way, wherever it stands in the day', () => {
    useFront.setState({ played: true, tune: false, level: 1, last: 'ear' });
    for (const id of ['high', 'beat', 'long', 'names', 'ear'] as const) playLesson(id);
    const { at } = useLesson.getState();
    useLesson.setState({ at: { ...at, staff: { step: 2, runs: 0 } } });
    render(<Home />);
    expect(heading()).toBe('The staff');
    expect(document.querySelector('.ft-go')!.textContent).toBe('Carry on · 3 / ' + LESSONS.staff.length);
    expect(document.querySelector('.ft-today button')!.textContent).not.toContain('The staff');
    expect(document.querySelector('.ft-today [data-next]')!.textContent).toContain('The staff');
  });
  it('gives a lesson its tick when most of it was played and the rest gone past', () => {
    useFront.setState({ played: true, tune: false });
    const home = render(<Home />);
    home.unmount();
    playLesson('high', LESSONS.high.length - 1);
    expect(useLesson.getState().at.high.done).toBe(true);
    render(<Home />);
    expect(document.querySelector('.ft-today [data-done]')!.textContent).toContain('Low and high');
  });
  it('shows a newcomer one thing to do, and no list', () => {
    useFront.setState({ played: true, tune: false });
    render(<Home />);
    expect(heading()).toBe('Low and high');
    expect(document.querySelector('.ft-overline')!.textContent).toBe('Hear and play');
    expect(document.querySelector('.ft-today')).toBeNull();
    expect(screen.queryByText(/^Today/)).toBeNull();
    expect(calls()).toBe(1);
  });
  it('says so when today is done, and has more for whoever wants it', async () => {
    useFront.setState({ played: true, tune: false });
    playLesson('high');
    render(<Home />);
    for (let i = 0; i < 6 && document.querySelector('.ft-today [data-next]'); i++) {
      const { today } = useFront.getState();
      const at = today!.of[1]!.findIndex((t) => !t.done);
      const { id } = today!.of[1]![at];
      act(() =>
        useFront.setState({
          ...(id?.startsWith('hand.') && { when: { [id]: [today!.day, 0] } }),
          today: {
            ...today!,
            of: { 1: today!.of[1]!.map((t, x) => (x === at ? { ...t, id: t.id ?? 'high', done: true } : t)) },
          },
        }),
      );
    }
    expect(heading()).toBe('✓That is today done');
    expect(calls()).toBe(1);
    await click('Carry on');
    expect(
      useLesson.getState().open ?? useFront.getState().practice ?? useFront.getState().song,
    ).toBeTruthy();
    expect(useFront.getState().today!.of[1]!.some((t) => !t.done)).toBe(true);
  });
  it('has the exercises of a grade in a line for each skill, which opens its own map', async () => {
    useFront.setState({
      played: true,
      tune: false,
      steps: { 'read.five': 2, 'rhythm.long': 1, 'rhythm.rests': 1 },
    });
    render(<Exercises />);
    expect(heading()).toBe('What do you want to train?');
    const lines = [...document.querySelectorAll('.ft-line')];
    expect(lines.map((x) => x.getAttribute('aria-label'))).toEqual([
      'Reading, 1 of 4',
      'Rhythm, 2 of 5',
      'Ear, 0 of 5',
      'Singing, 0 of 4',
      'Chords and scales, 0 of 4',
      'Hands, 0 of 5',
    ]);
    const notes = (i: number, look: string) => lines[i].querySelectorAll(`.ft-climb [data-${look}]`).length;
    expect(lines.map((x) => x.querySelectorAll('.ft-climb > *').length)).toEqual([4, 5, 5, 4, 4, 5]);
    expect(lines.map((_, i) => notes(i, 'done'))).toEqual([1, 2, 0, 0, 0, 0]);
    expect(lines.map((_, i) => notes(i, 'next'))).toEqual([1, 1, 1, 1, 1, 1]);
    expect(screen.getByText('3 of 27 done')).toBeTruthy();
    for (const [name, id] of [
      [/^Reading/, 'read'],
      [/^Rhythm/, 'rhythm'],
      [/^Singing/, 'sing'],
      [/^Chords and scales/, 'build'],
      [/^Hands/, 'hand'],
    ] as const) {
      await click(name);
      expect(useFront.getState().skill).toBe(id);
    }
    await click('Back');
    expect(useFront.getState().drills).toBe(false);
  });
  it('offers the lesson for players until it is finished, or left for the beginning', async () => {
    useFront.setState({ played: true, tune: false });
    render(<Home />);
    const byEar = async () => {
      await click(/^Find my level/);
      expect(useFront.getState().placing).toBe(true);
      const level = render(<Placement />, {
        container: document.body.appendChild(document.createElement('div')),
      });
      await click(/^By ear, or with chords/);
      level.unmount();
    };
    await byEar();
    expect(heading()).toBe('Why chords fit together');
    await click(/^Back to the lessons/);
    expect(heading()).toBe('Low and high');
    await byEar();
    await click('Start');
    act(() => useLesson.setState((s) => ({ open: null, at: { ...s.at, key: { step: 2, runs: 0 } } })));
    expect(screen.getByRole('button', { name: 'Carry on · 3 / 6' })).toBeTruthy();
    playLesson('key');
    expect(heading()).toBe('Low and high');
    // Played once, it is still there for whoever asks.
    await byEar();
    expect(screen.getByRole('button', { name: 'Play it again' })).toBeTruthy();
  });
  it('says what was finished until its screen has gone, in development too, where every screen is taken away and put back', async () => {
    useFront.setState({ played: true, tune: false, filled: 'high' });
    const home = render(
      <StrictMode>
        <Home />
      </StrictMode>,
    );
    await act(async () => {});
    expect(document.querySelector('.ft-won')!.textContent).toContain('Low and high');
    home.unmount();
    await act(async () => {});
    expect(useFront.getState().filled).toBeNull();
  });
  it('sends on to the chords whoever plays already and has done nothing else, and says what was finished', async () => {
    useFront.setState({ past: true, tune: false });
    act(() => skipTune());
    render(<Home />);
    playLesson('key');
    expect(heading()).toBe('Three at once');
    expect(document.querySelector('.ft-won')!.textContent).toContain('Why chords fit together');
    expect(JSON.parse(localStorage.getItem(FRONT_KEY)!).level).toBe(5);
  });
  it('another grade is only looked at once something has been played: the next visit opens where they are', async () => {
    const saved = () => JSON.parse(localStorage.getItem(FRONT_KEY) ?? '{}').at;
    useFront.setState({ past: true, tune: false });
    act(() => showGrade(3));
    expect(saved()).toBe('lead');
    useFront.setState({ played: true, level: 0, settled: 0 });
    act(() => finishTune());
    act(() => showGrade(5));
    expect(LEVELS[useFront.getState().level].lessons[0].open).toBe('dominant');
    expect(saved()).toBeUndefined();
    // Nor does home, which makes its plan for the day as soon as it is seen.
    const home = render(<Home />);
    expect(useFront.getState().today!.of[5]).toBeTruthy();
    expect(saved()).toBeUndefined();
    home.unmount();
    // What is played there says that they are there.
    act(() => practise('read.four'));
    expect(saved()).toBe('dominant');
  });
  it('offers the exercises of the grade on screen, not those of a lesson of another', () => {
    useLesson.setState((s) => ({ at: { ...s.at, home: { step: 0, runs: 1, done: true } } }));
    useFront.setState({ played: true, tune: false, last: 'home', level: 5 });
    const second = render(<Home />);
    expect(heading()).toBe('Three chords');
    second.unmount();
    useFront.setState({ level: 0 });
    render(<Home />);
    expect(heading()).toBe('Low and high');
  });
  it('after a lesson, offers the exercises that go with it, once', async () => {
    useFront.setState({ played: true, tune: false, last: 'high' });
    const at = (id: LessonId) => {
      useFront.setState({ last: id });
      useLesson.setState((s) => ({ at: { ...s.at, [id]: { step: 0, runs: 1, done: true } } }));
    };
    at('ear');
    render(<Home />);
    expect(document.querySelector('.ft-overline')!.textContent).toBe('Ear');
    expect(heading()).toBe('C D E');
    await click('Start');
    expect(useFront.getState().practice).toBe('ear.three');
    // Gone past: the lessons go on, and home does not insist.
    act(() => {
      passPractice('ear.three');
      openHome();
    });
    expect(heading()).toBe('Low and high');
    expect(JSON.parse(localStorage.getItem('fermatina.studio.front.v1')!).passed).toEqual(['ear.three']);
    // Done, it is not offered either.
    act(() => useFront.setState({ passed: [], steps: { 'ear.three': 1 } }));
    expect(heading()).toBe('Low and high');
  });
  it('after the last lesson of a grade: what is left to practise, the review, and the next grade; at the end the band', async () => {
    const own = PRACTICES.filter((s) => s.grade === 1);
    // What was gone past comes after what was not.
    const left = ['sing.chord', 'read.octave', 'review.1'];
    const steps = Object.fromEntries(own.filter((s) => !left.includes(s.id)).map((s) => [s.id, 1]));
    // All of it done today: none of it has to come back yet.
    const when = Object.fromEntries(PRACTICES.map((s) => [s.id, [dayOf(), 0] as const]));
    useFront.setState({ played: true, tune: false, steps, when, passed: ['read.octave'] });
    act(() => [0, 1, 2, 3].forEach(finish));
    render(<Home />);
    for (const [i, [over, name]] of [
      ['Singing', 'C E G'],
      ['Reading', 'A whole octave'],
      ['To finish', 'Grade 1 review'],
    ].entries()) {
      expect(document.querySelector('.ft-overline')!.textContent).toContain(over);
      expect(heading()).toBe(name);
      expect(calls()).toBe(1);
      act(() => practise(left[i] as PracticeId));
      // The review is not of the same day: a song is, and then there is more for whoever wants it.
      if (i === 1) {
        expect(document.querySelector('.ft-overline')!.textContent).toContain('Song');
        localStorage.clear();
        act(() => useFront.setState({ today: null }));
      }
    }
    expect(heading()).toBe('✓Grade done!');
    await click('Go on to grade 2');
    expect(heading()).toBe(LEVELS[4].lessons[0].name[0]);
    expect(screen.getByRole('button', { name: /^Grade 2, / }).getAttribute('aria-pressed')).toBe('true');
    act(() => [4, 5, 6].forEach(finish));
    act(() => useFront.setState({ steps: Object.fromEntries(PRACTICES.map((s) => [s.id, 1])) }));
    expect(heading()).toBe('✓Grade done!');
    await click('Go on to grade 3');
    expect(heading()).toBe('The minor scale');
    act(() => [7, 8].forEach(finish));
    expect(heading()).toBe('✓Grade done!');
    await click('Go on to grade 4');
    expect(heading()).toBe('Melodic minor');
    act(() => [9, 10].forEach(finish));
    expect(heading()).toBe('✓Grade done!');
    await click('Go on to grade 5');
    expect(heading()).toBe('The dominant seventh');
    act(() => [11, 12].forEach(finish));
    expect(heading()).toBe('✓Grade done!');
    await click('Now play with a band');
    expect(useStudio.getState()).toMatchObject({ path: 'explore', tools: false });
  });
  it('ends a grade with a concert: a piece of it, whole and in time, kept from then on', async () => {
    const steps = Object.fromEntries(PRACTICES.map((s) => [s.id, 1]));
    const when = Object.fromEntries(PRACTICES.map((s) => [s.id, [dayOf(), 0] as const]));
    useFront.setState({ played: true, tune: false, steps, when });
    // Before the rest of the grade is done, a piece is a piece.
    act(() => performed('joy'));
    expect(useFront.getState().concerts).toEqual({});
    act(() => [0, 1, 2, 3].forEach(finish));
    const home = render(<Home />);
    expect(heading()).toBe('✓Grade done!');
    expect(calls()).toBe(1);
    await click('Choose a concert piece');
    expect(useFront.getState()).toMatchObject({ song: 'list', shelf: 1 });
    // One of another grade is not its concert.
    act(() => performed('danny'));
    expect(useFront.getState().concerts).toEqual({});
    act(() => {
      performed('joy');
      openHome();
    });
    expect(screen.getByText(/You ended it with/).textContent).toBe(
      'You ended it with Ode to Joy, first half.',
    );
    expect(calls()).toBe(1);
    expect(JSON.parse(localStorage.getItem(FRONT_KEY)!).concerts).toEqual({ 1: 'joy' });
    await click('Go on to grade 2');
    expect(screen.getByRole('button', { name: /^Grade 2, / }).getAttribute('aria-pressed')).toBe('true');
    home.unmount();
  });
  it('opens everything else there is from Explore, and "Home" comes back to it, for a newcomer too', async () => {
    const home = render(<Home />);
    await click(/^Explore/);
    expect(useStudio.getState()).toMatchObject({ path: 'explore', tools: false, free: null });
    act(() => openHome());
    expect(useStudio.getState()).toMatchObject({ path: 'learn', map: false });
    expect(useFront.getState()).toMatchObject({ tune: false, past: true, played: false });
    await click(/^Songs/);
    expect(useFront.getState().song).toBe('list');
    act(() => openHome());
    expect(useFront.getState().song).toBeNull();
    home.unmount();
    render(<Everything />);
    await click(/^Your song/);
    expect(useStudio.getState()).toMatchObject({ path: 'explore', free: 'chords', tools: false });
    for (const [name, view] of [
      [/^Quiz/, 'drill'],
      [/^Theory/, 'learn'],
    ] as const) {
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
    playLesson('high');
    expect(useLesson.getState().open).toBeNull();
    expect(JSON.parse(localStorage.getItem(LESSON_KEY)!).at.high.done).toBe(true);
    render(<Path />);
    expect(screen.getByText('2 / 6')).toBeTruthy();
    expect(screen.getByText('2 of 24 done')).toBeTruthy();
    // Its note has just been filled; the one after it is where the learner is now.
    expect(document.querySelector('[data-filled]')!.getAttribute('aria-label')).toBe('Low and high, done');
    expect(heading()).toBe('The beat');
    expect(screen.getByText('You are here')).toBeTruthy();
    await click(/Low and high, done/);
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
  it('when a level is done, says so and leads to the next one of the grade; the last to the review and the next grade', async () => {
    const steps = Object.fromEntries(STEPS.map((s) => [s.id, 1]));
    for (const [i, { name }] of LEVELS.entries()) {
      useFront.setState({ played: true, tune: false, steps });
      finish(i);
      const { unmount } = render(<Path />);
      const all = LEVELS.filter((l) => l.grade === LEVELS[i].grade);
      const [mine, after] = [all.indexOf(LEVELS[i]), all[all.indexOf(LEVELS[i]) + 1]];
      expect(heading()).toBe(after ? '✓You did all six' : '✓You played them all');
      expect(calls()).toBe(1);
      // A tick stands where the count was.
      expect(screen.getAllByRole('img', { name: 'done' })).toHaveLength(mine + 1);
      await click(after ? `Next: ${after.name[0]}` : 'Start the review');
      if (after) {
        expect(heading()).toBe(after.lessons[0].name[0]);
        expect(screen.getAllByText('0 / 6')).toHaveLength(all.length - 1 - mine);
        const saved = JSON.parse(localStorage.getItem('fermatina.studio.front.v1')!);
        expect(saved, name[0]).toMatchObject({ played: true, at: after.lessons[0].open });
      } else {
        expect(useFront.getState().practice).toBe(`review.${LEVELS[i].grade}`);
        act(() =>
          useFront.setState({ practice: null, steps: { ...steps, [`review.${LEVELS[i].grade}`]: 1 } }),
        );
        // On to the next grade, where there is one.
        if (LEVELS[i + 1]) await click(`Go on to grade ${LEVELS[i + 1].grade}`);
      }
      unmount();
    }
  });
  it('shows all of a grade, every lesson one tap away, and stays where the learner went', async () => {
    useFront.setState({ played: true, tune: false });
    const first = render(<Path />);
    let shown = 1;
    for (const { name, lessons, grade } of LEVELS) {
      if (grade !== shown) await click(new RegExp(`^Grade ${grade}, `));
      shown = grade;
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(name[0]) })).toBeTruthy();
      for (const l of lessons)
        expect(screen.getByRole('button', { name: new RegExp(`^${l.name[0]}(, done)?$`) })).toBeTruthy();
    }
    expect(screen.queryByRole('heading', { level: 2, name: /Hear and play/ })).toBeNull();
    await click('Grade 5 review');
    expect(useFront.getState().practice).toBe('review.5');
    act(() => useFront.setState({ practice: null }));
    await click(/^Grade 1, /);
    await click('Counting in three');
    expect(screen.getByText('Later')).toBeTruthy();
    await click('Start');
    expect(useLesson.getState().open).toBe('three');
    // Only looked into: it is still the one that was chosen, and once the map has been left they are where they were.
    act(() => closeLesson());
    first.unmount();
    const chosen = render(<Path />);
    expect(heading()).toBe('Counting in three');
    chosen.unmount();
    act(() => showCourse(false));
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
      at: 'eighth',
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
  it('says what is still to play of a lesson that is done, opens it there, and forgets it once it has been played', () => {
    useFront.setState({ played: true, tune: false });
    // Its second screen gone past, all the others played.
    act(() => {
      openLesson('staff');
      tried();
      for (const i of [2, 3]) {
        goToStep(i);
        tried();
      }
      finishLesson();
    });
    expect(useLesson.getState().at.staff).toEqual({
      step: 1,
      runs: 1,
      done: true,
      did: true,
      screens: 0b1101,
      left: true,
    });
    const list = render(<Names />);
    expect(screen.getByRole('button', { name: 'The staff, 3 of 4 played' })).toBeTruthy();
    list.unmount();
    act(() => {
      openLesson('staff');
      tried();
      finishLesson();
    });
    expect(useLesson.getState().at.staff).toEqual({ step: 0, runs: 2, done: true });
    // Gone through again in part: it was played whole before.
    act(() => {
      openLesson('staff');
      tried();
      finishLesson();
    });
    expect(useLesson.getState().at.staff).toEqual({ step: 0, runs: 3, done: true });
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
    expect(screen.getByText('1 of 24 done')).toBeTruthy();
    expect(heading()).toBe('Long and short');
    expect(document.querySelector('[data-filled]')).toBeNull();
    first.unmount();
    // The last lesson of a level leads into the next level.
    past('ear');
    const second = render(<Path />);
    expect(heading()).toBe('The staff');
    second.unmount();
    // Half of its four screens is not most of it: not done, and opened again it begins at the first that waits.
    playLesson('staff', 2);
    expect(useLesson.getState().at.staff).toEqual({
      step: 2,
      runs: 1,
      did: true,
      screens: 0b11,
      left: true,
    });
    expect(JSON.parse(localStorage.getItem(LESSON_KEY)!).at.staff).toEqual({
      step: 2,
      runs: 1,
      did: true,
      screens: 3,
      left: true,
    });
    const third = render(<Path />);
    expect(heading()).toBe('Two guide notes');
    expect(document.querySelector('[data-filled]')).toBeNull();
    third.unmount();
    // One more, and it is, though the last one is gone past again: that one still waits.
    act(() => {
      openLesson('staff');
      tried();
      goToStep(3);
      finishLesson();
    });
    expect(useLesson.getState().at.staff).toEqual({
      step: 3,
      runs: 2,
      done: true,
      did: true,
      screens: 0b111,
      left: true,
    });
    act(() => {
      openLesson('staff');
      tried();
      finishLesson();
    });
    expect(useLesson.getState().at.staff).toEqual({ step: 0, runs: 3, done: true });
    // Played once, it stays so, however it is gone through again.
    past('staff');
    expect(useLesson.getState().at.staff).toEqual({ step: 0, runs: 4, done: true });
    // Left half-way with nothing played, that is remembered; a save from before release 26 says nothing, and counts as played in.
    act(() => {
      openLesson('five');
      goToStep(2);
      closeLesson();
    });
    const saved = JSON.parse(localStorage.getItem(LESSON_KEY)!).at.five;
    expect(saved).toEqual({ step: 2, runs: 0, did: false });
    expect(readPlace(saved)).toEqual({ step: 2, runs: 0 });
    expect(readPlace({ step: 2, runs: 0 })).toEqual({ step: 2, runs: 0, did: true, screens: 0b11 });
    // Release 26 to 32 wrote that some of it was played, not which screens.
    expect(readPlace({ step: 3, runs: 1, did: true })).toEqual({
      step: 3,
      runs: 1,
      did: true,
      screens: 0b111,
    });
    expect(readPlace({ step: 0, runs: 4, done: true })).toEqual({ step: 0, runs: 4, done: true });
    expect(readPlace({ step: 0, runs: 0 })).toEqual({ step: 0, runs: 0 });
    // The very last one has nothing after it.
    past('form');
    render(<Path />);
    expect(heading()).toBe('The shape of a piece');
  });
  it('has a list of the same lessons by name: each opens at once, and finished it leads home', async () => {
    useFront.setState({ played: true, tune: false });
    const path = render(<Path />);
    await click('List of lessons');
    expect(useFront.getState().names).toBe(true);
    path.unmount();
    const list = render(<Names />);
    expect(heading()).toBe('Pick a lesson');
    expect(screen.getByText('Grade 1 · 1 of 24 done')).toBeTruthy();
    expect(
      [...document.querySelectorAll('.ft-names button')].map((x) => x.getAttribute('aria-label')),
    ).toEqual(COURSE.map((l, i) => l.name[0] + ([', done', ', you are here'][i] ?? '')));
    await click(/^Two kinds of third/);
    expect(useLesson.getState().open).toBe('third');
    // A phone's Back: the list is still there.
    act(() => closeLesson());
    expect(useFront.getState().names).toBe(true);
    playLesson('third');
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
    await click('Home');
    expect(useFront.getState().names).toBe(false);
    act(() => useFront.setState({ names: true }));
    act(() => openHome());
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
    // The next one of the same grade, never of another.
    expect(levelAfter(2, but('beat', 'mood'))).toBe(0);
    expect(levelAfter(4, but('beat', 'mood'))).toBe(
      LEVELS.findIndex((l) => l.lessons.some((x) => x.id === 'mood')) === 5 ? 5 : undefined,
    );
    expect(levelAfter(5, but('beat'))).toBeUndefined();
    expect(levelAfter(2, but())).toBeUndefined();
  });
  it('has thirteen levels, and one white key to climb for each lesson', () => {
    expect(LEVELS).toHaveLength(13);
    const ids = COURSE.map((l) => l.open);
    for (const { lessons } of LEVELS) expect(lessons).toHaveLength(CLIMB.length);
    // Every lesson has its place on the map; the one for players has a way in of its own.
    expect(new Set(ids)).toEqual(new Set(['tune', ...Object.keys(LESSONS).filter((id) => id !== 'key')]));
    expect(ids).toHaveLength(new Set(ids).size);
    expect(ids as (LessonId | 'tune')[]).not.toContain('key');
  });

  it('a save from before there were twelve opens the same level, and is still read by a tab from then', () => {
    const first = ['tune', 'staff', 'eighth', 'more', 'count', 'triad', 'lead', 'melodic', 'dominant'];
    const opens = (saved: { level?: unknown; at?: unknown }) => LEVELS[savedLevel(saved)].lessons[0].open;
    first.forEach((open, level) => {
      expect(opens({ level })).toBe(open);
      expect(levelSaved(savedLevel({ level }))).toEqual({ level, at: open });
    });
    // The levels of releases 38 and 40: to an older one, the level before them.
    expect(LEVELS.map((_, i) => levelSaved(i).level)).toEqual([0, 1, 2, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8]);
    LEVELS.forEach((_, i) => expect(savedLevel(levelSaved(i))).toBe(i));
    // Neither: the first one.
    for (const saved of [{}, { level: 9 }, { level: -1 }, { level: 'x', at: 7 }, { at: 'nothing' }])
      expect(opens(saved)).toBe('tune');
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
      await click('Your song');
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
      // Another tool, and back: the song is still there.
      cleanup();
      render(<Playground />);
      expect(heading()).toBe('A minor');
      expect(document.querySelector('.ft-mine')!.textContent).toContain('EmCDAm');
    },
  );
  it('has every tool one tap away, each with a few words on what it is for', async () => {
    render(<Everything />);
    const doors = [...document.querySelectorAll('.ft-doors button')];
    expect(doors).toHaveLength(12);
    for (const door of doors) expect(door.querySelector('small')!.textContent!.length).toBeGreaterThan(8);
    for (const topic of subjects) {
      act(() => toExplore());
      await click(new RegExp(`^${topic}`, 'i'));
      expect(useStudio.getState()).toMatchObject({ path: 'explore', tools: true, topic });
    }
  });
});
