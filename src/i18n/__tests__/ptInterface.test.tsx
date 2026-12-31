/**
 * W6-05 / W11-A / W11-B — no hard-coded English in the Portuguese (and
 * Spanish) interface: the top bar, the "⋯" menu and Settings sheet, both
 * instruments, the circle of fifths, the chord builder, the comparison of
 * scales, the practice sheet's neighbours in the Quiz and a toast. (Explore's own
 * screens: e2e/studio-explore.spec.ts.) Visible text AND accessible names
 * (aria-label, title) are checked against a list of English words that must
 * not appear. (Note names, numerals and chord symbols are notation, not
 * English — D-17 / D-18.)
 */
import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from 'vitest';
import { render, cleanup, fireEvent, act, screen } from '@testing-library/react';
import i18n from '../index';
import { useAppStore } from '../../state/store';
import { toast, useToastStore } from '../../state/toastStore';
import { TopBar } from '../../components/layout/TopBar';
import { ToastContainer } from '../../components/layout/Toast';
import { ChordBuilderPanel } from '../../components/theory/ChordBuilderPanel';
import { CircleOfFifths } from '../../components/theory/CircleOfFifths';
import { ScaleComparison } from '../../components/theory/ScaleComparison';
import { Piano } from '../../components/instruments/Piano';
import { Fretboard } from '../../components/instruments/Fretboard';
import { DrillSettings } from '../../components/drill/DrillSettings';
import { MasteryMap } from '../../components/drill/MasteryMap';
import { DEFAULT_SETTINGS } from '../../state/drillStore';
import { CHORD_QUALITY_NAMES } from '../../core/constants/chords';
import type { ChordQuality } from '../../core/types/music';
import { qualityName } from '../../utils/qualityName';
import { usePwaUpdateStore } from '../../hooks/usePWA';

vi.mock('../../hooks/useAudio', () => ({
  useAudio: () => ({ noteOn: vi.fn().mockResolvedValue(60), noteOff: vi.fn() }),
}));
vi.mock('framer-motion', async () => {
  const React = await import('react');
  const MOTION_RE = /^(while|initial|animate|exit|transition|layout|variants|drag|onDrag)/;
  const makeMotion = (tag: string) =>
    function MotionProxy(props: Record<string, unknown>) {
      const clean: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(props)) if (k === 'children' || !MOTION_RE.test(k)) clean[k] = v;
      return React.createElement(tag, clean);
    };
  // One of each, as the library has: a new one at every drawing would rebuild what is on the screen.
  const made = new Map<string, unknown>();
  const proxy = new Proxy({}, { get: (_t: unknown, prop: string) => made.get(prop) ?? made.set(prop, makeMotion(prop)).get(prop) });
  return {
    m: proxy,
    motion: proxy,
    AnimatePresence: (p: { children: React.ReactNode }) => p.children,
    LazyMotion: (p: { children: React.ReactNode }) => p.children,
    useReducedMotion: () => true,
    domAnimation: {},
  };
});

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  HTMLElement.prototype.scrollTo = vi.fn() as typeof HTMLElement.prototype.scrollTo;
});
afterEach(() => {
  cleanup();
  useToastStore.setState({ toasts: [] });
  usePwaUpdateStore.setState({ needRefresh: false, offlineReady: false, updateDeferred: false });
});
afterAll(async () => {
  await i18n.changeLanguage('en');
});

// English words that must not show in PT/ES. Whole words, case-sensitive
// (so "Dominante", "Exportar" or "Posição" do not trip them).
const ENGLISH = [
  'Settings', 'Language', 'Theme', 'Your data', 'Export', 'Import', 'Day', 'Night', 'Auto',
  'More', 'Search', 'Explore', 'Learn', 'Drill', 'Back', 'Close', 'Dismiss', 'Show', 'Hide',
  'Instrument panel', 'Peek', 'Half', 'Full', 'octave', 'octaves', 'Position', 'Tuning', 'Open position',
  'Major', 'Minor', 'Harm\\.', 'Mel\\.', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Locrian',
  'Whole Tone', 'Chromatic', 'Altered', 'Persian', 'Egyptian', 'More scales', 'Root', 'Scale',
  'Scale degrees', 'Diatonic chords', 'chord', 'degree', 'Degree', 'Tonic', 'Supertonic', 'Mediant',
  'Subdominant', 'Dominant', 'Submediant', 'Leading', 'Diminished', 'fret', 'string', 'open string', 'muted',
  'Fingers', 'Degrees', 'Notes', 'Edit fingering', 'Backup downloaded',
  // Quiz settings + mastery map (W11-A)
  'Session length', 'Topics', 'Answer sound', 'Show timer', 'Mastery', 'Mastery map', 'Reset the Quiz’s memory',
  'Fewer new facts', 'More new facts', 'by heart', 'due today', 'Triads', 'Intervals',
  // Chord-quality names and the chord panel's scale notes (D-17, W11-A review)
  'Augmented', 'Suspended', 'Half-Diminished', 'Altered', 'Flat', 'Sharp', 'Add', 'Power Chord',
  'Update ready', 'update ready', 'reload', 'Later',
  'Contains', 'avoid', 'Works', 'brightness', 'tension', 'symmetric', 'mode', 'melodic minor',
];
const ENGLISH_RE = new RegExp(`(?<![\\p{L}])(${ENGLISH.join('|')})(?![\\p{L}])`, 'u');

