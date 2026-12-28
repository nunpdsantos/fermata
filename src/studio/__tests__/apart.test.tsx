import { createElement, type ComponentType } from 'react';
import { expect, it, vi } from 'vitest';
import { useAppStore } from '../../state/store';
import { APART } from '../lesson/apart';
import type { LessonId } from '../lesson/place';
import { everyStep } from './helpers/everyLesson';
import { reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
vi.setConfig({ testTimeout: 180_000 });
/** A line moved to another key is the same line: a place in one is a place in the other. */
const line = vi.hoisted(() => (notes: unknown) => {
  const all = notes as readonly (number | null)[] | undefined;
  const first = all?.find((n) => n !== null);
  return all?.map((n) => (n === null ? null : n - first!));
});
/** The music that each screen asks to be played, as it is handed to it. */
const asked = vi.hoisted(() => [] as unknown[]);
const told = vi.hoisted(() => <M extends object>(real: M, names: readonly (keyof M)[]) => ({
  ...real,
  ...Object.fromEntries(
    names.map((name) => [
      name,
      (props: Record<string, unknown>) => {
        const { notes, beats, tunes, rounds, asks } = props;
        const bare = (rounds as { given?: unknown; want?: unknown }[] | undefined)?.map((r) => [
          r.given,
          r.want,
        ]);
        const lines = (tunes as { notes: unknown; beats: unknown }[] | undefined)?.map((t) => [
          line(t.notes),
          t.beats,
        ]);
        const jumps = (asks as { to?: number }[] | undefined)?.map((a) => a.to);
        asked.push([name, line(notes), beats, lines, bare, jumps]);
        return createElement(real[name] as ComponentType<typeof props>, props);
      },
    ]),
  ),
}));
vi.mock('../lesson/Stack', async (real) => told(await real<typeof import('../lesson/Stack')>(), ['Stack']));
vi.mock('../lesson/Reach', async (real) => told(await real<typeof import('../lesson/Reach')>(), ['Reach']));
vi.mock('../lesson/reading', async (real) =>
  told(await real<typeof import('../lesson/reading')>(), ['ReadLine', 'InTime']),
);
reset();

it('a lesson whose music is not the same on both instruments begins its screen again when they change', () => {
  const music = (instrument: 'piano' | 'guitar') => {
    useAppStore.setState({ instrument });
    const all = new Map<string, [LessonId, string]>();
    everyStep((at, id) => all.set(at, [id, JSON.stringify(asked.splice(0))]));
    return all;
  };
  const [piano, guitar] = [music('piano'), music('guitar')];
  const missing = new Set<string>();
  for (const [at, [id, notes]] of piano) if (guitar.get(at)![1] !== notes && !APART.has(id)) missing.add(at);
  expect([...missing]).toEqual([]);
});
