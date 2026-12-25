import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Score } from '../lesson/Score';
import { write } from '../lesson/spelling';

/** The smallest height the line may have, in pixels, and its height in staff spaces. */
const floorOf = (notes: readonly number[], named: boolean) => {
  const beats = notes.map(() => 1);
  const { container, unmount } = render(
    <Score notes={write({ notes, beats }).map((n) => ({ ...n, name: '1 (2)' }))} named={named} meter />,
  );
  const floor = container.querySelector<HTMLElement>('.ft-score')!.style.getPropertyValue('--floor');
  const spaces = Number(container.querySelector('svg')!.getAttribute('viewBox')!.split(' ')[3]) / 10;
  unmount();
  return { floor: parseFloat(floor), spaces };
};
describe('the count under the notes', () => {
  it('is 12 pixels high or more, however far down the tune goes', () => {
    for (const notes of [
      [0, 4, 7, 12],
      [0, -3, -4, -3],
      [-4, -5, -7, -8],
    ]) {
      const { floor, spaces } = floorOf(notes, true);
      expect((floor / (spaces * 10)) * 15.2).toBeGreaterThanOrEqual(12);
    }
  });
  it('asks for nothing where there is no count', () => expect(floorOf([0, -3], false).floor).toBeNaN());
});
describe('the names beside the clef', () => {
  const floorOfHelp = (grand: boolean) => {
    const notes = write({ notes: [0, 4, 7, 12, 7, 4, 0, 4], beats: [1, 1, 1, 1, 1, 1, 1, 1] });
    const { container, unmount } = render(
      <Score notes={notes} clef={grand ? 'grand' : undefined} guides={[{ n: 7, name: 'G' }]} meter />,
    );
    const floor = container.querySelector<HTMLElement>('.ft-score')!.style.getPropertyValue('--floor');
    const spaces = Number(container.querySelector('svg')!.getAttribute('viewBox')!.split(' ')[3]) / 10;
    unmount();
    return { floor, spaces };
  };
  it('are 12 pixels high or more, however long the line', () => {
    const { floor, spaces } = floorOfHelp(false);
    expect((parseFloat(floor) / (spaces * 10)) * 13.6).toBeGreaterThanOrEqual(12);
  });
  it('on two staves too, up to the room there is', () => {
    const { floor, spaces } = floorOfHelp(true);
    const [, px] = /^min\(([\d.]+)px, var\(--tall\)\)$/.exec(floor)!;
    expect((Number(px) / (spaces * 10)) * 13.6).toBeGreaterThanOrEqual(12);
  });
});
