/**
 * Audit W0-01 (A-2 / C-12 / U-15): choosing Dim W-H, Dim H-W, Bebop Dominant or
 * Bebop Major crashed the WHOLE app (getRomanNumeral read baseNumerals[7] and
 * called .toLowerCase() on undefined, inside useKeyContext, which the always-on
 * instruments call). The scale is persisted, so the crash survived reload.
 *
 * This suite drives every ScaleType × 12 roots through the pure paths
 * (diatonic chords + numerals) and through what draws the scale: the piano,
 * the fretboard, the circle, the chord builder and the comparison.
 * Nothing may throw, and every numeral that is shown must be a real string.
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { Component, type ReactNode } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { useAppStore } from '../../../state/store';
import { ChordBuilderPanel } from '../../theory/ChordBuilderPanel';
import { CircleOfFifths } from '../../theory/CircleOfFifths';
import { ScaleComparison } from '../../theory/ScaleComparison';
import { Fretboard } from '../Fretboard';
import { Piano } from '../Piano';
import { buildScale, SCALE_FORMULAS } from '../../../core/constants/scales';
import { getDiatonicChordsForScale } from '../../../core/constants/chords';
import type { Note, ScaleType } from '../../../core/types/music';

// framer-motion → plain elements; component type cached per tag so re-renders
// don't remount (mirrors DrillView.test.tsx).
vi.mock('framer-motion', async () => {
  const React = await import('react');
  const MOTION_RE = /^(while|initial|animate|exit|transition|layout|variants|drag|onDrag)/;
  const cache = new Map<string, React.FC<Record<string, unknown>>>();
  function makeMotion(tag: string) {
    const cached = cache.get(tag);
    if (cached) return cached;
    const Comp = function MotionProxy(props: Record<string, unknown>) {
      const clean: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(props)) {
        if (k === 'children' || !MOTION_RE.test(k)) clean[k] = v;
      }
      return React.createElement(tag, clean);
    };
    cache.set(tag, Comp);
    return Comp;
  }
  // One of each, as the library has: a new one at every drawing would rebuild what is on the screen.
  const made = new Map<string, unknown>();
  const proxy = new Proxy({}, { get: (_t: unknown, prop: string) => made.get(prop) ?? made.set(prop, makeMotion(prop)).get(prop) });
  return {
    motion: proxy,
    m: proxy,
    useReducedMotion: () => false,
    AnimatePresence: (p: { children: React.ReactNode }) => p.children,
    LazyMotion: (p: { children: React.ReactNode }) => p.children,
    domAnimation: {},
  };
});

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.scrollTo = vi.fn() as typeof Element.prototype.scrollTo;
  // jsdom has no matchMedia; the instruments' responsive hooks need one.
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

// The 12 roots.
const ROOTS: Note[] = [
  { natural: 'C', accidental: '' },
  { natural: 'C', accidental: '#' },
  { natural: 'D', accidental: '' },
  { natural: 'E', accidental: 'b' },
  { natural: 'E', accidental: '' },
  { natural: 'F', accidental: '' },
  { natural: 'F', accidental: '#' },
  { natural: 'G', accidental: '' },
  { natural: 'A', accidental: 'b' },
  { natural: 'A', accidental: '' },
  { natural: 'B', accidental: 'b' },
  { natural: 'B', accidental: '' },
];
const SCALE_TYPES = Object.keys(SCALE_FORMULAS) as ScaleType[];
const label = (r: Note, t: ScaleType) => `${r.natural}${r.accidental} ${t}`;

afterEach(cleanup);

beforeEach(() => {
  useAppStore.setState({
    selectedKey: { natural: 'C', accidental: '' },
    selectedScale: 'major',
    selectedChord: null,
    selectedDegree: null,
    chordInversion: 0,
    instrument: 'piano',
    activeNotes: new Set<number>(),
    highlightedNotes: [],
    exerciseInputActive: false,
    guitarScalePosition: null,
    guitarTuningId: 'standard',
    view: 'explore',
    colorMode: 'functional',
    scaleOctaves: 1,
    baseOctave: 4,
    themeMode: 'fermata',
    comparisonScale: null,
    language: 'en',
  });
});

describe('W0-01 diatonic chords — every ScaleType × 12 roots (pure)', () => {
  it('sanity: the matrix covers all 37 scale types and 12 roots', () => {
    expect(SCALE_TYPES.length).toBeGreaterThanOrEqual(37);
    expect(SCALE_TYPES).toContain('bebop_major');
    expect(ROOTS).toHaveLength(12);
  });

  it('getDiatonicChordsForScale never throws and every numeral is a non-empty string', () => {
    const failures: string[] = [];
    for (const type of SCALE_TYPES) {
      for (const root of ROOTS) {
        try {
          const dcs = getDiatonicChordsForScale(buildScale(root, type));
          for (const dc of dcs) {
            if (typeof dc.numeral !== 'string' || dc.numeral.length === 0) {
              failures.push(`${label(root, type)}: blank numeral`);
            }
          }
        } catch (e) {
          failures.push(`${label(root, type)}: THROWS ${(e as Error).message}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('8-note scales never get a numeral beyond VII (bebop: parent mode only; diminished: none)', () => {
    // W2-04 superseded the W0-01 stopgap ("no chords for 8-note scales"): a
    // bebop scale is harmonised as its parent mode (7 chords at most, none on
    // the passing tone); the octatonic diminished scales get none.
    for (const type of SCALE_TYPES) {
      const scale = buildScale({ natural: 'C', accidental: '' }, type);
      if (scale.notes.length > 7) {
        const dcs = getDiatonicChordsForScale(scale);
        expect(dcs.length, type).toBeLessThanOrEqual(7);
        for (const dc of dcs) expect(dc.numeral, type).toMatch(/^[♭♯]?(i{1,3}|iv|v|vi{1,2}|I{1,3}|IV|V|VI{1,2})[°+]?$/);
        if (type.startsWith('diminished')) expect(dcs, type).toEqual([]);
      }
    }
  });

  it('control: heptatonic scales keep their seven numerals (C dorian = i ii ♭III IV v vi° ♭VII, D-13)', () => {
    const dorian = getDiatonicChordsForScale(buildScale({ natural: 'C', accidental: '' }, 'dorian'));
    expect(dorian.map((d) => d.numeral)).toEqual(['i', 'ii', '♭III', 'IV', 'v', 'vi°', '♭VII']);
  });
});

// Records render errors instead of letting React tear the tree down, so one
// bad combo is reported by name and the loop continues.
class Catcher extends Component<{ onError: (e: Error) => void; children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) {
    return { err };
  }
  componentDidCatch(err: Error) {
    this.props.onError(err);
  }
  render() {
    return this.state.err ? <div data-testid="caught" /> : this.props.children;
  }
}

describe('W0-01 the instruments, the circle, the builder and the comparison draw every ScaleType × 12 roots', () => {
  it.each(SCALE_TYPES)('%s', (type) => {
    const errors: string[] = [];
    let current = 'C major';
    // React logs caught render errors; keep the output readable.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(
        <Catcher onError={(e) => errors.push(`${current}: ${e.message}`)}>
          <CircleOfFifths />
          <ChordBuilderPanel />
          <ScaleComparison inSheet />
          <Piano />
          <Fretboard />
        </Catcher>,
      );
      // The initial C major render must work (baseline for the loop).
      expect(errors).toEqual([]);
      expect(screen.getAllByRole('grid').length).toBeGreaterThan(0);
      for (const root of ROOTS) {
        current = label(root, type);
        act(() => {
          useAppStore.getState().setKey(root);
          useAppStore.getState().setScale(type);
        });
        if (errors.length) break;
      }
      expect(errors).toEqual([]);
      expect(screen.queryByTestId('caught')).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });
});
