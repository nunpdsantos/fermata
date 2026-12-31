import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';

vi.mock('../../core/services/audio', async (original) => ({
  ...(await original<typeof import('../../core/services/audio')>()),
  resumeAudio: () => Promise.resolve(),
  cancelScheduledAudio: () => undefined,
  setMasterVolume: () => undefined,
  playTimedNotes: () => undefined,
}));

import { FRONT_KEY } from '../courseSave';
import { LEVELS } from '../front/course';
import { placedAt, useFront } from '../front/front';
import { lineFor, startsIn } from '../front/gradeLines';
import Placement from '../front/Placement';
import { momentsOf, pressesOf, wholeOf } from '../lesson/duet';
import { unplayed, useLesson } from '../lesson/place';
import { seeded } from '../practice/make';
import { GRADES } from '../practice/skills';

class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
/** What chance gives here, so that the notes asked for are known. */
const CHANCE = 0.37;
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
const click = (name: string | RegExp) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
const press = (n: number) =>
  act(async () => {
    fireEvent.click(document.querySelector(`.ft-board [data-midi="${n}"]`)!, { detail: 0 });
  });
/** The notes of each grade's line, in the order they are asked for. */
const lines = (way: 'piano' | 'guitar') => {
  const low = way === 'piano' ? 60 : 48;
  return GRADES.map((g) => {
    const its = lineFor(g, way, seeded(CHANCE * 2 ** 32));
    return 'line' in its
      ? its.line.notes.map((n) => n + low)
      : momentsOf(pressesOf(wholeOf(its.hands))).flatMap((m) => m.notes.map((n) => n + low));
  });
};
const saved = () => JSON.parse(localStorage.getItem(FRONT_KEY)!);

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Still);
  vi.spyOn(Math, 'random').mockReturnValue(CHANCE);
  localStorage.clear();
  sessionStorage.clear();
  useFront.setState({
    played: false,
    past: false,
    tune: true,
    level: 0,
    last: null,
    chords: null,
    placing: true,
  });
  useLesson.setState({ open: null, at: unplayed() });
  useAppStore.setState({ guitarTuningId: 'standard', capoFret: 0, instrument: 'piano' });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe.each(['piano', 'guitar'] as const)('find my level on the %s', (way) => {
  beforeEach(() => useAppStore.setState({ instrument: way }));

  it('goes up a grade for each line that is read, to the end, and starts there', async () => {
    render(<Placement />);
    await click(/^I read music/);
    for (const [i, notes] of lines(way).entries()) {
      expect(document.querySelector('.ft-overline')!.textContent).toMatch(new RegExp(`^Grade ${i + 1}`));
      for (const n of notes) await press(n);
      expect(heading(), `grade ${i + 1}`).toBe(`✓That is grade ${i + 1}`);
      await click(/^Next/);
    }
    expect(heading()).toBe('✓You read all five');
    await click('Start in grade 5');
    expect(LEVELS[useFront.getState().level].grade).toBe(5);
    expect(useFront.getState()).toMatchObject({ placing: false, tune: false, past: true, played: false });
    // Nothing before it is marked as played.
    expect(useLesson.getState().at).toEqual(unplayed());
    expect(saved()).toMatchObject({
      played: false,
      past: true,
      at: LEVELS.find((l) => l.grade === 5)!.lessons[0].open,
    });
  });
  it('lets one slip go, and stops at the second', async () => {
    render(<Placement />);
    await click(/^I read music/);
    const [first, second] = lines(way);
    const wrong = (notes: number[], at: number) => notes.find((n) => n !== notes[at])!;
    await press(wrong(first, 0));
    for (const n of first) await press(n);
    await click(/^Next/);
    // Tried twice on the same note is two: it is not for guessing one key after another.
    await press(wrong(second, 0));
    expect(document.querySelector('.ft-overline')!.textContent).toMatch(/^Grade 2/);
    await press(wrong(second, 0));
    expect(heading()).toBe('✓You read grade 1');
    expect(screen.getByText('Lines like the last one are grade 2. The second slip ended it.')).toBeTruthy();
    // The other grades are there to choose.
    await click(/^Grade 4/);
    await click('Start in grade 4');
    expect(LEVELS[useFront.getState().level].grade).toBe(4);
  });
});

