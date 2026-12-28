import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';
import { setMic, useMic } from '../../services/microphone/micSwitch';
import { closePractice, openHome, openPractice, showSong, useFront } from '../front/front';
import { closeLesson, goToStep, LESSONS, openLesson, type LessonId } from '../lesson/place';
import { setStudio } from '../session';
import { all, choices, heading, press, reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import StudioView from '../StudioView';

/** What a learner changes in the middle of a lesson, through the screen that holds all of them. */
const open = async <L extends LessonId>(id: L, step: (typeof LESSONS)[L][number]) => {
  setStudio({ path: 'learn' });
  useFront.setState({ played: true, past: true });
  act(() => {
    openLesson(id);
    goToStep((LESSONS[id] as readonly string[]).indexOf(step));
  });
  render(<StudioView />);
  await screen.findByRole('heading', { level: 1 });
};
const count = () => document.querySelector('.ft-overline')!.textContent!.replace(/\s/g, ' ');
const targets = () => all('.ft-board [data-target]').map((x) => Number(x.dataset.midi));

describe('Another instrument in the middle of a screen', () => {
  reset();
  it('begins a piece again that is another one there, and it can be played', async () => {
    await open('piece', 'right');
    await press(64, 60, 64, 60);
    expect(count()).toMatch(/ 4 \/ 26$/);
    act(() => useAppStore.setState({ instrument: 'guitar' }));
    expect(count()).toMatch(/ 0 \/ 17$/);
    // Three misses, and what to press is green.
    await press(40, 40, 40);
    expect(targets().length).toBeGreaterThan(0);
    await press(...targets());
    expect(count()).toMatch(/ 1 \/ 17$/);
  });
  it('forgets the half of a pair that was pressed on the other one', async () => {
    await open('both', 'same');
    await press(64);
    expect(heading()).toBe('Now the other one');
    act(() => useAppStore.setState({ instrument: 'guitar' }));
    expect(heading()).toBe('Melody and bass at once');
  });
  it('keeps the place where the tune is the same', async () => {
    await open('five', 'tune');
    await press(64, 64);
    expect(count()).toMatch(/ 2 \/ 15$/);
    act(() => useAppStore.setState({ instrument: 'guitar' }));
    expect(count()).toMatch(/ 2 \/ 15$/);
  });
});

describe('The microphone', () => {
  reset();
  it('goes off where nothing is played: on the lists as at home', async () => {
    const on = () => useMic.getState().state.kind;
    act(closeLesson);
    act(() => openPractice('hand.own'));
    setStudio({ path: 'learn' });
    useFront.setState({ played: true, past: true, tune: false, drills: true });
    render(<StudioView />);
    await screen.findByRole('heading', { level: 1 });
    act(() => setMic({ kind: 'on', heard: null }));
    expect(on()).toBe('on');
    act(() => closePractice());
    expect(on()).toBe('off');
    act(() => showSong('joy'));
    act(() => setMic({ kind: 'on', heard: null }));
    act(() => showSong('star'));
    expect(on()).toBe('on');
    act(() => showSong('list'));
    expect(on()).toBe('off');
    act(() => openHome());
  });
});

describe('A capo', () => {
  reset();
  it('waits outside the course: the fourth string, open, is D, and is called D', async () => {
    useAppStore.setState({ instrument: 'guitar', capoFret: 2 });
    await open('bass', 'meet');
    expect(heading()).toBe('This is D. Play it');
    expect(all('.ft-board .ft-open').map((x) => x.textContent)).not.toContain('Capo 2');
    await press(50, 45, 40);
    expect(heading()).toBe('✓Three notes to count from');
  });
});

describe('Half or whole step, by ear', () => {
  reset();
  it('does not name the note that is hidden', async () => {
    await open('half', 'ear');
    expect(choices()).toEqual(['Half', 'Whole']);
    expect(all('.ft-score text, .ft-score .ft-guide-name').map((x) => x.textContent)).toHaveLength(2);
    expect(document.querySelector('.ft-score')!.textContent).toMatch(/^[A-G]\?$|^\?[A-G]$/);
  });
});
