import { createElement, type ComponentProps } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';
import { DUETS } from '../front/duets';
import { soundingOf } from '../lesson/duet';
import { keyAt, stringsFor } from '../lesson/strings';
import { fretsFor, heldAt, lowestC } from '../lesson/highLow';
import { Stack } from '../lesson/Stack';
import { usePlayer } from '../lesson/usePlayer';
import { everyExercise, everyStep } from './helpers/everyLesson';
import { copy, press, reset } from './helpers/lessonDriver';

const built = vi.hoisted(() => [] as unknown[]);
vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
vi.mock('../lesson/Stack', async (real) => {
  const { Stack } = await real<typeof import('../lesson/Stack')>();
  return {
    Stack: (props: ComponentProps<typeof Stack>) => {
      built.push(props);
      return createElement(Stack, props);
    },
  };
});
// Some hundreds of screens in one test: slow where the machine is busy.
vi.setConfig({ testTimeout: 180_000 });

const OPENS = [40, 45, 50, 55, 59, 64];
/** How far up the neck a learner is taken: further than this the frets would be too narrow to touch on a phone. */
const FAR = 7;

describe('What a guitar shows together, one hand can hold', () => {
  reset();
  it('knows a grip when there is one', () => {
    const at = (notes: number[], to = 4) => heldAt(notes, OPENS, [0, to])?.map((s) => [s.row, s.fret]);
    // Two notes of one string: the lower one moves to the string below, once its fret is in view.
    expect(at([50, 54])).toBeUndefined();
    expect(at([50, 54], 5)).toEqual([
      [1, 5],
      [2, 4],
    ]);
    // C, E, G, B: the open strings as far as they go.
    expect(at([48, 52, 55, 59])).toEqual([
      [1, 3],
      [2, 2],
      [3, 0],
      [4, 0],
    ]);
    // Both are on the lowest string alone.
    expect(at([41, 42], 12)).toBeUndefined();
  });
  it('in every piece for thumb and fingers, the notes that still sound among them', () => {
    const apart: string[] = [];
    for (const { id, for: way, lines } of DUETS) {
      if (way !== 'guitar') continue;
      for (const line of lines) {
        const strings = stringsFor(line, 48, OPENS);
        const sounding = soundingOf(line).map((x) => ({ ...x, ...strings.get(keyAt(x.at, x.n))! }));
        for (const { at, fret } of sounding) {
          expect(fret, id).toBeLessThanOrEqual(FAR);
          // The same note struck again, while the other voice still holds it, is one string.
          const held = sounding.filter(
            (x, i, all) =>
              x.at <= at && x.until > at && !all.some((y, k) => k > i && y.n === x.n && y.at <= at),
          );
          const down = held.map((x) => x.fret).filter(Boolean);
          const one = new Set(held.map((x) => x.row)).size === held.length;
          if (!one || Math.max(...down) - Math.min(...down) > 4)
            apart.push(`${id}, beat ${at}: ${held.map((x) => x.n)}`);
        }
      }
    }
    expect(apart).toEqual([]);
  });
  it('in every chord that is built, in the lessons and in the exercises', () => {
    useAppStore.setState({ instrument: 'guitar' });
    const apart: string[] = [];
    /** The exercises have every chord in every key: there some are only shown, and it is said (Stack.tsx). */
    const loose = new Set<string>();
    let seen = 0;
    const look = (at: string, id?: string) => {
      for (const { rounds, span = { over: 14 } } of built.splice(0) as ComponentProps<typeof Stack>[]) {
        const low = lowestC(false, OPENS, 0, span.under);
        const chords = rounds.flatMap((r) => [r.given ?? [], r.chord]);
        const frets = fretsFor(low, OPENS, 0, { ...span, chords });
        for (const chord of chords) {
          seen++;
          expect(frets[1], at).toBeLessThanOrEqual(FAR);
          const notes = chord.map((n) => low + n);
          if (heldAt(notes, OPENS, frets)) continue;
          if (id) apart.push(`${at}: ${chord}`);
          else loose.add(at);
        }
      }
    };
    everyStep(look);
    everyExercise((at) => look(at), 3);
    expect(seen).toBeGreaterThan(100);
    expect([...new Set(apart)]).toEqual([]);
    expect(loose.size).toBeGreaterThan(0);
  });
  it('or says that they are notes and not a grip', async () => {
    useAppStore.setState({ instrument: 'guitar' });
    const C7 = {
      given: [0, 4, 7],
      want: [10],
      chord: [0, 4, 7, 10],
      ask: 'Add it',
      won: 'C7',
      wonCopy: 'C E G B♭',
    };
    const One = () => {
      const player = usePlayer();
      return <Stack player={player} done={() => undefined} label="" rounds={[C7]} more="" />;
    };
    render(<One />);
    await press(58);
    expect(copy()).toBe('C E G B♭: notes, not a grip.');
  });
});