describe('find my level', () => {
  it('sends whoever finds the first line too hard to the staff', async () => {
    render(<Placement />);
    await click(/^I read music/);
    await click('Too hard');
    expect(heading()).toBe('Start with the staff');
    await click('Start in grade 1');
    expect(LEVELS[useFront.getState().level].lessons.map((l) => l.open)).toContain('staff');
    expect(useFront.getState()).toMatchObject({ placing: false, tune: false });
  });
  it('asks for the other instrument from its first note, whatever was played on this one', async () => {
    render(<Placement />);
    await click(/^I read music/);
    for (const n of lines('piano')[0]) await press(n);
    expect(heading()).toBe('✓That is grade 1');
    act(() => useAppStore.setState({ instrument: 'guitar' }));
    expect(document.querySelector('.ft-overline')!.textContent).toMatch(/^Grade 1.*0/);
    expect(screen.queryByRole('button', { name: /^Next/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Too hard' })).toBeTruthy();
  });
  it('sends whoever wants to read straight into the lesson on the staff', async () => {
    render(<Placement />);
    await click(/want to read/);
    expect(useLesson.getState().open).toBe('staff');
    expect(useFront.getState()).toMatchObject({ placing: false, tune: false });
  });
  it('begins with the staff also when grade 1 was pressed again by hand', async () => {
    render(<Placement />);
    await click(/^I read music/);
    await click('Too hard');
    await click(/^Grade 2/);
    await click(/^Grade 1/);
    await click('Start in grade 1');
    expect(useLesson.getState().open).toBe('staff');
  });
  it('keeps the grade that was chosen when the page is opened again', async () => {
    const { unmount } = render(<Placement />);
    await click(/^I read music/);
    await click('Too hard');
    await click(/^Grade 5/);
    expect(heading()).toBe('You chose grade 5');
    unmount();
    render(<Placement />);
    expect(heading()).toBe('You chose grade 5');
    await click('Start in grade 5');
    expect(LEVELS[useFront.getState().level].grade).toBe(5);
  });
  it('is left by Back, a step at a time, with nothing saved', async () => {
    render(<Placement />);
    await click(/^I read music/);
    await click('Back');
    expect(heading()).toBe('How do you play?');
    await click('Back');
    expect(useFront.getState()).toMatchObject({ placing: false, tune: true, past: false });
    expect(localStorage.getItem(FRONT_KEY)).toBeNull();
  });
  it('opened again in the same tab, goes on from the line it was at', async () => {
    render(<Placement />);
    await click(/^I read music/);
    const [first] = lines('piano');
    for (const n of first) await press(n);
    await click('Next');
    expect(placedAt()).toMatchObject({ grade: 2, read: null, way: 'piano', slips: 0 });
    const line = document.querySelector('.ft-paper')!.innerHTML;
    // The slip counts still, and so does the line: opening the page again is no way round either.
    const second = lines('piano')[1];
    await press(second.find((n) => n !== second[0])!);
    expect(placedAt()!.slips).toBe(1);
    cleanup();
    vi.mocked(Math.random).mockReturnValue(0.81);
    render(<Placement />);
    expect(document.querySelector('.ft-front')!.getAttribute('data-screen')).toBe('line.2');
    expect(document.querySelector('.ft-paper')!.innerHTML).toBe(line);
    expect(placedAt()!.slips).toBe(1);
    await click('Back');
    await click('Back');
    expect(placedAt()).toBeNull();
  });
  it('begins in the grade after the last one read', () => {
    expect([0, 1, 4, 5].map(startsIn)).toEqual([1, 2, 5, 5]);
  });
});
