/**
 * A question starts with no answer. The first note of a visit rings on after
 * its finger has gone (useAudio), so it can still be down when the next
 * question opens: it belongs to the one before.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { InstrumentInput } from '../inputs/InstrumentInput';
import { useAppStore } from '../../../../state/store';

const down = (...midis: number[]) => act(() => useAppStore.setState({ activeNotes: new Set(midis) }));
const chips = (c: HTMLElement) => [...c.querySelectorAll('span.rounded-md')].map((s) => s.textContent);
const open = (initial?: number[]) =>
  render(<InstrumentInput expectedCount={3} submitted={false} onSubmit={() => {}} accentColor="#888888" initialSelection={initial} />).container;

beforeEach(() => down());
afterEach(cleanup);

describe('a question opened while a note still rings', () => {
  it('does not take that note as its answer, and takes the next ones', () => {
    down(69);
    const c = open();
    expect(chips(c)).toEqual([]);
    down(69, 71);
    expect(chips(c)).toEqual(['B']);
    down(71);
    down();
    expect(chips(c)).toEqual(['B']);
    down(69); // played again, it counts
    expect(chips(c)).toEqual(['A', 'B']);
  });

  it('nor does it take away one the learner had chosen', () => {
    down(69);
    expect(chips(open([9]))).toEqual(['A']);
  });
});
