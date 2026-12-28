import { act, cleanup, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/services/audio', async (original) =>
  (await import('./helpers/lessonDriver')).quiet(await original()),
);

import { openPractice, useFront } from '../front/front';
import { midi } from '../music';
import EarPractice from '../practice/EarPractice';
import { both, ends, periods, seeded, voices } from '../practice/make';
import ReadPractice from '../practice/ReadPractice';
import SingPractice from '../practice/SingPractice';
import {
  all,
  audio,
  choose,
  click,
  finish,
  heading,
  heard,
  looks,
  perform,
  press,
  ready,
  reset,
  up,
} from './helpers/lessonDriver';

/** What is drawn at random is drawn from this. */
const SEED = 0.5;
/** Seconds to a beat, at the pace these begin with. */
const PACE = 1;
const dice = () => seeded(SEED * 2 ** 32);
const SCREENS = {
  'read.voices': <ReadPractice step="voices" />,
  'read.long': <ReadPractice step="long" />,
  'ear.sevenths': <EarPractice step="sevenths" />,
  'ear.cadences': <EarPractice step="cadences" />,
  'ear.voices': <EarPractice step="voices" />,
  'sing.clefs': <SingPractice step="clefs" />,
};
const open = async (id: keyof typeof SCREENS, screens = 0) => {
  act(() => openPractice(id));
  render(SCREENS[id]);
  for (let i = 0; i < screens; i++) await click(/^(Next|Done)/);
};
const steps = () => useFront.getState().steps;
const names = () => all('.ft-score .ft-name').map((x) => x.textContent);
reset();
beforeEach(() => {
  useFront.setState(useFront.getInitialState(), true);
  vi.spyOn(Math, 'random').mockReturnValue(SEED);
});

describe('two voices on one staff', () => {
  const made = () => {
    const rnd = dice();
    return { say: both(rnd), voices: [3, 3, 4, 4].map((bars) => voices(rnd, bars)) };
  };
  it('one of two notes is named, now the upper, now the lower', async () => {
    await open('read.voices');
    const { say } = made();
    for (const [i, { high, low, upper, from }] of say.slice(0, 2).entries()) {
      if (i) await click('Two more notes');
      expect(heading()).toBe(`What is the ${upper ? 'upper' : 'lower'} note?`);
      await choose(from.indexOf(upper ? high : low));
      expect(heading()).toMatch(/^✓Yes, /);
      // Both are heard with the answer.
      expect([...heard()].sort((a, b) => a - b)).toEqual(up([low, high]));
      await finish();
    }
  });
  it('one is found note by note, with the other there to see', async () => {
    await open('read.voices', 1);
    const { high, low } = made().voices[0];
    expect(all('.ft-score .ft-head').length).toBe(high.notes.length + low.notes.length);
    await press(60 + low.notes[0]);
    expect(heading()).toMatch(/^✗/);
    await press(...up(high.notes));
    expect(heading()).toBe('✓That is the upper one');
    await click(/Next/);
    await press(...up(made().voices[1].low.notes));
    expect(heading()).toBe('✓That is the lower one');
  });
  it('one is played in time while the other sounds, and then the exercise has been done', async () => {
    await open('read.voices', 3);
    const [, , third, last] = made().voices;
    await perform('Start', third.high, PACE);
    const sounded = audio.phrases.flat().map((n) => midi(n.note));
    for (const n of up(third.low.notes)) expect(sounded).toContain(n);
    expect(heading()).toMatch(/^✓/);
    expect(steps()).toEqual({});
    await click(/Next/);
    await perform('Start', last.low, PACE);
    expect(heading()).toBe('✓One staff, two tunes');
    expect(steps()).toEqual({ 'read.voices': 1 });
  });
});

describe('eight bars', () => {
  it('says whether each end is home, and then the whole is found and played', async () => {
    await open('read.long');
    const rnd = dice();
    const pages = periods(rnd, 3);
    for (const [i, { home }] of ends(rnd).entries()) {
      if (i) await click('Another one');
      await choose(home ? 0 : 1);
      expect(heading()).toMatch(/^✓/);
      await finish();
    }
    await click(/Next/);
    await press(...up(pages[0].notes));
    expect(heading()).toMatch(/^✓/);
    await click(/Next/);
    await perform('Start', pages[1], PACE);
    expect(
      looks()
        .filter(Boolean)
        .every((x) => x === 'right'),
    ).toBe(true);
  });
});

describe('by ear', () => {
  it('a seventh shows its first note, and the second only with the answer', async () => {
    await open('ear.sevenths');
    await click('Listen');
    const [low, high] = heard();
    await finish();
    expect(heading()).toBe('How far apart?');
    const size = high - low;
    expect([10, 11, 12]).toContain(size);
    expect(names().length).toBeLessThanOrEqual(1);
    await click(['Minor 7th', 'Major 7th', 'Octave'][size - 10]);
    expect(heading()).toMatch(/^✓Yes, /);
    expect(all('.ft-score .ft-head')).toHaveLength(2);
  });
  it('each cadence is heard under its name before anybody asks for one', async () => {
    await open('ear.cadences');
    for (const [name, title, last] of [
      ['Authentic', 'Authentic: 5 goes home', 0],
      ['Plagal', 'Plagal: 4 goes home', 0],
    ] as const) {
      expect(heading()).toContain(`“${name}”`);
      expect(ready()).toBe(false);
      await click(name);
      expect(heading()).toBe(title);
      expect(Math.min(...heard().slice(-3)) % 12).toBe(last);
      await finish();
    }
    expect(heading()).toBe('Now tell them apart');
    expect(ready()).toBe(true);
    cleanup();
    await open('ear.cadences', 2);
    expect(heading()).toBe('Tap “Half”');
  });
  it('a cadence is four chords, and its last two are on the button that names it', async () => {
    await open('ear.cadences', 1);
    await click('Listen');
    // Each with its bass: the last is C, whichever of the two it was.
    const lowest = new Map<number, number>();
    for (const { note, at } of audio.phrases.at(-1)!)
      lowest.set(at, Math.min(lowest.get(at) ?? 999, midi(note)));
    const bass = [...lowest].sort((a, b) => a[0] - b[0]).map(([, n]) => n % 12);
    expect(bass).toHaveLength(4);
    expect(bass[3]).toBe(0);
    await finish();
    await choose(bass[2] === 7 ? 0 : 1);
    expect(heading()).toBe(bass[2] === 7 ? '✓Yes, authentic: 5 goes home' : '✓Yes, plagal: 4 goes home');
  });
  it('one of two voices is written down, and the other is there to go by', async () => {
    await open('ear.voices', 1);
    await click('Listen');
    await finish();
    expect(heading()).toMatch(/lower/i);
    expect(ready()).toBe(false);
  });
});

it('the clefs are sung from their own staves, one line in each', async () => {
  await open('sing.clefs', 1);
  for (const [i, clef] of ['bass', 'alto', 'tenor'].entries()) {
    if (i) await click('Another one');
    expect(all('.ft-score')[0].getAttribute('aria-label')).toMatch(`Staff: ${clef} clef.`);
    // The first note is given; sung, the whole line is there to compare.
    await click('Listen');
    expect(heard()).toHaveLength(1);
    await finish();
    await click('Compare');
    expect(heard().length).toBeGreaterThan(4);
    await finish();
    await click('Yes');
    expect(heading()).toMatch(/^✓/);
  }
});
