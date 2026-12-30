/**
 * The open position's label column, the circle of fifths' mark on the
 * selected chord's root, and the landscape full-neck view: it draws the whole
 * neck, keeps the grip and the position, and closes on Escape.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act, within } from '@testing-library/react';
import { useAppStore } from '../../../state/store';
import { useGuitarShapeStore } from '../../../state/guitarShapeStore';
import { useFingeringStore } from '../../../state/fingeringStore';
import { buildChord } from '../../../core/constants/chords';
import { Fretboard } from '../Fretboard';
import { NeckView } from '../NeckView';
import { InstrumentDock } from '../../layout/InstrumentDock';
import { CircleOfFifths } from '../../theory/CircleOfFifths';

const { noteOn } = vi.hoisted(() => ({ noteOn: vi.fn().mockResolvedValue(60) }));
vi.mock('../../../hooks/useAudio', () => ({
  useAudio: () => ({ noteOn, noteOff: vi.fn() }),
}));

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.scrollTo = vi.fn() as typeof Element.prototype.scrollTo;
});
beforeEach(() => {
  noteOn.mockClear();
  useGuitarShapeStore.setState({ shapeChoice: { key: '', idx: 0 } });
  useFingeringStore.setState({ overrides: {}, labelMode: 'finger' });
  useAppStore.setState({
    selectedKey: { natural: 'C', accidental: '' }, selectedScale: 'major', selectedChord: null, chordInversion: 0,
    instrument: 'piano', baseOctave: 4, scaleOctaves: 1, view: 'learn', exerciseInputActive: false,
    guitarScalePosition: 0, guitarTuningId: 'standard', activeNotes: new Set<number>(), highlightedNotes: [],
    quickSearchOpen: false, themeMode: 'fermata', language: 'en',
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('fits the open-position label after font/language resize, and resets the column for other positions', () => {
  useAppStore.setState({ instrument: 'guitar', guitarScalePosition: 0 });
  let labelWidth = 54.25;
  let resizeLabel = () => {};
  const originalRect = HTMLElement.prototype.getBoundingClientRect;
  const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const r = originalRect.call(this);
    return this.classList.contains('fretboard-open-badge') ? { ...r, width: labelWidth } as DOMRect : r;
  });
  vi.stubGlobal('ResizeObserver', class {
    constructor(private cb: () => void) {}
    observe(el: HTMLElement) { if (el.classList.contains('fretboard-open-badge')) resizeLabel = this.cb; }
    unobserve() {}
    disconnect() {}
  });
  try {
    const { container } = render(<Fretboard />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue('--fret-open-width')).toBe('55px');
    labelWidth = 61.5;
    act(() => resizeLabel());
    expect(root.style.getPropertyValue('--fret-open-width')).toBe('62px');
    act(() => useAppStore.setState({ guitarScalePosition: 1 }));
    expect(root.style.getPropertyValue('--fret-open-width')).toBe('40px');
  } finally {
    rect.mockRestore();
  }
});

describe('circle of fifths', () => {
  it('marks the selected chord\'s root: G major on the outer ring, D minor on the inner', () => {
    useAppStore.setState({ selectedChord: buildChord({ natural: 'G', accidental: '' }, 'major') });
    const { unmount } = render(<CircleOfFifths />);
    const mark = screen.getByTestId('cof-chord-mark');
    expect(mark.closest('g[role="button"]')!.getAttribute('data-key')).toBe('G major');
    expect(mark.closest('g[role="button"]')!.getAttribute('aria-label')).toMatch(/root of the selected chord$/);
    unmount();
    useAppStore.setState({ selectedChord: buildChord({ natural: 'D', accidental: '' }, 'minor') });
    render(<CircleOfFifths />);
    expect(screen.getByTestId('cof-chord-mark').closest('g[role="button"]')!.getAttribute('data-key')).toBe('D minor');
  });

  it('marks nothing without a chord', () => {
    render(<CircleOfFifths />);
    expect(screen.queryByTestId('cof-chord-mark')).toBeNull();
  });
});

describe('landscape full-neck view', () => {
  function landscapeDock(chord = true) {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query.includes('max-height: 500px'), media: query,
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
    })));
    useAppStore.setState({
      instrument: 'guitar', selectedChord: chord ? buildChord({ natural: 'C', accidental: '' }, 'major') : null,
      dockDetents: { explore: 'half', learn: 'half' },
    });
    return render(<InstrumentDock available={320} />);
  }

  it('preserves the chosen chord grip from dock to full neck and back, including a change in the neck', async () => {
    landscapeDock();
    const group = () => screen.findByRole('radiogroup', { name: 'Chord position' });
    const choose = async (name: string) => fireEvent.click(within(await group()).getByRole('radio', { name }));
    const selected = async (name: string) => expect(within(await group()).getByRole('radio', { name }).getAttribute('aria-checked')).toBe('true');
    await choose('A barre');
    fireEvent.click(screen.getByTestId('neck-open'));
    await screen.findByTestId('neck-view');
    await selected('A barre');
    expect(document.querySelector('#instrument-region [role="grid"]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Close full neck' }));
    await selected('A barre');
    fireEvent.click(screen.getByTestId('neck-open'));
    await screen.findByTestId('neck-view');
    await choose('E barre');
    fireEvent.click(screen.getByRole('button', { name: 'Close full neck' }));
    await selected('E barre');
    fireEvent.click(screen.getByTestId('neck-open'));
    await screen.findByTestId('neck-view');
    await selected('E barre');
    act(() => useAppStore.setState({ selectedChord: buildChord({ natural: 'D', accidental: '' }, 'major') }));
    expect((await group()).querySelector('[role="radio"]')!.getAttribute('aria-checked')).toBe('true');
  });

  it('steps once per bracket key before, during and after full neck', async () => {
    landscapeDock(false);
    await screen.findAllByRole('grid');
    fireEvent.keyDown(window, { key: ']', code: 'BracketRight' });
    expect(useAppStore.getState().guitarScalePosition).toBe(1);
    fireEvent.click(screen.getByTestId('neck-open'));
    await screen.findByTestId('neck-view');
    await screen.findAllByRole('grid');
    fireEvent.keyDown(window, { key: ']', code: 'BracketRight' });
    expect(useAppStore.getState().guitarScalePosition).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: 'Close full neck' }));
    await screen.findAllByRole('grid');
    fireEvent.keyDown(window, { key: ']', code: 'BracketRight' });
    expect(useAppStore.getState().guitarScalePosition).toBe(3);
  });

  it('a modal dialog with the whole neck (frets 1–12 and the open strings), the stepper and the label toggle; Escape closes', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    const onClose = vi.fn();
    render(<NeckView onClose={onClose} />);
    const dialog = screen.getByRole('dialog', { name: 'C Major' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    await screen.findAllByRole('grid');
    const frets = [...document.querySelectorAll('[data-string-row="0"]')].map((c) => Number(c.getAttribute('data-fret')));
    expect(Math.min(...frets)).toBe(1);
    expect(Math.max(...frets)).toBe(12);
    expect(document.querySelectorAll('[data-open-string]')).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Next position' })).toBeTruthy();
    expect(screen.getByRole('radiogroup', { name: 'Dot labels' })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close full neck' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('reaches fret 15 when the position does (XII)', async () => {
    useAppStore.setState({ instrument: 'guitar', guitarScalePosition: 12 });
    render(<NeckView onClose={() => {}} />);
    await screen.findAllByRole('grid');
    const frets = [...document.querySelectorAll('[data-string-row="0"]')].map((c) => Number(c.getAttribute('data-fret')));
    expect(Math.max(...frets)).toBe(15);
  });
});
