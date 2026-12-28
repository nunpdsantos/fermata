import type * as Pads from '../lesson/PadTime';
import type * as Reading from '../lesson/reading';
import { describe, expect, it, vi } from 'vitest';
import { DUETS } from '../front/duets';
import { SONGS } from '../front/tunes';
import { judgeDuet, leadOf, pressesOf } from '../lesson/duet';
import { FEELS, starts } from '../lesson/pulse';
import { judgeTune, leadIn, PACES, THIRD, type Sound, type Tune } from '../lesson/staff';
import { useAppStore } from '../../state/store';
import { everyExercise, everyStep } from './helpers/everyLesson';
import { reset } from './helpers/lessonDriver';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);
type How = 'notes' | 'rhythm' | 'chords';
interface Timed {
  tune: Tune<Sound>;
  how: How;
  paces?: readonly number[];
}
/** Everything that is asked for with a beat. */
const timed = vi.hoisted(() => [] as unknown[]) as Timed[];
vi.mock('../lesson/reading', async (original) => {
  const real = await original<typeof Reading>();
  return {
    ...real,
    InTime: ({ tunes, drum, paces }: Parameters<typeof real.InTime>[0]) => {
      timed.push(
        ...tunes.map((tune) => ({ tune, how: drum ? ('rhythm' as const) : ('notes' as const), paces })),
      );
      return null;
    },
  };
});
vi.mock('../lesson/PadTime', async (original) => ({
  ...(await original<typeof Pads>()),
  PadTime: ({ line }: Parameters<typeof Pads.PadTime>[0]) => {
    timed.push({ tune: { ...line, notes: line.chords }, how: 'chords' });
    return null;
  },
}));

/** A tune pressed at its own beats, each `off` by so much of one, and how that is judged. */
const played = ({ tune, how, paces = PACES }: Timed, off = (_: number) => 0) => {
  const gap = paces[0] * FEELS[tune.unit ?? 1].pace;
  const from = leadIn(tune) * gap;
  const at = starts(tune.beats);
  return judgeTune(
    tune.notes.flatMap((n, i) =>
      n === null || tune.ties?.includes(i) ? [] : [{ t: from + (at[i] + off(i)) * gap, n }],
    ),
    tune,
    from,
    gap,
    how,
  );
};
/** As good as it gets: every note of it right, and nothing left out. */
const whole = (it: Timed, off?: (i: number) => number) => {
  const { good, notes, asked, kept } = played(it, off);
  return good && asked === kept && notes.every((x, i) => x || it.tune.notes[i] === null);
};
const said = ({ tune }: Timed) => tune.beats.join(' ');

// Some hundreds of screens in one test: slow where the machine is busy.
vi.setConfig({ testTimeout: 180_000 });

describe('Whoever plays what is printed', () => {
  reset();
  it.each(['piano', 'guitar'] as const)('is right in every lesson, on the %s', (instrument) => {
    useAppStore.setState({ instrument });
    const wrong: string[] = [];
    let seen = 0;
    everyStep((at) => {
      for (const it of timed.splice(0)) {
        seen++;
        if (!whole(it)) wrong.push(`${at}: ${said(it)}`);
        // Nobody is a machine: a little early and a little late, in turns.
        if (!whole(it, (i) => (i % 2 ? 0.06 : -0.06))) wrong.push(`${at}, by hand: ${said(it)}`);
      }
    });
    expect(seen).toBeGreaterThan(60);
    expect(wrong).toEqual([]);
  });
  it('is right in every exercise', () => {
    const wrong: string[] = [];
    let seen = 0;
    everyExercise((at) => {
      for (const it of timed.splice(0)) {
        seen++;
        if (!whole(it)) wrong.push(`${at}: ${said(it)}`);
      }
    }, 3);
    expect(seen).toBeGreaterThan(100);
    expect(wrong).toEqual([]);
  });
  it('is right in every song, and in every piece for two hands', () => {
    const wrong: string[] = [];
    for (const song of SONGS)
      for (const line of song.lines) {
        const it: Timed = { tune: { ...song, ...line }, how: 'notes' };
        if (!whole(it)) wrong.push(`${song.id}: ${said(it)}`);
      }
    for (const { id, lines } of DUETS)
      for (const line of lines) {
        const presses = pressesOf(line);
        const { good, presses: read } = judgeDuet(
          presses.map((p) => ({ t: leadOf(line) + p.at, n: p.n })),
          presses,
          leadOf(line),
          1,
        );
        if (!good || !read.every(Boolean)) wrong.push(id);
      }
    expect(wrong).toEqual([]);
  });
});

describe('Whoever plays something else', () => {
  const row = (...beats: number[]): Timed => ({ tune: { notes: beats.map(() => 4), beats }, how: 'rhythm' });
  const [T, H] = [
    [THIRD, THIRD, THIRD],
    [0.5, 0.5],
  ];
  /** The taps of one rhythm against another. */
  const instead = (asked: Timed, tapped: Timed) =>
    judgeTune(
      starts(tapped.tune.beats).map((b) => ({ t: 4 + b, n: 4 })),
      asked.tune,
      4,
      1,
      'rhythm',
    ).good;
  it('is told so, where thirds and halves of a beat stand side by side', () => {
    const asked = row(...H, ...T, ...H, 1, ...T, ...H, ...T, 1);
    expect(whole(asked)).toBe(true);
    // Triplets where there are two, two where there are triplets, and a beat each.
    expect(instead(asked, row(...T, ...T, ...T, 1, ...T, ...T, ...T, 1))).toBe(false);
    expect(instead(asked, row(...H, ...H, ...H, 1, ...H, ...H, ...H, 1))).toBe(false);
    expect(instead(asked, row(1, 1, 1, 1, 1, 1, 1, 1))).toBe(false);
  });
});
