import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import { AccidentalSlots } from '../AccidentalSlots';
import { normalizeDisplay } from '../grading';
import type { NaturalNote } from '../../../core/types/music';

afterEach(cleanup);

// Memoized framer mock — stable component identity so local slot state survives
// re-renders (see NoteChips.test.tsx for the rationale).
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

const A_MAJOR_LETTERS: NaturalNote[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

describe('AccidentalSlots', () => {
  it('renders 7 slots pre-filled natural plus a Done button', () => {
    render(
      <AccidentalSlots letters={A_MAJOR_LETTERS} disabled={false} onAnswer={() => {}} />,
    );
    expect(screen.getByRole('group')).toBeDefined();
    // Each slot shows its letter with a natural glyph initially.
    for (const l of A_MAJOR_LETTERS) {
      expect(screen.getByRole('button', { name: `${l}♮` })).toBeDefined();
    }
    expect(screen.getByRole('button', { name: 'Done' })).toBeDefined();
  });

  it('cycles a slot ♮ → ♯ → ♭ → 𝄪 → 𝄫 → ♮ on successive taps (W7-11)', () => {
    render(
      <AccidentalSlots letters={A_MAJOR_LETTERS} disabled={false} onAnswer={() => {}} />,
    );
    // Slot C: natural → sharp → flat (unchanged first three steps).
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C♮' })));
    expect(screen.getByRole('button', { name: 'C♯' })).toBeDefined();
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C♯' })));
    expect(screen.getByRole('button', { name: 'C♭' })).toBeDefined();
    // flat → double sharp → double flat → natural.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C♭' })));
    expect(screen.getByRole('button', { name: 'C𝄪' })).toBeDefined();
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C𝄪' })));
    expect(screen.getByRole('button', { name: 'C𝄫' })).toBeDefined();
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C𝄫' })));
    expect(screen.getByRole('button', { name: 'C♮' })).toBeDefined();
  });

  it('a double sharp is submitted as F𝄪 and grades as F## (G♯ harmonic minor)', () => {
    const onAnswer = vi.fn();
    render(
      <AccidentalSlots letters={['G', 'A', 'B', 'C', 'D', 'E', 'F']} disabled={false} onAnswer={onAnswer} />,
    );
    const tap = (name: string, times: number) => {
      for (let i = 0; i < times; i++) {
        const current = screen.getAllByRole('button').find((b) => b.getAttribute('aria-label')?.startsWith(name))!;
        act(() => fireEvent.click(current));
      }
    };
    for (const l of ['G', 'A', 'C', 'D']) tap(l, 1); // sharps
    tap('F', 3); // ♮ → ♯ → ♭ → 𝄪
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Done' })));
    const spelled = onAnswer.mock.calls[0][0] as string[];
    expect(spelled).toEqual(['G♯', 'A♯', 'B', 'C♯', 'D♯', 'E', 'F𝄪']);
    expect(spelled.map(normalizeDisplay)).toEqual(['G#', 'A#', 'B', 'C#', 'D#', 'E', 'F##']);
  });

  it('Done grades the current spelling (display strings, natural drops the glyph)', () => {
    const onAnswer = vi.fn();
    render(
      <AccidentalSlots letters={A_MAJOR_LETTERS} disabled={false} onAnswer={onAnswer} />,
    );
    // Set C, F, G to sharp → A major spelling A B C♯ D E F♯ G♯.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C♮' }))); // C♯
    act(() => fireEvent.click(screen.getByRole('button', { name: 'F♮' }))); // F♯
    act(() => fireEvent.click(screen.getByRole('button', { name: 'G♮' }))); // G♯
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Done' })));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenCalledWith(['A', 'B', 'C♯', 'D', 'E', 'F♯', 'G♯']);
  });

  it('does not re-fire on a second Done tap (guarded)', () => {
    const onAnswer = vi.fn();
    render(
      <AccidentalSlots letters={A_MAJOR_LETTERS} disabled={false} onAnswer={onAnswer} />,
    );
    const done = screen.getByRole('button', { name: 'Done' });
    act(() => fireEvent.click(done));
    act(() => fireEvent.click(done));
    expect(onAnswer).toHaveBeenCalledTimes(1);
  });

  it('hides Done and ignores taps during feedback (disabled)', () => {
    const onAnswer = vi.fn();
    render(
      <AccidentalSlots
        letters={A_MAJOR_LETTERS}
        disabled
        onAnswer={onAnswer}
        feedback={{ correctSpelled: ['A', 'B', 'C#', 'D', 'E', 'F#', 'G#'] }}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Done' })).toBeNull();
    // A slot tap during feedback does nothing.
    act(() => fireEvent.click(screen.getByRole('button', { name: 'C♮' })));
    expect(onAnswer).not.toHaveBeenCalled();
  });

  it('highlights correct slots green and incorrect slots red during feedback', () => {
    render(
      <AccidentalSlots
        letters={A_MAJOR_LETTERS}
        disabled
        onAnswer={() => {}}
        feedback={{ correctSpelled: ['A', 'B', 'C#', 'D', 'E', 'F#', 'G#'] }}
      />,
    );
    // All slots are natural (the learner submitted naturals), so A/B/D/E are
    // correct (green) and C/F/G are wrong (red — they should be sharp).
    expect(screen.getByRole('button', { name: 'A♮' }).className).toMatch(/emerald/);
    expect(screen.getByRole('button', { name: 'C♮' }).className).toMatch(/red/);
    expect(screen.getByRole('button', { name: 'F♮' }).className).toMatch(/red/);
  });
});
