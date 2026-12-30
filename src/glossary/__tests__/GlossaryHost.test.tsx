/**
 * Plain words (wave 1, brief C), in jsdom: tap a word → its explanation (a
 * dialog named by the word, the plain text as its description, the engine's
 * example), ▶ Hear it plays the demonstration, Learn more opens the lesson,
 * Escape closes and focus returns to the word; "Words on this screen" lists
 * the marked words shown. Every entry, key and sound: glossary.test.ts.
 */
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within, act } from '@testing-library/react';
import { useAppStore } from '../../state/store';
import { useGlossaryUi } from '../glossaryUi';
import { visibleTermIds } from '../visibleTerms';
import GlossaryHost from '../GlossaryHost';
import { Term, WordsButton } from '../Term';
import { playTimedNotes } from '../../core/services/audio';

vi.mock('../../core/services/audio.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  resumeAudio: vi.fn(async () => {}),
  playTimedNotes: vi.fn(),
  cancelScheduledAudio: vi.fn(),
}));

const rects = Element.prototype.getClientRects;
beforeAll(() => {
  // jsdom lays nothing out: treat every element as shown, except a folded or hidden one.
  Element.prototype.getClientRects = function (this: Element) {
    return (this.closest('[hidden]') ? [] : [{ width: 10, height: 10 }]) as unknown as DOMRectList;
  };
});
afterAll(() => { Element.prototype.getClientRects = rects; });
beforeEach(() => {
  vi.mocked(playTimedNotes).mockClear();
  useGlossaryUi.setState({ request: null, wanted: false });
  useAppStore.setState({
    selectedKey: { natural: 'C', accidental: '' }, selectedScale: 'major', selectedChord: null, chordInversion: 0,
    instrument: 'piano', baseOctave: 4, view: 'explore', language: 'en', pendingLearnTarget: null,
  });
});
afterEach(cleanup);

/** A screen with words to tap, one with two of them, and one inside another control. */
function Page() {
  return (
    <>
      <div data-testid="column">
        <Term id="relativeKey">relative A minor</Term>
        <Term id="dominantKey">Dominant key</Term>
        <Term id="dominant" also={['romanNumeral']}>V · dominant</Term>
        <button type="button"><span data-term="formula">1 3 5</span></button>
        <Term id="relativeKey">Relative</Term>
      </div>
      <WordsButton />
      <GlossaryHost />
    </>
  );
}
const word = (name: string) => screen.getByRole('button', { name });

