/** Half the neck in view on a phone held sideways: one press brings the other three strings, one more the first. */
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OtherStrings } from '../OtherStrings';

afterEach(cleanup);

const open = (content: number, room: number) => {
  const box = document.createElement('div');
  box.className = 'detent-content';
  Object.defineProperties(box, { scrollHeight: { value: content }, clientHeight: { value: room } });
  box.scrollTo = vi.fn((to: ScrollToOptions) => {
    box.scrollTop = Math.min(to.top!, content - room);
    box.dispatchEvent(new Event('scroll'));
  }) as never;
  const dock = document.createElement('section');
  dock.dataset.testid = 'instrument-dock';
  const bar = document.createElement('div');
  dock.append(bar, box);
  document.body.append(dock);
  render(<OtherStrings />, { container: bar });
  return { box, close: () => dock.remove() };
};

it('goes to the other strings and back', () => {
  const { box, close } = open(229, 115);
  const button = screen.getByRole('button', { name: 'Other strings' });
  act(() => { fireEvent.click(button); });
  expect(box.scrollTop).toBe(114);
  act(() => { fireEvent.click(button); });
  expect(box.scrollTop).toBe(0);
  close();
});

it('is not there where the whole neck is in view', () => {
  const { close } = open(229, 229);
  expect(screen.queryByRole('button')).toBeNull();
  close();
});