function englishIn(container: HTMLElement): string[] {
  const found = new Set<string>();
  const check = (where: string, text: string | null) => {
    if (!text) return;
    // A loanword the PT/ES lessons themselves use ("Ouve um power chord de D").
    const m = ENGLISH_RE.exec(text.replace(/Power chord/g, ''));
    if (m) found.add(`${where}: "${m[1]}" in "${text.trim().slice(0, 60)}"`);
  };
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) check('text', n.textContent);
  for (const el of container.querySelectorAll('[aria-label], [title], [aria-valuetext]')) {
    check('aria-label', el.getAttribute('aria-label'));
    check('title', el.getAttribute('title'));
    check('aria-valuetext', el.getAttribute('aria-valuetext'));
  }
  return [...found];
}

describe.each(['pt', 'es'] as const)('%s interface has no hard-coded English', (lang) => {
  beforeAll(async () => {
    await i18n.changeLanguage(lang);
  });

  it('a known positive: the same check flags the English interface', async () => {
    await i18n.changeLanguage('en');
    useAppStore.setState({ language: 'en', view: 'explore' });
    const { container } = render(<ChordBuilderPanel />);
    expect(englishIn(container).length).toBeGreaterThan(0);
    cleanup();
    await i18n.changeLanguage(lang);
  });

  it('top bar, "⋯" menu and the Settings sheet', async () => {
    useAppStore.setState({ language: lang, view: 'explore' });
    // An update put off with "Later": the "⋯" name and the menu item too.
    usePwaUpdateStore.setState({ needRefresh: true, updateDeferred: true });
    render(<TopBar />);
    expect(screen.getByRole('button', { name: lang === 'pt' ? 'Mais — atualização pronta' : 'Más — actualización lista' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^(Mais|Más) — / }));
    expect(englishIn(document.body)).toEqual([]);
    expect(screen.getByRole('menuitem', { name: lang === 'pt' ? 'Atualização pronta: recarregar' : 'Actualización lista: recargar' })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: lang === 'pt' ? 'Definições' : 'Ajustes' }));
    // A lazy chunk since the wave-2 integration (the entry file's budget).
    expect(await screen.findByRole('dialog', { name: lang === 'pt' ? 'Definições' : 'Ajustes' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: lang === 'pt' ? 'Noite' : 'Noche' })).toBeTruthy();
    expect(englishIn(document.body)).toEqual([]);
  });

  it('both instruments, the circle, the chord builder with every quality, the comparison of scales, a toast', async () => {
    useAppStore.setState({
      language: lang,
      view: 'explore',
      instrument: 'piano',
      selectedKey: { natural: 'C', accidental: '' },
      selectedScale: 'major',
      selectedChord: null,
    });
    const { container } = render(
      <div>
        <CircleOfFifths />
        <ChordBuilderPanel />
        <ScaleComparison inSheet />
        <Piano />
        <ToastContainer />
      </div>,
    );
    act(() => toast(i18n.t('backup.exported'), 'success'));
    expect(screen.getAllByRole('button', { name: /C4/ }).length).toBeGreaterThan(0);
    expect(englishIn(container)).toEqual([]);
    cleanup();

    useAppStore.setState({ instrument: 'guitar', guitarScalePosition: 5 });
    const guitar = render(<Fretboard />);
    await screen.findAllByRole('grid');
    expect(guitar.container.querySelectorAll('[data-fret]').length).toBeGreaterThan(30);
    expect(englishIn(guitar.container)).toEqual([]);
  });

  it('every chord quality has its name', () => {
    for (const q of Object.keys(CHORD_QUALITY_NAMES) as ChordQuality[]) {
      const { container } = render(<span>{qualityName(q, lang)}</span>);
      expect(container.textContent, q).not.toBe('');
      expect(englishIn(container), q).toEqual([]);
      cleanup();
    }
  });

  it('Quiz settings and the mastery map', () => {
    const { container } = render(
      <div>
        <DrillSettings settings={DEFAULT_SETTINGS} onUpdate={() => {}} onBack={() => {}} onMasteryMap={() => {}} onResetProgress={() => {}} />
        <MasteryMap bank={[]} items={{}} families={DEFAULT_SETTINGS.families} now={0} onToggleFamily={() => {}} onBack={() => {}} />
      </div>,
    );
    expect(screen.getAllByRole('radio').length).toBe(3); // 12 / 24 / 40
    expect(englishIn(container)).toEqual([]);
  });
});
