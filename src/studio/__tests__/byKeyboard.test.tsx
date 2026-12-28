import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';
import { stepFrom } from '../Board';
import FirstTune from '../front/FirstTune';
import { useFront } from '../front/front';
import NamesLesson from '../lesson/NamesLesson';
import { useLesson } from '../lesson/place';
import StaffLesson from '../lesson/StaffLesson';
import { HIGHER } from '../lesson/staff';
import { all, column, heading, opener, press, ready, reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
reset();
const open = opener({ staff: StaffLesson, names: NamesLesson });
const stops = () => all('.ft-board button[data-midi][tabindex="0"]');
const at = () => document.activeElement as HTMLElement;
const key = (k: string) => act(async () => void fireEvent.keyDown(at(), { key: k }));

describe('the instrument from a keyboard', () => {
  it('is one stop of Tab, on the note that is asked for, and the arrows go along the keys', async () => {
    useFront.setState({ note: 0 });
    render(<FirstTune />);
    expect(stops().map((b) => b.dataset.midi)).toEqual(['64']);
    act(() => stops()[0].focus());
    await key('ArrowRight');
    expect(at().dataset.midi).toBe('65');
    await key('ArrowLeft');
    await key('ArrowDown');
    // The black key between two white ones is on the way.
    expect(at().dataset.midi).toBe('63');
    expect(stops()).toEqual([at()]);
    await key('Home');
    expect(at().dataset.midi).toBe('60');
    await key('ArrowLeft');
    expect(at().dataset.midi).toBe('60');
    // Left and come back to, it is on what is asked for again.
    act(() => at().blur());
    expect(stops().map((b) => b.dataset.midi)).toEqual(['64']);
  });
  it('on the guitar goes from fret to fret and from string to string, and stops at the end of one', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    useFront.setState({ note: 0 });
    render(<FirstTune />);
    expect(stops()).toHaveLength(1);
    const frets = all('.ft-numbers span').length;
    const keys = all('.ft-neck button[data-midi]');
    act(() => stops()[0].focus());
    const from = keys.indexOf(at());
    await key(from >= frets ? 'ArrowUp' : 'ArrowDown');
    expect(Math.abs(keys.indexOf(at()) - from)).toBe(frets);
    await key('End');
    const end = at();
    expect(keys.indexOf(end) % frets).toBe(frets - 1);
    await key('ArrowRight');
    expect(at()).toBe(end);
  });
  it('knows its way in a grid and in a row', () => {
    expect(stepFrom('ArrowRight', 3, 24, 4)).toBeNull();
    expect(stepFrom('ArrowDown', 3, 24, 4)).toBe(7);
    expect(stepFrom('ArrowDown', 21, 24, 4)).toBeNull();
    expect(stepFrom('ArrowUp', 3, 13)).toBe(4);
    expect(stepFrom('End', 3, 13)).toBe(12);
    expect(stepFrom('a', 3, 13)).toBeNull();
  });
  it('goes on from the question when the button that was pressed is gone', async () => {
    open('staff', 'line');
    const answer = all('.ft-choices button')[0];
    answer.focus();
    await act(async () => {
      fireEvent.click(answer);
      await new Promise((ok) => requestAnimationFrame(ok));
    });
    expect(at().tagName).toBe('H1');
  });
});

describe('a quiz left half-way', () => {
  it('goes on from the question that was next', async () => {
    open('staff', 'higher');
    const right = HIGHER.slice(0, 4).map(([a, b]) => (b > a ? 1 : 0));
    await column(right[0]);
    expect(useLesson.getState().at.staff.note).toBe(1);
    document.body.replaceChildren();
    open2();
    expect(screen.getByText(/1 \/ 4/, { selector: '.ft-overline' })).toBeTruthy();
    for (const [i, r] of right.slice(1).entries()) {
      if (i) await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Two more' })));
      await column(r);
    }
    expect(ready()).toBe(true);
    expect(useLesson.getState().at.staff.note).toBeUndefined();
  });
  const open2 = () => render(<StaffLesson />);
});

describe('a tune read from its names', () => {
  it('has its own octave: the same name in another one is said to be too high', async () => {
    open('names', 'read');
    await press(72);
    expect(heading()).toBe('✗Play C');
    expect(document.querySelector('.ft-copy')!.textContent).toBe('The right name, too high.');
    await press(60);
    expect(heading()).toBe('Play C');
  });
});
