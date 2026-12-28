import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Drum } from '../lesson/Drum';

afterEach(cleanup);
const drum = (hit: () => void) => {
  render(<Drum hit={hit}>1</Drum>);
  return screen.getByRole('button');
};
describe('the drum', () => {
  it('is struck by a click that comes alone, as a switch or a screen reader sends it', () => {
    const hit = vi.fn();
    const it = drum(hit);
    act(() => it.click());
    expect(hit).toHaveBeenCalledTimes(1);
  });
  it('is struck once by a finger, whose click comes after it', () => {
    const hit = vi.fn();
    const it = drum(hit);
    fireEvent.pointerDown(it, { button: 0 });
    fireEvent.pointerUp(it);
    fireEvent.click(it, { detail: 1 });
    expect(hit).toHaveBeenCalledTimes(1);
  });
});
