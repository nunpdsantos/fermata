import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';
import { Board } from '../Board';
import { locate, stepNotes, tuningFor } from '../music';
import { setStudio } from '../session';

class Still {
  observe() {}
  unobserve() {}
  disconnect() {}
}
const opens = tuningFor('standard');
const scale = locate(stepNotes({ natural: 'E', accidental: '' }, 'pentatonic_minor', null, 40), opens, 0);
const board = () =>
  render(
    <Board
      free={null}
      grip={scale}
      opens={opens}
      sounding={[]}
      tap={() => {}}
      canReveal
      quiet={false}
      stacked={false}
      whole
    />,
  );
/** Every place on the neck that shows a name, but the open strings, which always do. */
const shown = () =>
  [...document.querySelectorAll<HTMLElement>('.ft-fret:not([data-open])')].filter((b) =>
    b.querySelector('span, em'),
  );

describe('a scale on the neck', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', Still);
    useAppStore.setState({ instrument: 'guitar', guitarTuningId: 'standard', capoFret: 0 });
    setStudio({ extra: false, range: null });
  });
  afterEach(cleanup);
  it('is one octave, in one place, to begin with', () => {
    board();
    expect(shown()).toHaveLength(scale.stops.filter((s) => s.fret > 0).length);
  });
  it('with "More frets" is every place where one of its notes is, and no other', () => {
    setStudio({ extra: true });
    board();
    const names = [4, 7, 9, 11, 2];
    const all = [...document.querySelectorAll<HTMLElement>('.ft-fret:not([data-open])')];
    expect(shown().length).toBeGreaterThan(12);
    expect(shown()).toEqual(all.filter((b) => names.includes(Number(b.dataset.midi) % 12)));
    expect(new Set(shown().map((b) => b.textContent))).toEqual(new Set(['E', 'G', 'A', 'B', 'D']));
  });
});
