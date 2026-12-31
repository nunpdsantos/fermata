import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { openPractice, useFront } from '../front/front';
import { PACES, type Tune } from '../lesson/staff';
import EarPractice from '../practice/EarPractice';
import { seeded } from '../practice/make';
import { GROUNDS, pair } from '../practice/questions';
import { ANSWERS, type AnswerStep } from '../practice/skills';
import {
  all,
  asksOneThing,
  audio,
  click,
  copy,
  finish,
  heading,
  perform,
  press,
  ready,
  reset,
} from './helpers/lessonDriver';

const SEED = 0.5;
const [gap] = PACES;
reset();
beforeEach(() => {
  useFront.setState(useFront.getInitialState(), true);
  vi.spyOn(Math, 'random').mockReturnValue(SEED);
});
const open = (step: AnswerStep) => {
  act(() => openPractice(`ear.${step}`));
  render(<EarPractice step={step} />);
};
const LOW = 60;
/** Starts a question and answers it: each note so many beats into the answer. */
const answer = async (button: string, bar: number, ...notes: [beat: number, n: number][]) => {
  audio.now += 1000;
  const from = audio.now;
  await click(button);
  const { on } = audio;
  // A bar is counted, two are heard.
  for (const [beat, n] of notes) {
    audio.now = from + (3 * bar + beat) * gap * 1000;
    await press(LOW + n);
  }
  await act(async () => {
    audio.now = from + 5 * bar * gap * 1000;
    on!.onComplete();
  });
};

describe.each(ANSWERS)('%s', (step) => {
  it('is heard, played, and answered in whatever way: then it is done', async () => {
    open(step);
    const { both } = pair(step, seeded(SEED * 2 ** 32));
    const { pool, home, bar } = GROUNDS[step];
    asksOneThing(step);
    await click('Listen');
    await finish();
    expect(ready()).toBe(true);
    await click(/^Next/);
    await perform('Start', both as Tune, gap, { low: LOW });
    expect(heading()).toBe('✓Asked and answered!');
    await click(/^Next/);
    asksOneThing(step);
    // The notes there are to answer with, by name.
    expect(
      all('.ft-board [data-midi] em')
        .map((x) => Number(x.parentElement!.dataset.midi))
        .sort(),
    ).toEqual(pool.map((n) => LOW + n));
    // Nothing played is no answer, and nothing wrong either.
    await answer('Start', bar);
    expect(heading()).toBe('Play any of these notes');
    expect(ready()).toBe(false);
    // Played while it was being asked: that is said, not that nothing was played.
    await answer('Again', bar, [-bar, home]);
    expect(heading()).toBe('Too soon. Once more');
    expect(ready()).toBe(false);
    await answer('Again', bar, [0, pool[0]], [1, pool[1]], [2, home]);
    expect(heading()).toBe('✓This is your answer');
    expect(copy()).toMatch(/^It ends on .*: at home\.$/);
    expect(ready()).toBe(true);
    expect(useFront.getState().steps).toEqual({ [`ear.${step}`]: 1 });
    // Written after the question, as it was played; tied to the end of the second bar.
    expect(all('.ft-score .ft-head[data-look="right"]').length).toBeGreaterThanOrEqual(3);
    await click('Hear them both');
    await finish();
    const away = pool.find((n) => (n - home) % 12)!;
    await answer('New question', bar, [0, home], [1, home], [2, away]);
    expect(copy()).toMatch(/^It stays open\./);
    // One that is not among them is told apart, and counts all the same.
    const strange = Array.from({ length: 12 }, (_, n) => n).find(
      (n) => !pool.some((p) => (p - n) % 12 === 0),
    )!;
    await answer('New question', bar, [0, home], [1, strange], [2, home], [3, home]);
    expect(copy()).toMatch(/: not among the notes shown\.$/);
    // More than there is room to write, and one just before the end: it is said, and never lost.
    await answer('New question', bar, ...[0, 0.1, 0.2].map((at) => [at, home] as [number, number]));
    expect(copy()).toMatch(/^Very quick/);
    await answer('Again', bar, [2 * bar - 0.1, home]);
    // One note alone is written too, and it is asked for more.
    expect(heading()).toBe('This is your answer');
    expect(copy()).toBe('Now with three notes, or more.');
    expect(all('.ft-score .ft-head[data-look="right"]')).toHaveLength(1);
    // Kept as done, however the next one goes.
    expect(ready()).toBe(true);
  });
});