describe('tap a word', () => {
  it('it is a button that opens its explanation; Escape closes it and focus returns', () => {
    render(<Page />);
    const relative = word('relative A minor');
    expect(relative.getAttribute('aria-haspopup')).toBe('dialog');
    relative.focus();
    fireEvent.click(relative);
    const dialog = screen.getByRole('dialog', { name: 'Relative key' });
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)?.textContent).toMatch(/same key signature and different home notes/);
    expect(within(dialog).getByTestId('glossary-example').textContent).toContain('C Major and A minor have the same key signature.');
    expect(document.activeElement).toBe(dialog);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(relative);
  });

  it('▶ Hear it plays the demonstration through the app\'s own player', async () => {
    render(<Page />);
    fireEvent.click(word('relative A minor'));
    await act(async () => { fireEvent.click(screen.getByTestId('glossary-hear')); });
    expect(playTimedNotes).toHaveBeenCalledTimes(1);
    expect(vi.mocked(playTimedNotes).mock.calls[0][0].length).toBe(16); // C major up (8), then A minor up (8)
  });

  // Final review (2026-11-10): a tap on a word opens its explanation and changes nothing else.
  it('opened and closed again, it changes no selection or setting', () => {
    render(<Page />);
    const snapshot = () => JSON.stringify(useAppStore.getState(), (_k, v) => (v instanceof Set ? [...v] : v));
    const before = snapshot();
    const words = [...document.querySelectorAll<HTMLButtonElement>('button.term')];
    expect(words).toHaveLength(4);
    for (const w of words) {
      fireEvent.click(w);
      expect(useGlossaryUi.getState().request?.kind).toBe('term');
      act(() => useGlossaryUi.getState().close());
    }
    expect(snapshot()).toBe(before);
  });

  it('Learn more opens the lesson that teaches it', () => {
    render(<Page />);
    fireEvent.click(word('Dominant key'));
    expect(screen.getByRole('dialog', { name: 'Dominant key' })).toBeTruthy();
    fireEvent.click(screen.getByTestId('glossary-learn'));
    expect(useAppStore.getState().view).toBe('learn');
    expect(useAppStore.getState().pendingLearnTarget?.moduleId).toBe('l2u4m1');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('"V · dominant" explains both words; where a name does not apply, the panel says so', () => {
    render(<Page />);
    fireEvent.click(word('V · dominant'));
    const dialog = screen.getByRole('dialog', { name: 'Dominant' });
    expect(within(dialog).getByRole('heading', { name: 'Roman numerals (I, ii, V…)' })).toBeTruthy();
    const examples = () => screen.getAllByTestId('glossary-example').map((e) => e.textContent);
    expect(examples()[0]).toContain('In C Major: G.');
    expect(examples()[1]).toBe('In C Major: I = C · IV = F · V = G.');
    act(() => useAppStore.setState({ selectedScale: 'whole_tone' }));
    expect(examples()[0]).toContain('These names belong to seven-note scales; C Whole Tone has 6 notes.');
  });

  it('a laptop\'s explanation follows its word when the column scrolls, and tapping the word again closes it', () => {
    render(<Page />);
    const relative = word('relative A minor');
    let top = 100;
    relative.getBoundingClientRect = () => new DOMRect(40, top, 120, 20);
    fireEvent.pointerDown(relative);
    fireEvent.click(relative);
    const pop = screen.getByTestId('glossary-popover');
    expect(pop.style.top).toBe('128px');
    top = 60;
    act(() => { screen.getByTestId('column').dispatchEvent(new Event('scroll', { bubbles: false })); });
    expect(pop.style.top).toBe('88px');
    fireEvent.pointerDown(relative);
    fireEvent.click(relative);
    expect(screen.queryByTestId('glossary-popover')).toBeNull();
  });
});

describe('Words on this screen', () => {
  it('lists every marked word shown, in reading order, each once; a row opens its explanation', () => {
    render(<Page />);
    expect(visibleTermIds()).toEqual(['relativeKey', 'dominantKey', 'dominant', 'romanNumeral', 'formula']);
    fireEvent.click(screen.getByTestId('words-open'));
    const sheet = screen.getByRole('dialog', { name: 'Words on this screen' });
    expect(within(sheet).getAllByRole('button', { expanded: false })).toHaveLength(5);
    fireEvent.click(within(sheet).getByRole('button', { name: 'Dominant' }));
    expect(within(sheet).getByText(/like a question that the home chord answers/)).toBeTruthy();
    expect(within(sheet).getByRole('button', { name: 'Dominant' }).getAttribute('aria-expanded')).toBe('true');
  });
});

// Final review (2026-11-10): "Words on this screen" lists only what is shown;
// a hidden, folded or inert copy, and the glossary's own panel, never count
// (mutations of each survived the suite).
describe('the words on this screen', () => {
  it('skip hidden, folded and inert words and the glossary panel; each word once, in reading order', () => {
    document.body.innerHTML = `
      <span data-term="keySignature"></span>
      <div hidden><span data-term="tonic"></span></div>
      <div data-folded><span data-term="dominant"></span></div>
      <div inert><span data-term="mediant"></span></div>
      <div data-glossary><span data-term="triad"></span></div>
      <span data-term="relativeKey keySignature"></span>
      <span data-term="notAWord"></span>`;
    try {
      expect(visibleTermIds()).toEqual(['keySignature', 'relativeKey']);
    } finally {
      document.body.innerHTML = '';
    }
  });
});
